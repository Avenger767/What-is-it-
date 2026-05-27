import React, { useState } from 'react'
import UrgencyBadge from './UrgencyBadge.jsx'
import Checklist from './Checklist.jsx'
import { confidencePercent, confidenceLabel } from '../utils/formatters.js'

function Section({ title, icon, children }) {
  if (!children) return null
  return (
    <div className="decision-section">
      <div className="decision-section-title">
        {icon && <span>{icon}</span>}
        {title}
      </div>
      {children}
    </div>
  )
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <button className="btn btn-secondary btn-sm copy-btn" onClick={handleCopy}>
      {copied ? '✓ Copied' : '📋 Copy'}
    </button>
  )
}

export default function DecisionCard({ analysis, onToggleChecklist, savedScanId, onSave, isSaved }) {
  if (!analysis) return null

  const {
    title,
    document_type,
    summary,
    urgency,
    confidence,
    needs_human_review,
    human_review_reason,
    key_dates = [],
    key_amounts = [],
    important_details = [],
    possible_risks = [],
    recommended_next_step,
    checklist = [],
    draft_message,
    verification_reminders = [],
    sensitive_information_detected = [],
    safety_disclaimer,
  } = analysis

  const hasDates = key_dates.length > 0
  const hasAmounts = key_amounts.length > 0
  const hasDetails = important_details.length > 0
  const hasRisks = possible_risks.length > 0
  const hasChecklist = checklist.length > 0
  const hasDraft = draft_message && (draft_message.message || draft_message.purpose)
  const hasReminders = verification_reminders.length > 0
  const hasSensitive = sensitive_information_detected.length > 0 && !sensitive_information_detected.includes('none')

  return (
    <div className="card decision-card">
      {/* Header */}
      <div className="decision-header">
        <div className="decision-meta">
          <UrgencyBadge level={urgency} />
          {document_type && <span className="doc-type-tag">{document_type}</span>}
          <span className="confidence-tag">
            {confidencePercent(confidence)} confidence
          </span>
          {needs_human_review && (
            <span className="urgency-badge urgency-medium" style={{ fontSize: '11px' }}>
              <span className="urgency-dot" />
              Human review suggested
            </span>
          )}
        </div>
        <h2 className="decision-title">{title}</h2>
        <p className="decision-summary">{summary}</p>
        {needs_human_review && human_review_reason && (
          <div className="review-notice">
            <span className="review-icon">⚠️</span>
            <div>
              <strong>Professional review recommended:</strong> {human_review_reason}
            </div>
          </div>
        )}
      </div>

      <div className="decision-body">
        {/* Recommended next step */}
        {recommended_next_step && (
          <Section title="What to do first" icon="→">
            <div className="next-step-box">
              <span className="next-step-icon">→</span>
              <span>{recommended_next_step}</span>
            </div>
          </Section>
        )}

        {/* Checklist */}
        {hasChecklist && (
          <Section title="Your action checklist" icon="✅">
            <Checklist
              items={checklist}
              onToggle={onToggleChecklist}
              readOnly={!onToggleChecklist}
            />
          </Section>
        )}

        {/* Key dates */}
        {hasDates && (
          <Section title="Key dates" icon="📅">
            <div className="kv-grid">
              {key_dates.map((d, i) => (
                <div key={i} className="kv-item">
                  <div className="kv-label">{d.label}</div>
                  <div className="kv-value">{d.date}</div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Key amounts */}
        {hasAmounts && (
          <Section title="Key amounts" icon="💰">
            <div className="kv-grid">
              {key_amounts.map((a, i) => (
                <div key={i} className="kv-item">
                  <div className="kv-label">{a.label}</div>
                  <div className="kv-value">{a.amount}</div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Important details */}
        {hasDetails && (
          <Section title="Important details" icon="ℹ️">
            <div className="detail-list">
              {important_details.map((d, i) => (
                <div key={i} className="detail-item">
                  <span className="detail-dot">•</span>
                  {d}
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Possible risks */}
        {hasRisks && (
          <Section title="Possible risks" icon="⚠️">
            <div className="detail-list">
              {possible_risks.map((r, i) => (
                <div key={i} className="detail-item">
                  <span className="detail-dot risk-dot">⚠</span>
                  {r}
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Draft message */}
        {hasDraft && (
          <Section title="Draft message or reply" icon="✉️">
            <div className="draft-box">
              {draft_message.purpose && (
                <div className="draft-purpose">{draft_message.purpose}</div>
              )}
              <div className="draft-message">{draft_message.message}</div>
            </div>
            <div style={{ marginTop: 10 }}>
              <CopyButton text={draft_message.message} />
            </div>
          </Section>
        )}

        {/* Sensitive information */}
        {hasSensitive && (
          <Section title="Sensitive information detected" icon="🔒">
            <div className="sensitive-tags">
              {sensitive_information_detected.map((s, i) => (
                <span key={i} className="sensitive-tag redacted">{s}</span>
              ))}
            </div>
          </Section>
        )}

        {/* Verification reminders */}
        {hasReminders && (
          <Section title="Always verify" icon="🔍">
            <div className="reminder-list">
              {verification_reminders.map((r, i) => (
                <div key={i} className="reminder-item">
                  <span className="reminder-icon">⚠️</span>
                  {r}
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Safety disclaimer */}
        {safety_disclaimer && (
          <Section title="Disclaimer" icon="">
            <div className="disclaimer-box">{safety_disclaimer}</div>
          </Section>
        )}
      </div>
    </div>
  )
}
