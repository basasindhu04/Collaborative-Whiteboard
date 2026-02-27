import React from 'react';

const COLORS = [
  '#ffffff',
  '#e94560',
  '#4ade80',
  '#fbbf24',
  '#3b82f6',
  '#a855f7'
];

const Toolbar = ({
  currentTool,
  setCurrentTool,
  currentColor,
  setCurrentColor,
  brushSize,
  setBrushSize,
  onUndo,
  onRedo,
  onClear,
  canUndo,
  canRedo
}) => {
  return (
    <div className="toolbar">
      <div className="toolbar-section">
        <button
          className={`tool-button ${currentTool === 'pen' ? 'active' : ''}`}
          onClick={() => setCurrentTool('pen')}
          data-testid="tool-pen"
          title="Pen Tool"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 19l7-7 3 3-7 7-3-3z" />
            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
            <path d="M2 2l7.586 7.586" />
            <circle cx="11" cy="11" r="2" />
          </svg>
        </button>

        <button
          className={`tool-button ${currentTool === 'rectangle' ? 'active' : ''}`}
          onClick={() => setCurrentTool('rectangle')}
          data-testid="tool-rectangle"
          title="Rectangle Tool"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          </svg>
        </button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-section colors">
        {COLORS.map(color => (
          <button
            key={color}
            className={`color-button ${currentColor === color ? 'active' : ''}`}
            style={{ backgroundColor: color }}
            onClick={() => setCurrentColor(color)}
            title={color}
          />
        ))}
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-section brush-size">
        <input
          type="range"
          min="1"
          max="20"
          value={brushSize}
          onChange={(e) => setBrushSize(parseInt(e.target.value))}
          className="brush-slider"
        />
        <span className="brush-size-label">{brushSize}px</span>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-section">
        <button
          className="tool-button"
          onClick={onUndo}
          disabled={!canUndo}
          data-testid="undo-button"
          title="Undo (Ctrl+Z)"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 7v6h6" />
            <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
          </svg>
        </button>

        <button
          className="tool-button"
          onClick={onRedo}
          disabled={!canRedo}
          data-testid="redo-button"
          title="Redo (Ctrl+Shift+Z)"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 7v6h-6" />
            <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
          </svg>
        </button>

        <button
          className="tool-button clear-button"
          onClick={onClear}
          title="Clear Board"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18" />
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
