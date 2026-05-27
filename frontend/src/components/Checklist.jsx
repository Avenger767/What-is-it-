import React, { useState } from 'react'

function PriorityDot({ priority }) {
  return <span className={`priority-dot priority-${priority || 'medium'}`} />
}

export default function Checklist({ items, onToggle, readOnly = false }) {
  const completed = items.filter((i) => i.completed).length
  const total = items.length
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  if (!items || items.length === 0) return null

  return (
    <div>
      <div className="checklist-progress">
        <div className="progress-bar-wrap">
          <div className="progress-bar" style={{ width: `${pct}%` }} />
        </div>
        <span className="progress-label">
          {completed} / {total} done
        </span>
      </div>
      <div className="checklist">
        {items.map((item) => (
          <div
            key={item.id}
            className={`checklist-item ${item.completed ? 'checked' : ''}`}
            onClick={() => !readOnly && onToggle && onToggle(item.id, !item.completed)}
            role={readOnly ? undefined : 'checkbox'}
            aria-checked={item.completed}
            tabIndex={readOnly ? undefined : 0}
            onKeyDown={(e) => {
              if (!readOnly && (e.key === ' ' || e.key === 'Enter')) {
                e.preventDefault()
                onToggle && onToggle(item.id, !item.completed)
              }
            }}
          >
            <div className="checklist-checkbox">
              {item.completed && '✓'}
            </div>
            <span className="checklist-text">{item.text}</span>
            <PriorityDot priority={item.priority} />
          </div>
        ))}
      </div>
    </div>
  )
}
