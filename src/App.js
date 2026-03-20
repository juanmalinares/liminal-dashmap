import React, { useState, useCallback, useRef } from 'react';
import { DEFAULT_NODES, DEFAULT_CONNS, COLOR_KEYS, COLOR_CSS, COLOR_HEX_DARK, COLOR_HEX_LIGHT } from './data';
import { usePersistedState } from './usePersistedState';
import { useAuth } from './AuthContext';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from './firebaseConfig';
import DetailPanel from './DetailPanel';
import ContextMenu from './ContextMenu';
import LoginPage from './LoginPage';
import BrandingPanel from './BrandingPanel';
import './styles.css';

const CW = 1100, CH = 780;

let nodeCounter = 200;

function ctr(n) { return { x: n.x + n.w / 2, y: n.y + n.h / 2 }; }

function getLinked(conns, id) {
  const s = new Set();
  if (!id) return s;
  conns.forEach(c => { if (c.from === id || c.to === id) { s.add(c.from); s.add(c.to); } });
  return s;
}

export default function App() {
  const { user, loading, logout } = useAuth();
  const { nodes, conns, isLight, persist, resetAll } = usePersistedState(DEFAULT_NODES, DEFAULT_CONNS);
  const [activeId, setActiveId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [ctx, setCtx] = useState({ visible: false, x: 0, y: 0, nodeId: null });
  const [toast, setToast] = useState(false);
  const dragRef = useRef(null);
  const [brandingVisible, setBrandingVisible] = useState(false);
  const [brandSettings, setBrandSettings] = useState({
    brandName: 'Liminal Alchemy',
    font: 'Cormorant Garamond',
    logotype: '',
    colors: null
  });

  // Load branding settings from Firestore
  React.useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, 'users', user.uid, 'settings', 'branding'), (docSnap) => {
      if (docSnap.exists()) {
        setBrandSettings(prev => ({ ...prev, ...docSnap.data() }));
      }
    });
    return () => unsub();
  }, [user]);

  // Apply Font and CSS Variables dynamically
  React.useEffect(() => {
    // Inject Font Link
    if (brandSettings.font) {
      let link = document.getElementById('dynamic-font');
      if (!link) {
        link = document.createElement('link');
        link.id = 'dynamic-font';
        link.rel = 'stylesheet';
        document.head.appendChild(link);
      }
      const fontUrl = `https://fonts.googleapis.com/css2?family=${brandSettings.font.replace(/ /g, '+')}:wght@400;500;600;700&display=swap`;
      link.href = fontUrl;
      
      // Update body font-family directly 
      document.body.style.fontFamily = `'${brandSettings.font}', sans-serif`;
    }

    // Update CSS variables
    if (brandSettings.colors) {
      const root = document.documentElement;
      Object.keys(brandSettings.colors).forEach(key => {
        root.style.setProperty(`--${key}`, brandSettings.colors[key]);
      });
    }
  }, [brandSettings.font, brandSettings.colors]);

  if (loading) {
    return <div style={{width:'100vw',height:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--bg)',color:'var(--gold)'}}>Loading...</div>;
  }
  if (!user) {
    return <LoginPage />;
  }

  const nMap = {};
  nodes.forEach(n => { nMap[n.id] = n; });

  const hex = useCallback((key) => (isLight ? COLOR_HEX_LIGHT : COLOR_HEX_DARK)[key] || '#D4A574', [isLight]);
  const linked = getLinked(conns, activeId);

  // Save + toast
  const save = useCallback((updater) => {
    persist(updater);
    setToast(true);
    setTimeout(() => setToast(false), 1200);
  }, [persist]);

  // Theme
  const toggleTheme = () => save(prev => ({ ...prev, isLight: !prev.isLight }));

  // Node update helper
  const updateNode = useCallback((id, fn) => {
    save(prev => {
      const next = { ...prev, nodes: prev.nodes.map(n => {
        if (n.id !== id) return n;
        const copy = JSON.parse(JSON.stringify(n));
        fn(copy);
        return copy;
      })};
      return next;
    });
  }, [save]);

  // Drag
  const startDrag = (e, node) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const canvas = document.getElementById('canvas');
    const rect = canvas.getBoundingClientRect();
    const scaleX = CW / rect.width, scaleY = CH / rect.height;
    const offX = e.clientX - rect.left - (node.x / CW) * rect.width;
    const offY = e.clientY - rect.top - (node.y / CH) * rect.height;
    let moved = false;
    let latestNode = { ...node };

    const onMove = (ev) => {
      moved = true;
      const nx = Math.max(0, Math.min(CW - node.w, (ev.clientX - rect.left - offX) * scaleX));
      const ny = Math.max(0, Math.min(CH - node.h, (ev.clientY - rect.top - offY) * scaleY));
      latestNode = { ...latestNode, x: nx, y: ny };
      // Direct DOM update for performance
      const el = document.querySelector(`[data-node-id="${node.id}"]`);
      if (el) {
        el.style.left = `${(nx / CW) * 100}%`;
        el.style.top = `${(ny / CH) * 100}%`;
        el.style.opacity = '0.85';
        el.style.zIndex = '10';
        el.style.cursor = 'grabbing';
      }
      // Redraw lines via quick state
      dragRef.current = { id: node.id, x: nx, y: ny };
      // Force SVG lines redraw
      renderLinesDirect(node.id, nx, ny);
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      dragRef.current = null;
      const el = document.querySelector(`[data-node-id="${node.id}"]`);
      if (el) { el.style.opacity = ''; el.style.zIndex = ''; el.style.cursor = ''; }
      if (moved) {
        save(prev => ({
          ...prev,
          nodes: prev.nodes.map(n => n.id === node.id ? { ...n, x: latestNode.x, y: latestNode.y } : n),
        }));
      } else {
        setActiveId(prev => prev === node.id ? null : node.id);
      }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  // Direct SVG line rendering during drag (avoids React re-render)
  const renderLinesDirect = (dragNodeId, nx, ny) => {
    const svg = document.getElementById('lines-svg');
    if (!svg) return;
    const lines = svg.querySelectorAll('line');
    let li = 0;
    conns.forEach(c => {
      if (!nMap[c.from] || !nMap[c.to]) return;
      const fromN = c.from === dragNodeId ? { ...nMap[c.from], x: nx, y: ny } : nMap[c.from];
      const toN = c.to === dragNodeId ? { ...nMap[c.to], x: nx, y: ny } : nMap[c.to];
      const a = ctr(fromN), b = ctr(toN);
      if (lines[li]) {
        lines[li].setAttribute('x1', a.x); lines[li].setAttribute('y1', a.y);
        lines[li].setAttribute('x2', b.x); lines[li].setAttribute('y2', b.y);
      }
      li++;
    });
  };

  // Double-click edit
  const startEdit = (id) => {
    const node = nMap[id];
    if (!node) return;
    setActiveId(id);
    setEditingId(id);
    setEditValue(node.label.join(' '));
  };

  const commitEdit = () => {
    if (!editingId) return;
    const v = editValue.trim();
    if (v) {
      updateNode(editingId, n => {
        n.label = v.length > 14 ? [v.substring(0, Math.ceil(v.length / 2)), v.substring(Math.ceil(v.length / 2))] : [v];
      });
    }
    setEditingId(null);
  };

  // Context menu actions
  const ctxEdit = () => { if (ctx.nodeId) startEdit(ctx.nodeId); };
  const ctxDuplicate = () => {
    if (!ctx.nodeId || !nMap[ctx.nodeId]) return;
    const src = nMap[ctx.nodeId];
    const id = 'node_' + (++nodeCounter) + '_' + Date.now();
    const copy = JSON.parse(JSON.stringify(src));
    copy.id = id; copy.x += 30; copy.y += 30;
    copy.label = src.label.map(l => l + ' (copy)');
    copy.detail.title += ' (copy)';
    const newConns = conns.filter(c => c.from === src.id || c.to === src.id).map(c => ({
      from: c.from === src.id ? id : c.from,
      to: c.to === src.id ? id : c.to,
      dashed: c.dashed,
    }));
    save(prev => ({
      ...prev,
      nodes: [...prev.nodes, copy],
      conns: [...prev.conns, ...newConns],
    }));
    setActiveId(id);
  };
  const ctxColor = () => {
    if (!ctx.nodeId || !nMap[ctx.nodeId]) return;
    const node = nMap[ctx.nodeId];
    const idx = COLOR_KEYS.indexOf(node.colorKey);
    const next = COLOR_KEYS[(idx + 1) % COLOR_KEYS.length];
    updateNode(ctx.nodeId, n => { n.colorKey = next; });
  };
  const ctxDelete = () => {
    if (!ctx.nodeId || !nMap[ctx.nodeId]) return;
    if (!window.confirm(`¿Eliminar "${nMap[ctx.nodeId].label.join(' ')}"?`)) return;
    save(prev => ({
      ...prev,
      nodes: prev.nodes.filter(n => n.id !== ctx.nodeId),
      conns: prev.conns.filter(c => c.from !== ctx.nodeId && c.to !== ctx.nodeId),
    }));
    if (activeId === ctx.nodeId) setActiveId(null);
  };

  // Add node
  const addNode = () => {
    const id = 'node_' + (++nodeCounter) + '_' + Date.now();
    save(prev => ({
      ...prev,
      nodes: [...prev.nodes, {
        id, x: CW / 2 - 75, y: CH / 2 - 25, w: 150, h: 50,
        label: ['Nuevo Nodo'], type: 'detail', colorKey: 'gold',
        detail: { title: 'Nuevo Nodo', type: 'Componente', desc: 'Descripción...', items: ['Item 1'] },
      }],
    }));
    setActiveId(id);
    setTimeout(() => startEdit(id), 100);
  };

  const activeNode = activeId ? nMap[activeId] : null;

  return (
    <div className={`app-root${isLight ? ' light' : ''}`}>
      {/* Grid */}
      <svg className="grid-bg"><defs><pattern id="gg" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0L0 0 0 60" fill="none" stroke="currentColor" strokeWidth=".5"/></pattern></defs><rect width="100%" height="100%" fill="url(#gg)"/></svg>

      {/* Header */}
      <div className="header" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {brandSettings.logotype ? (
          <img src={brandSettings.logotype} alt="Logotype" style={{ maxHeight: 60, borderRadius: 8 }} />
        ) : null}
        <div>
          <div className="brand">{brandSettings.brandName}</div>
          <div className="title">Operating System Map</div>
          <div className="sub">Click: detalles · Doble click: editar · Drag: mover · Right click: opciones</div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <button className="tb-btn" onClick={addNode}>＋ Nodo</button>
        <button className="tb-btn" onClick={() => setBrandingVisible(true)}>⚙️ Brand</button>
        <button className="tb-btn" onClick={resetAll}>↺ Reset</button>
        <label className="switch">
          <input type="checkbox" checked={isLight} onChange={toggleTheme} />
          <span className="slider" />
          <span className="ico ico-m">🌙</span>
          <span className="ico ico-s">☀️</span>
        </label>
        {user && (
          <div className="user-menu">
            <img src={user.photoURL} alt={user.displayName} className="user-avatar" title={user.displayName} />
            <button className="tb-btn logout-btn" onClick={logout} title="Sign Out">Sign Out</button>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="legend">
        {[{c:'gold',l:'Core'},{c:'blue',l:'Estructura'},{c:'green',l:'Rituales'},{c:'purple',l:'Notion'},{c:'orange',l:'AI'},{c:'red',l:'Playbooks'}].map(i => (
          <div key={i.l} className="legend-item">
            <div className="legend-dot" style={{ background:`var(--${i.c})` }} />
            <span className="legend-label">{i.l}</span>
          </div>
        ))}
      </div>

      {/* Toast */}
      <div className={`save-toast${toast ? ' show' : ''}`}>✓ Guardado</div>

      {/* Canvas */}
      <div className="canvas-wrap">
        <div id="canvas" className="canvas">
          {/* SVG Lines */}
          <svg id="lines-svg" viewBox={`0 0 ${CW} ${CH}`} preserveAspectRatio="xMidYMid meet" className="lines-svg">
            {conns.map((c, i) => {
              if (!nMap[c.from] || !nMap[c.to]) return null;
              const a = ctr(nMap[c.from]), b = ctr(nMap[c.to]);
              const hi = activeId && (c.from === activeId || c.to === activeId);
              return (
                <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                  stroke={hi ? hex('gold') : (isLight ? '#A09888' : '#706860')}
                  strokeWidth={hi ? 1.8 : 0.8}
                  strokeDasharray={c.dashed ? '6,4' : 'none'}
                  opacity={hi ? 0.55 : (activeId ? 0.05 : 0.15)} />
              );
            })}
          </svg>

          {/* Nodes */}
          {nodes.map(node => {
            const isA = activeId === node.id;
            const isC = linked.has(node.id);
            const dim = activeId && !isA && !isC;
            const isCore = node.type === 'core';
            const isP = node.type === 'pillar';
            const isEditing = editingId === node.id;
            const nodeHex = hex(node.colorKey);
            const cssColor = COLOR_CSS[node.colorKey] || 'var(--gold)';

            return (
              <div key={node.id} data-node-id={node.id}
                className={`node${isCore ? ' type-core' : ''}${isA ? ' active' : ''}${dim ? ' dimmed' : ''}`}
                style={{
                  left: `${(node.x / CW) * 100}%`,
                  top: `${(node.y / CH) * 100}%`,
                  width: `${(node.w / CW) * 100}%`,
                  height: `${(node.h / CH) * 100}%`,
                  borderColor: isA ? cssColor : (isC ? nodeHex + '55' : undefined),
                  boxShadow: isA ? `0 0 28px ${nodeHex}22, 0 0 56px ${nodeHex}0A` : undefined,
                  background: isA ? 'var(--surface2)' : undefined,
                }}
                onMouseDown={e => startDrag(e, node)}
                onDoubleClick={e => { e.preventDefault(); startEdit(node.id); }}
                onContextMenu={e => { e.preventDefault(); setCtx({ visible: true, x: e.clientX, y: e.clientY, nodeId: node.id }); }}
              >
                {(isP || isCore) && (
                  <div className="accent-bar" style={{
                    left: isCore ? '22%' : '14%', right: isCore ? '22%' : '14%',
                    background: cssColor, opacity: isA ? 1 : 0.4,
                  }} />
                )}
                {node.type === 'detail' && (
                  <div className="detail-dot" style={{ background: cssColor, opacity: isA ? 0.9 : 0.35 }} />
                )}

                {isEditing ? (
                  <input className="edit-input" value={editValue}
                    autoFocus
                    onChange={e => setEditValue(e.target.value)}
                    onBlur={commitEdit}
                    onKeyDown={e => { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { setEditingId(null); } }}
                    style={{ fontSize: isCore ? 15 : 13, fontWeight: isCore || isP ? 700 : 600 }}
                    onClick={e => e.stopPropagation()}
                    onMouseDown={e => e.stopPropagation()}
                  />
                ) : (
                  node.label.map((l, li) => (
                    <div key={li} className="node-line" style={{
                      fontSize: isCore ? 16 : isP ? 15 : 13,
                      fontWeight: isCore || isP ? 700 : 600,
                      letterSpacing: isCore ? 3 : isP ? 1 : 0.3,
                      textTransform: isCore ? 'uppercase' : 'none',
                      color: isA ? 'var(--cream)' : isC ? 'var(--text)' : dim ? 'var(--text-muted)' : 'var(--text)',
                    }}>{l}</div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail Panel */}
      {activeNode && (
        <DetailPanel node={activeNode} isLight={isLight}
          onUpdate={updateNode}
          onClose={() => setActiveId(null)} />
      )}

      {/* Context Menu */}
      <ContextMenu {...ctx}
        onEdit={ctxEdit} onDuplicate={ctxDuplicate}
        onColor={ctxColor} onDelete={ctxDelete}
        onClose={() => setCtx(prev => ({ ...prev, visible: false }))} />
      {/* Branding Panel */}
      <BrandingPanel 
        visible={brandingVisible} 
        onClose={() => setBrandingVisible(false)}
        currentSettings={brandSettings}
      />
    </div>
  );
}
