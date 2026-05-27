import React, { useEffect, useState } from 'react'
import { api } from '../services/api.js'

export default function SettingsPanel() {
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.health()
      .then(setHealth)
      .catch(() => setError('Backend not reachable. Make sure the backend is running on port 8000.'))
      .finally(() => setLoading(false))
  }, [])

  const isLive = health?.ai_mode === 'live'

  return (
    <div>
      <div className="card card-padded" style={{ marginBottom: 16 }}>
        <div className="settings-section">
          <div className="settings-section-title">Backend Status</div>

          {loading && <div style={{ color: 'var(--text-3)', fontSize: 14 }}>Checking backend…</div>}

          {error && (
            <div className="error-banner">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          {health && (
            <>
              <div className="settings-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Backend</div>
                  <div className="settings-row-desc">FastAPI server on port 8000</div>
                </div>
                <span className="status-pill live">
                  <span className="status-dot" />
                  Running
                </span>
              </div>
              <div className="settings-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">AI Mode</div>
                  <div className="settings-row-desc">
                    {isLive
                      ? 'Connected to OpenAI — real document analysis is active'
                      : 'No API key found — demo responses are being used'}
                  </div>
                </div>
                <span className={`status-pill ${isLive ? 'live' : 'mock'}`}>
                  <span className="status-dot" />
                  {isLive ? 'Live AI' : 'Demo Mode'}
                </span>
              </div>
              <div className="settings-row">
                <div className="settings-row-info">
                  <div className="settings-row-label">Version</div>
                </div>
                <span style={{ fontSize: 13, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                  {health.version}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Enable AI mode instructions */}
      <div className="card card-padded" style={{ marginBottom: 16 }}>
        <div className="settings-section">
          <div className="settings-section-title">Enable Real AI Analysis</div>
          <p style={{ fontSize: 14, color: 'var(--text-2)', marginBottom: 16, lineHeight: 1.6 }}>
            Handle It works in demo mode without any API key. To analyze real documents,
            add your OpenAI API key:
          </p>

          <div style={{ marginBottom: 14 }}>
            <div className="section-label">Step 1 — Create the .env file</div>
            <div className="code-block">
              <span className="comment"># In the backend/ folder, create a file named .env</span>{'\n'}
              <span className="comment"># (copy from .env.example)</span>{'\n'}
              cp .env.example .env
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div className="section-label">Step 2 — Add your API key</div>
            <div className="code-block">
              <span className="comment"># Edit backend/.env</span>{'\n'}
              <span className="key">OPENAI_API_KEY</span>=<span className="value">sk-your-key-here</span>
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <div className="section-label">Step 3 — Restart the backend</div>
            <div className="code-block">
              <span className="comment"># Stop the running server and restart</span>{'\n'}
              cd backend{'\n'}
              uvicorn main:app --reload
            </div>
          </div>

          <p style={{ fontSize: 13, color: 'var(--text-3)', lineHeight: 1.6 }}>
            The API key is never sent to the frontend. It is only used server-side.
            You can get an OpenAI API key at <strong>platform.openai.com</strong>.
          </p>
        </div>
      </div>

      {/* Demo mode info */}
      <div className="card card-padded" style={{ marginBottom: 16 }}>
        <div className="settings-section">
          <div className="settings-section-title">About Demo Mode</div>
          <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6 }}>
            When no API key is configured, Handle It returns realistic sample responses
            based on the document category you select. Demo mode is useful for exploring
            the app before connecting to OpenAI.
          </p>
          <ul style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.8, marginTop: 10, paddingLeft: 20 }}>
            <li>Demo responses are clearly labeled</li>
            <li>All app features work in demo mode</li>
            <li>Checklists, history, and save/delete all function normally</li>
            <li>No API key required — just run the backend</li>
          </ul>
        </div>
      </div>

      {/* Future placeholders */}
      <div className="card card-padded">
        <div className="settings-section">
          <div className="settings-section-title">Coming Soon</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              'Multi-page PDF text extraction with OCR',
              'Calendar reminders for key dates',
              'Email and SMS draft sending',
              'Family / shared household accounts',
              'Sensitive data redaction before saving',
              'Export results to PDF',
              'Browser extension for document capture',
              'Mobile app with camera support',
              'Gmail, Google Calendar, and Drive integrations',
              'Category-specific expert workflows',
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-3)' }}>
                <span>○</span> {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
