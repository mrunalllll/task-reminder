/**
 * helpers.js
 * -----------
 * Reusable utility functions used across all modules.
 */

// Generate a unique ID (simple UUID-like string)
export const genId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2)

// Format a date string as "Mon, 13 Dec 2026"
export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
  })
}

// Format date as "13 Dec"
export const formatShortDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short',
  })
}

// Get today's date as YYYY-MM-DD
export const today = () => new Date().toISOString().split('T')[0]

// Get day name e.g. "Monday"
export const getDayName = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-IN', { weekday: 'long' })
}

// Days until a future date (negative = overdue)
export const daysUntil = (dateStr) => {
  if (!dateStr) return null
  const diff = new Date(dateStr) - new Date()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// Clamp a number between min and max
export const clamp = (val, min, max) => Math.min(Math.max(val, min), max)

// Truncate text to n chars
export const truncate = (text, n = 80) =>
  text && text.length > n ? text.slice(0, n) + '…' : text

// Get current time as "HH:MM"
export const currentTime = () =>
  new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })

// Download data as a JSON file
export const downloadJSON = (data, filename) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
