import React from 'react';

export default function ContextMenu({ x, y, visible, onEdit, onDuplicate, onColor, onDelete, onClose }) {
  if (!visible) return null;

  const items = [
    { label: '✏️  Editar label', action: onEdit },
    { label: '📋  Duplicar', action: onDuplicate },
    { label: '🎨  Cambiar color', action: onColor },
    { label: '🗑  Eliminar', action: onDelete, danger: true },
  ];

  return (
    <>
      {/* Backdrop to close */}
      <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:19 }} />
      <div style={{
        position:'fixed', left:x, top:y, zIndex:20,
        background:'var(--surface)', border:'1px solid var(--border)',
        borderRadius:10, padding:4, minWidth:160,
        boxShadow:'0 8px 30px rgba(0,0,0,.4)',
      }}>
        {items.map((it,i) => (
          <div key={i} onClick={() => { it.action(); onClose(); }}
            style={{
              padding:'8px 14px', cursor:'pointer', fontSize:13, color: it.danger ? 'var(--text)' : 'var(--text)',
              borderRadius:6, transition:'background .15s', fontFamily:'inherit',
            }}
            onMouseEnter={e => {
              e.target.style.background = 'var(--surface3)';
              e.target.style.color = it.danger ? 'var(--red)' : 'var(--cream)';
            }}
            onMouseLeave={e => {
              e.target.style.background = 'transparent';
              e.target.style.color = 'var(--text)';
            }}
          >{it.label}</div>
        ))}
      </div>
    </>
  );
}
