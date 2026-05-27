const BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options)
  if (!res.ok) {
    let msg = `Request failed: ${res.status}`
    try {
      const err = await res.json()
      msg = err.detail || msg
    } catch (_) {}
    throw new Error(msg)
  }
  return res.json()
}

export const api = {
  health() {
    return request('/health')
  },

  analyze(file, category, userQuestion) {
    const form = new FormData()
    form.append('file', file)
    form.append('category', category)
    form.append('user_question', userQuestion || '')
    return request('/analyze', { method: 'POST', body: form })
  },

  getScans(category, search) {
    const params = new URLSearchParams()
    if (category && category !== 'all') params.set('category', category)
    if (search) params.set('search', search)
    const qs = params.toString()
    return request(`/scans${qs ? `?${qs}` : ''}`)
  },

  saveScan(analysis, meta = {}) {
    return request('/scans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        analysis,
        category: analysis.category || meta.category || '',
        user_question: meta.userQuestion || '',
        file_name: meta.fileName || '',
        title: analysis.title || '',
        summary: analysis.summary || '',
        urgency: analysis.urgency || 'unknown',
      }),
    })
  },

  getScan(id) {
    return request(`/scans/${id}`)
  },

  deleteScan(id) {
    return request(`/scans/${id}`, { method: 'DELETE' })
  },

  updateChecklist(scanId, itemId, completed) {
    return request(`/scans/${scanId}/checklist`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ item_id: itemId, completed }),
    })
  },
}
