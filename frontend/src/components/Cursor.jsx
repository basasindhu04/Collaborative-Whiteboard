import React from 'react';

const CURSOR_COLORS = [
  '#e94560',
  '#4ade80',
  '#fbbf24',
  '#3b82f6',
  '#a855f7',
  '#f472b6',
  '#22d3d8'
];

const Cursor = ({ x, y, name }) => {
  const colorIndex = Math.abs(hashCode(name)) % CURSOR_COLORS.length;
  const color = CURSOR_COLORS[colorIndex];

  return (
    <div 
      className="remote-cursor" 
      data-testid="remote-cursor"
      style={{ 
        position: 'absolute',
        left: x,
        top: y,
        pointerEvents: 'none',
        zIndex: 1000
      }}
    >
      <svg 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        fill={color}
        style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}
      >
        <path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87a.5.5 0 0 0 .35-.85L6.35 2.85a.5.5 0 0 0-.85.36z" />
      </svg>
      <div 
        className="cursor-label"
        style={{ 
          backgroundColor: color,
          color: '#ffffff'
        }}
      >
        {name}
      </div>
    </div>
  );
};

// Simple hash function for generating consistent color index
function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export default Cursor;
