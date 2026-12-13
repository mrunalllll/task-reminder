/**
 * aiService.js
 * -------------
 * Calls the Netlify Function backend for Gemini AI.
 * Never puts the API key in frontend code.
 */

const AI_ENDPOINT = '/.netlify/functions/ai'

/**
 * Ask the AI a question.
 * @param {string} prompt   - The user's message
 * @param {string} mode     - 'chat' | 'study' | 'exam' | 'viva' | 'coding' | 'tasks' | 'career' | 'planner' | 'notes'
 * @param {object} context  - Optional student context data
 * @returns {string} AI response text
 */
export const askAI = async (prompt, mode = 'chat', context = null) => {
  const response = await fetch(AI_ENDPOINT, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ prompt, mode, context }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'AI request failed')
  }

  return data.response
}
