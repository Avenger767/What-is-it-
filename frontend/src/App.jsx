import React, { useState, useEffect, useCallback } from 'react'
import Header from './components/Header.jsx'
import UploadPanel from './components/UploadPanel.jsx'
import LoadingAnalysis from './components/LoadingAnalysis.jsx'
import DecisionCard from './components/DecisionCard.jsx'
import HistoryPanel from './components/HistoryPanel.jsx'
import ScanDetail from './components/ScanDetail.jsx'
import SettingsPanel from './components/SettingsPanel.jsx'
import UrgencyBadge from './components/UrgencyBadge.jsx'
import { api } from './services/api.js'
import { categoryIcon } from './utils/formatters.js'

export default function App() {
  const [view, setView] = useState('upload')
  const [currentResult, setCurrentResult] = useState(null)
  const [currentMeta, setCurrentMeta] = useState({})
  const [selectedScan, setSelectedScan] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [scanCount, setScanCount] = useState(0)
  const [recentScans, setRecentScans] = useState([])
  const [savedScanId, setSavedScanId] = useState(null)
  const [isSaved, setIsSaved] = useState(false)
  const [historyRefresh, setHistoryRefresh] = useState(0)
  const [aiMode, setAiMode] = useState(null)
  const [localChecklist, setLocalChecklist] = useState([])

  useEffect(() => {
    loadRecentScans()
    api.health()
      .then((h) => setAiMode(h.ai_mode))
      .catch(() => {})
  }, [])

  async function loadRecentScans() {
    try {
      const scans = await api.getScans()
      setRecentScans(scans)
      setScanCount(scans.length)
    } catch (_) {}
  }

  async function handleAnalyze(file, category, userQuestion) {
    setError('')
    setIsLoading(true)
    setCurrentResult(null)
    setSavedScanId(null)
    setIsSaved(false)
    setView('analyzing')

    try {
      const result = await api.analyze(file, category, userQuestion)
      setCurrentResult(result)
      setLocalChecklist(result.checklist || [])
      setCurrentMeta({ category, userQuestion, fileName: file.name })
      setView('result')
    } catch (e) {
      setError(e.message || 'Analysis failed. Please try again.')
      setView('upload')
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSave() {
    if (!currentResult || isSaved) return
    try {
      const resultToSave = { ...currentResult, checklist: localChecklist }
      const saved = await api.saveScan(resultToSave, currentMeta)
      setSavedScanId(saved.id)
      setIsSaved(true)
      setHistoryRefresh((n) => n + 1)
      loadRecentScans()
    } catch (e) {
      setError('Could not save scan.')
    }
  }

  function handleLocalToggle(itemId, completed) {
    setLocalChecklist((prev) =>
      prev.map((item) => item.id === itemId ? { ...item, completed } : item)
    )
  }

  function handleNav(dest) {
    setError('')
    setView(dest)
    if (dest === 'history') {
      setHistoryRefresh((n) => n + 1)
    }
    if (dest === 'upload') {
      loadRecentScans()
    }
  }

  function handleOpenScan(scan) {
    setSelectedScan(scan)
    setView('detail')
  }

  function handleDeleteFromDetail(deletedId) {
    setScanCount((n) => Math.max(0, n - 1))
    setRecentScans((prev) => prev.filter((s) => s.id !== deletedId))
    setView('history')
    setHistoryRefresh((n) => n + 1)
  }

  function handleNewAnalysis() {
    setCurrentResult(null)
    setLocalChecklist([])
    setSavedScanId(null)
    setIsSaved(false)
    setError('')
    setView('upload')
  }

  return (
    <div className="app">
      <Header
        view={view}
        onNav={handleNav}
        scanCount={scanCount}
      />

      {aiMode === 'mock' && view !== 'settings' && (
        <div className="mode-banner">
          Demo mode active — documents are not analyzed. Go to{' '}
          <a href="#" onClick={(e) => { e.preventDefault(); handleNav('settings') }}>
            Settings
          </a>{' '}
          to enable real AI analysis.
        </div>
      )}

      <main className="main-content">
        <div className="container">
          {/* ── Upload screen ─────────────────────────────── */}
          {view === 'upload' && (
            <div className="page">
              {error && (
                <div className="error-banner">
                  <span className="error-icon">⚠️</span>
                  {error}
                  <button
                    style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
                    onClick={() => setError('')}
                  >✕</button>
                </div>
              )}
              <UploadPanel
                onAnalyze={handleAnalyze}
                isLoading={isLoading}
                recentScans={recentScans}
                onOpenScan={handleOpenScan}
              />
            </div>
          )}

          {/* ── Analyzing screen ──────────────────────────── */}
          {view === 'analyzing' && (
            <LoadingAnalysis />
          )}

          {/* ── Result screen ─────────────────────────────── */}
          {view === 'result' && currentResult && (
            <div className="page result-page">
              <div className="result-toolbar">
                <div className="result-toolbar-left">
                  <span style={{ fontSize: 22 }}>
                    {categoryIcon(currentResult.category)}
                  </span>
                  <UrgencyBadge level={currentResult.urgency} />
                  {currentMeta.fileName && (
                    <span style={{ fontSize: 13, color: 'var(--text-3)' }}>
                      {currentMeta.fileName}
                    </span>
                  )}
                </div>
                <div className="result-toolbar-right">
                  {isSaved ? (
                    <span className="saved-indicator">✓ Saved to history</span>
                  ) : (
                    <button className="btn btn-secondary btn-sm" onClick={handleSave}>
                      💾 Save to history
                    </button>
                  )}
                  <button className="btn btn-ghost btn-sm" onClick={handleNewAnalysis}>
                    + New scan
                  </button>
                </div>
              </div>

              {error && (
                <div className="error-banner">
                  <span className="error-icon">⚠️</span>
                  {error}
                </div>
              )}

              <DecisionCard
                analysis={{ ...currentResult, checklist: localChecklist }}
                onToggleChecklist={handleLocalToggle}
                isSaved={isSaved}
              />
            </div>
          )}

          {/* ── History screen ────────────────────────────── */}
          {view === 'history' && (
            <div className="page">
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 22, fontWeight: 800 }}>Scan History</h2>
                <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>
                  Your saved document analyses.
                </p>
              </div>
              <HistoryPanel
                onOpenScan={handleOpenScan}
                refreshTrigger={historyRefresh}
              />
            </div>
          )}

          {/* ── Detail screen ─────────────────────────────── */}
          {view === 'detail' && selectedScan && (
            <div className="page">
              <ScanDetail
                scan={selectedScan}
                onBack={() => setView('history')}
                onDelete={handleDeleteFromDetail}
              />
            </div>
          )}

          {/* ── Settings screen ───────────────────────────── */}
          {view === 'settings' && (
            <div className="page">
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 22, fontWeight: 800 }}>Settings</h2>
                <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 4 }}>
                  Configure Handle It.
                </p>
              </div>
              <SettingsPanel />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
