import React from 'react'

export default function Header({ view, onNav, scanCount }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-logo" onClick={() => onNav('upload')}>
          <div className="logo-icon">H</div>
          <span>Handle It</span>
        </div>
        <nav className="header-nav">
          <button
            className={`nav-btn ${view === 'upload' || view === 'analyzing' || view === 'result' ? 'active' : ''}`}
            onClick={() => onNav('upload')}
          >
            <span className="nav-icon">📤</span>
            <span>Upload</span>
          </button>
          <button
            className={`nav-btn ${view === 'history' || view === 'detail' ? 'active' : ''}`}
            onClick={() => onNav('history')}
          >
            <span className="nav-icon">📋</span>
            <span>History</span>
            {scanCount > 0 && <span className="nav-badge">{scanCount}</span>}
          </button>
          <button
            className={`nav-btn ${view === 'settings' ? 'active' : ''}`}
            onClick={() => onNav('settings')}
          >
            <span className="nav-icon">⚙️</span>
            <span>Settings</span>
          </button>
        </nav>
      </div>
    </header>
  )
}
