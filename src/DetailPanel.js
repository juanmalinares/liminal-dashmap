import React, { useRef, useEffect } from 'react';
import { COLOR_CSS } from './data';

export default function DetailPanel({ node, isLight, onUpdate, onClose }) {
  const titleRef = useRef(null);
  const descRef = useRef(null);

  useEffect(() => {
    if (titleRef.current) titleRef.current.textContent = node.detail.title;
    if (descRef.current) descRef.current.textContent = node.detail.desc;
  }, [node.id, node.detail.title, node.detail.desc]);

  const color = COLOR_CSS[node.colorKey] || 'var(--gold)';

  const commitTitle = () => {
    const v = titleRef.current?.textContent?.trim();
    if (v && v !== node.detail.title) {
      onUpdate(node.id, n => { n.detail.title = v; });
    }
  };
  const commitDesc = () => {
    const v = descRef.current?.textContent?.trim();
    if (v && v !== node.detail.desc) {
      onUpdate(node.id, n => { n.detail.desc = v; });
    }
  };
  const updateItem = (i, text) => {
    onUpdate(node.id, n => { n.detail.items[i] = text; });
  };
  const removeItem = (i) => {
    onUpdate(node.id, n => { n.detail.items.splice(i, 1); });
  };
  const addItem = () => {
    onUpdate(node.id, n => { n.detail.items.push('Nuevo item...'); });
  };

  return (
    <div style={{
      position:'absolute', right:14, top:60, width:330, maxHeight:'calc(100% - 74px)',
      background:'linear-gradient(155deg, var(--surface) 0%, var(--surface2) 100%)',
      borderRadius:14, borderColor: `${color}44`, borderWidth:1, borderStyle:'solid',
      boxShadow:`0 16px 50px var(--shadow)`,
      zIndex:10, overflow:'hidden', display:'flex', flexDirection:'column',
      animation:'slideIn 0.25s ease-out',
    }}>
      {/* Header */}
      <div style={{ padding:'16px 16px 12px', borderBottom:'1px solid var(--border)', flexShrink:0, display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:10, textTransform:'uppercase', letterSpacing:2, fontWeight:700, marginBottom:4, color }}>{node.detail.type}</div>
          <div ref={titleRef} contentEditable suppressContentEditableWarning spellCheck={false}
            onBlur={commitTitle}
            onKeyDown={e => { if(e.key==='Enter'){e.preventDefault();e.target.blur()} }}
            style={{ fontSize:19, fontWeight:700, color:'var(--cream)', lineHeight:1.2, outline:'none', minWidth:60 }} />
        </div>
        <button onClick={onClose} style={{
          background:'var(--surface3)', border:'none', color:'var(--text-muted)',
          width:26, height:26, borderRadius:7, cursor:'pointer', fontSize:13,
          display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
          fontFamily:'inherit',
        }}>✕</button>
      </div>

      {/* Body */}
      <div style={{ padding:'14px 16px', overflowY:'auto', flex:1 }}>
        <p ref={descRef} contentEditable suppressContentEditableWarning spellCheck={false}
          onBlur={commitDesc}
          style={{ fontSize:13.5, color:'var(--text)', lineHeight:1.6, margin:'0 0 14px', outline:'none', minHeight:20 }} />

        <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
          {node.detail.items.map((item, i) => (
            <PanelItem key={`${node.id}-${i}`} item={item} color={color} index={i}
              onUpdate={updateItem} onRemove={removeItem} />
          ))}
        </div>

        <button onClick={addItem} style={{
          marginTop:8, background:'none', border:'1px dashed var(--border)', color:'var(--text-muted)',
          padding:7, borderRadius:7, cursor:'pointer', fontSize:12, width:'100%',
          fontFamily:'inherit', transition:'all .2s',
        }}
          onMouseEnter={e=>{e.target.style.borderColor='var(--gold)';e.target.style.color='var(--gold)'}}
          onMouseLeave={e=>{e.target.style.borderColor='var(--border)';e.target.style.color='var(--text-muted)'}}
        >＋ Agregar item</button>
      </div>
    </div>
  );
}

function PanelItem({ item, color, index, onUpdate, onRemove }) {
  const ref = useRef(null);
  useEffect(() => { if(ref.current) ref.current.textContent = item; }, [item]);

  return (
    <div className="panel-item" style={{
      display:'flex', alignItems:'flex-start', gap:8, padding:'6px 10px',
      background:'var(--surface)', borderRadius:7, border:'1px solid var(--border)',
    }}>
      <div style={{ width:5,height:5,borderRadius:'50%',marginTop:6,flexShrink:0,opacity:.6,background:color }} />
      <span ref={ref} contentEditable suppressContentEditableWarning spellCheck={false}
        onBlur={() => {
          const v = ref.current?.textContent?.trim();
          if (v && v !== item) onUpdate(index, v);
        }}
        onKeyDown={e => { if(e.key==='Enter'){e.preventDefault();e.target.blur()} }}
        style={{ fontSize:12.5, color:'var(--text)', lineHeight:1.4, outline:'none', flex:1, minWidth:0 }} />
      <button onClick={() => onRemove(index)} style={{
        background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer',
        fontSize:14, opacity:0, transition:'opacity .2s', padding:'0 2px', flexShrink:0,
        fontFamily:'inherit',
      }}
        onMouseEnter={e=>e.target.style.opacity=1}
        onMouseLeave={e=>e.target.style.opacity=0}
      >✕</button>
    </div>
  );
}
