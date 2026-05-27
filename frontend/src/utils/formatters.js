export function formatDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch (_) {
    return iso
  }
}

export function formatDateTime(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch (_) {
    return iso
  }
}

export function confidenceLabel(score) {
  if (score >= 0.85) return 'High confidence'
  if (score >= 0.65) return 'Medium confidence'
  if (score >= 0.4) return 'Low confidence'
  return 'Very low confidence'
}

export function confidencePercent(score) {
  return `${Math.round(score * 100)}%`
}

export function urgencyLabel(level) {
  const map = {
    low: 'Low priority',
    medium: 'Medium priority',
    high: 'High priority',
    unknown: 'Priority unknown',
  }
  return map[level] || 'Priority unknown'
}

export function categoryIcon(category) {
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

export function truncate(str, len = 120) {
  if (!str) return ''
  return str.length > len ? str.slice(0, len).trimEnd() + '…' : str
}
