// ─── Date Utilities ────────────────────────────────────────────────────────

// Format a date string (YYYY-MM-DD) to readable format like "15 Jan 2025"
export function formatDate(dateString) {
  if (!dateString) return '—'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// Format currency in Indian Rupees
export function formatCurrency(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN')
}

// Get today's date as YYYY-MM-DD (useful for date input defaults)
export function todayString() {
  return new Date().toISOString().split('T')[0]
}
