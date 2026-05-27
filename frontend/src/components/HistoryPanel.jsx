import React, { useState, useEffect } from 'react'
import { api } from '../services/api.js'
import UrgencyBadge from './UrgencyBadge.jsx'
import { formatDateTime, categoryIcon, truncate } from '../utils/formatters.js'

const FILTER_OPTIONS = [
  { value: 'all', label: 'All categories' },
  { value: 'bill', label: 'Bill' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'government', label: 'Government/Mail' },
  { value: 'school', label: 'School' },
  { value: 'medical', label: 'Medical' },
  { value: 'legal', label: 'Legal/Official' },
  { value: 'work', label: 'Work' },
  { value: 'product', label: 'Product' },
  { value: 'home', label: 'Home/Repair' },
  { value: 'other', label: 'Other' },
]

export default function HistoryPanel({ onOpenScan, refreshTrigger }) {
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    loadScans()
  }, [refreshTrigger])

  async function loadScans() {
    setLoading(true)
    try {
      const data = await api.getScans()
      setScans(data)
    } catch (e) {
      setError('Could not load history. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(e, scanId) {
    e.stopPropagation()
    if (deleteConfirm !== scanId) {
      setDeleteConfirm(scanId)
      setTimeout(() => setDeleteConfirm(null), 3000)
      return
    }
    try {
      await api.deleteScan(scanId)
      setScans((prev) => prev.filter((s) => s.id !== scanId))
      setDeleteConfirm(null)
    } catch (e) {
      setError('Could not delete scan.')
    }
  }

  const filtered = scans.filter((scan) => {
    const matchCat =
      categoryFilter === 'all' ||
      (scan.category || '').toLowerCase().includes(categoryFilter.toLowerCase())
    const matchSearch =
      !search ||
      (scan.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (scan.summary || '').toLowerCase().includes(search.toLowerCase()) ||
      (scan.category || '').toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  function checklistProgress(scan) {
    const items = scan.analysis?.checklist || []
    if (!items.length) return null
    const done = items.filter((i) => i.completed).length
    return `${done}/${items.length} done`
  }

  return (
    <div>
      <div className="history-toolbar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search scans…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="filter-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          {FILTER_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="error-banner">
          <span className="error-icon">⚠️</span>
          {error}
        </div>
      )}

      {loading ? (
        <div className="empty-state">
          <span className="empty-icon">⏳</span>
          <div className="empty-title">Loading history…</div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">{search || categoryFilter !== 'all' ? '🔍' : '📂'}</span>
          <div className="empty-title">
            {search || categoryFilter !== 'all' ? 'No matching scans' : 'No saved scans yet'}
          </div>
          <div className="empty-sub">
            {search || categoryFilter !== 'all'
              ? 'Try a different search or filter.'
              : 'Upload and analyze a document, then save the result to see it here.'}
          </div>
        </div>
      ) : (
        <div className="scans-grid">
          {filtered.map((scan) => {
            const analysis = scan.analysis || {}
            const progress = checklistProgress(scan)
            return (
              <div
                key={scan.id}
                className="scan-card"
                onClick={() => onOpenScan(scan)}
              >
                <div className="scan-card-header">
                  <span className="scan-card-icon">{categoryIcon(scan.category)}</span>
                  <div className="scan-card-badges">
                    <UrgencyBadge level={scan.urgency || analysis.urgency} />
                  </div>
                </div>
                <div className="scan-card-title">
                  {scan.title || analysis.title || 'Untitled scan'}
                </div>
                <div className="scan-card-summary">
                  {truncate(scan.summary || analysis.summary, 100)}
                </div>
                <div className="scan-card-footer">
                  <span className="scan-card-date">{formatDateTime(scan.created_at)}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {progress && (
                      <span className="scan-card-checklist">✅ {progress}</span>
                    )}
                    <button
                      className="scan-card-delete"
                      onClick={(e) => handleDelete(e, scan.id)}
                      title={deleteConfirm === scan.id ? 'Click again to confirm' : 'Delete scan'}
                    >
                      {deleteConfirm === scan.id ? '⚠️ Confirm' : '🗑️'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
