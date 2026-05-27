import React, { useState } from 'react'
import DecisionCard from './DecisionCard.jsx'
import { api } from '../services/api.js'
import { formatDateTime, categoryIcon } from '../utils/formatters.js'

export default function ScanDetail({ scan, onBack, onDelete }) {
  const [localScan, setLocalScan] = useState(scan)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [error, setError] = useState('')

  const analysis = localScan.analysis || {}

  async function handleToggle(itemId, completed) {
    try {
      const updated = await api.updateChecklist(localScan.id, itemId, completed)
      setLocalScan(updated)
    } catch (e) {
      setError('Could not update checklist item.')
    }
  }

  async function handleDelete() {
    if (!deleteConfirm) {
      setDeleteConfirm(true)
      setTimeout(() => setDeleteConfirm(false), 3000)
      return
    }
    try {
      await api.deleteScan(localScan.id)
      onDelete(localScan.id)
    } catch (e) {
      setError('Could not delete scan.')
    }
  }

  return (
    <div className="scan-detail-page">
      <button className="detail-back-btn" onClick={onBack}>
        ← Back to History
      </button>

      <div className="result-toolbar">
        <div className="result-toolbar-left">
          <span style={{ fontSize: 22 }}>{categoryIcon(localScan.category)}</span>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
              Saved {formatDateTime(localScan.created_at)}
            </div>
            {localScan.user_question && (
              <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 2 }}>
                Q: {localScan.user_question}
              </div>
            )}
          </div>
        </div>
        <div className="result-toolbar-right">
          <button
            className={`btn btn-sm ${deleteConfirm ? 'btn-danger' : 'btn-secondary'}`}
            onClick={handleDelete}
          >
            {deleteConfirm ? '⚠️ Confirm delete' : '🗑️ Delete'}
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
        analysis={localScan.analysis}
        onToggleChecklist={handleToggle}
        savedScanId={localScan.id}
      />
    </div>
  )
}
