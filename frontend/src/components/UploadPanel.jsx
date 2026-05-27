import React, { useState, useRef } from 'react'
import CategorySelector from './CategorySelector.jsx'

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function fileIcon(file) {
  if (!file) return '📄'
  const name = file.name.toLowerCase()
  if (name.endsWith('.pdf')) return '📕'
  if (name.match(/\.(jpg|jpeg|png|webp|gif|heic)$/)) return '🖼️'
  return '📄'
}

export default function UploadPanel({ onAnalyze, isLoading, recentScans, onOpenScan }) {
  const [file, setFile] = useState(null)
  const [category, setCategory] = useState('other')
  const [userQuestion, setUserQuestion] = useState('')
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const ACCEPTED = '.jpg,.jpeg,.png,.webp,.gif,.heic,.pdf'
  const MAX_MB = 20

  function handleFile(f) {
    if (!f) return
    const ext = f.name.toLowerCase().split('.').pop()
    const ok = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'pdf'].includes(ext)
    if (!ok) {
      setError('Unsupported file type. Please upload an image (JPG, PNG, WEBP) or a PDF.')
      return
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setError(`File too large. Maximum size is ${MAX_MB} MB.`)
      return
    }
    setError('')
    setFile(f)
  }

  function handleInputChange(e) {
    handleFile(e.target.files[0])
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  function handleDragOver(e) {
    e.preventDefault()
    setDragging(true)
  }

  function handleDragLeave() {
    setDragging(false)
  }

  function removeFile(e) {
    e.stopPropagation()
    setFile(null)
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!file) {
      setError('Please select a file to analyze.')
      return
    }
    setError('')
    onAnalyze(file, category, userQuestion)
  }

  const canSubmit = !!file && !isLoading

  return (
    <div className="upload-page">
      <div className="upload-hero">
        <h1>
          <span className="brand-accent">Handle It</span>
        </h1>
        <p className="tagline">Take a picture. Know what to do next.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card card-padded">
          {/* Drop zone */}
          <div
            className={`dropzone ${dragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => !file && inputRef.current?.click()}
          >
            {!file && (
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED}
                onChange={handleInputChange}
              />
            )}
            <div className="dropzone-icon">
              {file ? '✅' : '📤'}
            </div>
            {file ? (
              <div className="dropzone-title">File ready</div>
            ) : (
              <>
                <div className="dropzone-title">Drop your file here, or click to browse</div>
                <div className="dropzone-sub">Upload a photo, scan, or PDF of anything confusing</div>
                <div className="dropzone-formats">
                  {['JPG', 'PNG', 'WEBP', 'HEIC', 'PDF'].map((f) => (
                    <span key={f} className="format-tag">{f}</span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* File preview */}
          {file && (
            <div className="file-preview">
              <span className="file-preview-icon">{fileIcon(file)}</span>
              <div className="file-preview-info">
                <div className="file-preview-name">{file.name}</div>
                <div className="file-preview-size">{formatBytes(file.size)}</div>
              </div>
              <button
                type="button"
                className="file-remove-btn"
                onClick={removeFile}
                title="Remove file"
              >
                ✕
              </button>
            </div>
          )}

          {error && (
            <div className="error-banner" style={{ marginTop: 12 }}>
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <div className="upload-form">
            {/* Optional question */}
            <div className="form-group">
              <label className="form-label">What are you trying to figure out? (optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder='e.g. "Do I need to pay this?" or "Is this a scam?"'
                value={userQuestion}
                onChange={(e) => setUserQuestion(e.target.value)}
                maxLength={300}
              />
            </div>

            {/* Category */}
            <div className="form-group">
              <label className="form-label">What kind of document is this?</label>
              <CategorySelector selected={category} onChange={setCategory} />
            </div>

            {/* Analyze button */}
            <div className="analyze-btn-wrap">
              <button
                type="submit"
                className="analyze-btn"
                disabled={!canSubmit}
              >
                {isLoading ? (
                  <>
                    <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
                    Analyzing…
                  </>
                ) : (
                  <>
                    🔍 Analyze Document
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Recent scans preview */}
      {recentScans && recentScans.length > 0 && (
        <div className="recent-scans">
          <div className="recent-header">
            <span className="recent-title">Recent scans</span>
          </div>
          <div className="recent-scroll">
            {recentScans.slice(0, 6).map((scan) => (
              <div
                key={scan.id}
                className="recent-card"
                onClick={() => onOpenScan(scan)}
              >
                <span className="recent-card-icon">
                  {categoryIcon(scan.category)}
                </span>
                <div className="recent-card-info">
                  <div className="recent-card-title">
                    {scan.title || scan.analysis?.title || 'Scan'}
                  </div>
                  <div className="recent-card-date">
                    {formatRelative(scan.created_at)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function categoryIcon(category) {
  const cat = (category || '').toLowerCase()
  if (cat.includes('bill')) return '💡'
  if (cat.includes('insurance')) return '🛡️'
  if (cat.includes('government') || cat.includes('mail')) return '🏛️'
  if (cat.includes('school')) return '🎒'
  if (cat.includes('medical') || cat.includes('health')) return '🏥'
  if (cat.includes('legal') || cat.includes('official')) return '⚖️'
  if (cat.includes('work')) return '💼'
  if (cat.includes('product') || cat.includes('appliance')) return '📦'
  if (cat.includes('home') || cat.includes('repair')) return '🏠'
  return '📄'
}

function formatRelative(iso) {
  if (!iso) return ''
  try {
    const diff = Date.now() - new Date(iso).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 2) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    const days = Math.floor(hrs / 24)
    if (days < 7) return `${days}d ago`
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch (_) {
    return ''
  }
}
