import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebaseConfig';
import { useAuth } from './AuthContext';

const DEFAULT_FONTS = [
  { name: 'Cormorant Garamond', css: "'Cormorant Garamond', Georgia, serif" },
  { name: 'Inter', css: "'Inter', sans-serif" },
  { name: 'Roboto', css: "'Roboto', sans-serif" },
  { name: 'Outfit', css: "'Outfit', sans-serif" },
  { name: 'Playfair Display', css: "'Playfair Display', serif" },
  { name: 'Lora', css: "'Lora', serif" },
];

export default function BrandingPanel({ visible, onClose, onBrandUpdate, currentSettings }) {
  const { user } = useAuth();
  
  // Local state for the form
  const [settings, setSettings] = useState({
    brandName: 'Liminal Alchemy',
    font: 'Cormorant Garamond',
    logotype: '',
    colors: {
      gold: '#D4A574',
      blue: '#6B9FCC',
      green: '#5A9E6F',
      purple: '#9B7FCC',
      orange: '#CC9B5A',
      red: '#CC6B6B'
    } // defaults
  });
  
  const [saving, setSaving] = useState(false);

  // Initialize form with passed-down current settings
  useEffect(() => {
    if (currentSettings) {
      setSettings(currentSettings);
    }
  }, [currentSettings]);

  if (!visible) return null;

  const handleColorChange = (key, val) => {
    setSettings(prev => ({ ...prev, colors: { ...prev.colors, [key]: val } }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Convert to base64
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSettings(prev => ({ ...prev, logotype: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const saveSettings = async () => {
    if (!user) return;
    try {
      setSaving(true);
      const docRef = doc(db, 'users', user.uid, 'settings', 'branding');
      await setDoc(docRef, settings, { merge: true });
      
      // Update parent App
      if (onBrandUpdate) onBrandUpdate(settings);
      
      onClose();
    } catch (err) {
      console.error("Error saving brand settings", err);
      alert("Error saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div style={{ position:'fixed', inset:0, zIndex:40, background:'rgba(0,0,0,0.4)', backdropFilter:'blur(2px)' }} onClick={onClose} />
      <div style={{
        position:'fixed', right:0, top:0, bottom:0, width:380, zIndex:50,
        background:'var(--surface2)', borderLeft:'1px solid var(--border)',
        boxShadow:'-10px 0 40px var(--shadow)', padding:'30px',
        overflowY:'auto', display:'flex', flexDirection:'column',
        animation:'slideIn 0.3s ease-out'
      }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:30 }}>
          <h2 style={{ fontSize:20, fontWeight:700, color:'var(--cream)', margin:0 }}>Brand Settings</h2>
          <button onClick={onClose} style={{ background:'transparent', border:'none', color:'var(--text)', cursor:'pointer', fontSize:20 }}>✕</button>
        </div>

        {/* Brand Name */}
        <div style={{ marginBottom:24 }}>
          <label style={{ display:'block', fontSize:12, textTransform:'uppercase', letterSpacing:1, color:'var(--text-muted)', marginBottom:8, fontWeight:600 }}>Brand Name</label>
          <input type="text" value={settings.brandName} onChange={e => setSettings(prev => ({...prev, brandName: e.target.value}))}
            style={{ width:'100%', background:'var(--surface)', border:'1px solid var(--border)', color:'var(--cream)', padding:'10px 14px', borderRadius:8, fontSize:15, outline:'none', fontFamily:'inherit' }} />
        </div>

        {/* Font Family */}
        <div style={{ marginBottom:24 }}>
          <label style={{ display:'block', fontSize:12, textTransform:'uppercase', letterSpacing:1, color:'var(--text-muted)', marginBottom:8, fontWeight:600 }}>Typography</label>
          <select value={settings.font} onChange={e => setSettings(prev => ({...prev, font: e.target.value}))}
            style={{ width:'100%', background:'var(--surface)', border:'1px solid var(--border)', color:'var(--cream)', padding:'10px 14px', borderRadius:8, fontSize:15, outline:'none', fontFamily:'inherit', appearance:'none' }}>
            {DEFAULT_FONTS.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
          </select>
        </div>

        {/* Logotype */}
        <div style={{ marginBottom:24 }}>
          <label style={{ display:'block', fontSize:12, textTransform:'uppercase', letterSpacing:1, color:'var(--text-muted)', marginBottom:8, fontWeight:600 }}>Logotype</label>
          {settings.logotype ? (
            <div style={{ position:'relative', display:'inline-block', marginBottom:12 }}>
              <img src={settings.logotype} alt="Logo" style={{ maxHeight:60, maxWidth:'100%', borderRadius:4 }} />
              <button onClick={() => setSettings(prev => ({...prev, logotype:''}))} 
                style={{ position:'absolute', top:-8, right:-8, background:'var(--red)', color:'#fff', border:'none', borderRadius:'50%', width:20, height:20, cursor:'pointer', fontSize:10 }}>✕</button>
            </div>
          ) : (
            <div style={{ background:'var(--surface)', border:'1px dashed var(--border)', borderRadius:8, padding:'20px', textAlign:'center' }}>
              <input type="file" id="logo-upload" accept="image/png, image/jpeg, image/svg+xml" onChange={handleLogoUpload} style={{ display:'none' }} />
              <label htmlFor="logo-upload" style={{ cursor:'pointer', color:'var(--gold)', fontSize:14, fontWeight:600 }}>Upload Image</label>
              <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:4 }}>(Max 1MB recommended)</div>
            </div>
          )}
        </div>

        {/* Colors */}
        <div style={{ marginBottom:30 }}>
          <label style={{ display:'block', fontSize:12, textTransform:'uppercase', letterSpacing:1, color:'var(--text-muted)', marginBottom:12, fontWeight:600 }}>Theme Colors</label>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            {Object.keys(settings.colors).map(colorKey => (
              <div key={colorKey} style={{ display:'flex', alignItems:'center', background:'var(--surface)', padding:'6px 10px', borderRadius:8, border:'1px solid var(--border)' }}>
                <input type="color" value={settings.colors[colorKey]} onChange={e => handleColorChange(colorKey, e.target.value)}
                  style={{ width:24, height:24, padding:0, border:'none', borderRadius:4, cursor:'pointer', background:'transparent' }} />
                <span style={{ fontSize:13, marginLeft:8, color:'var(--text)', textTransform:'capitalize' }}>{colorKey}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop:'auto' }}>
          <button onClick={saveSettings} disabled={saving}
            style={{ width:'100%', background:'var(--gold)', color:'var(--bg)', border:'none', padding:'14px', borderRadius:8, fontSize:15, fontWeight:700, cursor:'pointer', opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </>
  );
}
