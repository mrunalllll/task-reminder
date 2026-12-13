/**
 * storage.js
 * -----------
 * Central localStorage helper.
 * All modules use these functions so data is consistent.
 */

// Storage keys — one per module
export const KEYS = {
  PROFILE:     'ct_profile',
  TASKS:       'ct_tasks',
  NOTES:       'ct_notes',
  TIMETABLE:   'ct_timetable',
  ATTENDANCE:  'ct_attendance',
  ASSIGNMENTS: 'ct_assignments',
  EXAMS:       'ct_exams',
  EXPENSES:    'ct_expenses',
  HABITS:      'ct_habits',
  FOCUS_LOGS:  'ct_focus_logs',
  RESOURCES:   'ct_resources',
  AI_HISTORY:  'ct_ai_history',
  THEME:       'ct_theme',
}

// Read from localStorage safely
export const load = (key, fallback = null) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

// Write to localStorage
export const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.warn('localStorage write failed:', e)
  }
}

// Remove a key
export const remove = (key) => {
  localStorage.removeItem(key)
}

// Export all data as a JSON blob (for backup)
export const exportAll = () => {
  const data = {}
  Object.entries(KEYS).forEach(([name, key]) => {
    const val = localStorage.getItem(key)
    if (val) data[key] = JSON.parse(val)
  })
  return data
}

// Clear all app data (with confirmation from caller)
export const clearAll = () => {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k))
}
