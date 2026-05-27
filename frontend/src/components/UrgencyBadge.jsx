import React from 'react'

const LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  unknown: 'Unknown',
}

export default function UrgencyBadge({ level }) {
  const normalized = (level || 'unknown').toLowerCase()
  return (
    <span className={`urgency-badge urgency-${normalized}`}>
      <span className="urgency-dot" />
      {LABELS[normalized] || 'Unknown'}
    </span>
  )
}
