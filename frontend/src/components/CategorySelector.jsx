import React from 'react'

const CATEGORIES = [
  { id: 'bill',       label: 'Bill',            icon: '💡' },
  { id: 'insurance',  label: 'Insurance',       icon: '🛡️' },
  { id: 'government', label: 'Gov / Mail',      icon: '🏛️' },
  { id: 'school',     label: 'School',          icon: '🎒' },
  { id: 'medical',    label: 'Medical',         icon: '🏥' },
  { id: 'legal',      label: 'Legal / Official', icon: '⚖️' },
  { id: 'work',       label: 'Work',            icon: '💼' },
  { id: 'product',    label: 'Product',         icon: '📦' },
  { id: 'home',       label: 'Home / Repair',   icon: '🏠' },
  { id: 'other',      label: 'Other',           icon: '📄' },
]

export { CATEGORIES }

export default function CategorySelector({ selected, onChange }) {
  return (
    <div className="category-grid">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          className={`cat-btn ${selected === cat.id ? 'selected' : ''}`}
          onClick={() => onChange(cat.id)}
          type="button"
        >
          <span className="cat-icon">{cat.icon}</span>
          {cat.label}
        </button>
      ))}
    </div>
  )
}
