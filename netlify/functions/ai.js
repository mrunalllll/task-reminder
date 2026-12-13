/**
 * netlify/functions/ai.js
 * ------------------------
 * Secure Netlify Function that calls Google Gemini API.
 * The API key NEVER reaches the browser — it stays on the server.
 *
 * Frontend calls: POST /.netlify/functions/ai
 * Body: { prompt: "...", mode: "chat" | "study" | "tasks" | ... }
 */

const { GoogleGenerativeAI } = require('@google/generative-ai')

// Rate limiting: simple in-memory store (resets on function cold start)
const requestCounts = new Map()
const RATE_LIMIT    = 30   // max requests per window
const RATE_WINDOW   = 60000 // 1 minute in ms

const isRateLimited = (ip) => {
  const now  = Date.now()
  const data = requestCounts.get(ip) || { count: 0, start: now }

  if (now - data.start > RATE_WINDOW) {
    requestCounts.set(ip, { count: 1, start: now })
    return false
  }

  if (data.count >= RATE_LIMIT) return true

  requestCounts.set(ip, { ...data, count: data.count + 1 })
  return false
}

exports.handler = async (event) => {
  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }
  }

  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin':  '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  }

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' }
  }

  // Rate limit by IP
  const ip = event.headers['x-forwarded-for'] || 'unknown'
  if (isRateLimited(ip)) {
    return {
      statusCode: 429,
      headers,
      body: JSON.stringify({ error: 'Too many requests. Please wait a moment.' }),
    }
  }

  // Validate API key exists
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'AI service is not configured. Please add GEMINI_API_KEY to Netlify environment variables.' }),
    }
  }

  // Parse request body
  let body
  try {
    body = JSON.parse(event.body || '{}')
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid JSON body' }) }
  }

  const { prompt, mode, context } = body

  // Validate prompt
  if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Prompt is required' }) }
  }

  if (prompt.length > 8000) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Prompt too long (max 8000 characters)' }) }
  }

  // Build system instructions based on mode
  const systemPrompts = {
    chat:    'You are CampusTask AI, a helpful assistant for college students. Be friendly, clear and concise.',
    study:   'You are a Study Assistant for college students. Explain concepts clearly, step by step, with examples. Use simple English.',
    exam:    'You are an Exam Preparation Coach. Generate exam-ready answers, important questions, MCQs and revision notes.',
    viva:    'You are a Viva Preparation Coach. Generate likely viva questions and clear answers for college exams.',
    coding:  'You are a Coding Assistant for students. Explain code clearly, debug errors and suggest improvements with examples.',
    tasks:   'You are a Task Planning Assistant. Help students prioritize tasks, break down large tasks and create realistic schedules.',
    career:  'You are a Career Guidance Counselor for engineering students. Suggest skills, projects, learning paths and interview tips.',
    planner: 'You are a Study Planner. Create organized daily and weekly study schedules based on subjects, topics and exam dates.',
    notes:   'You are a Notes Assistant. Summarize notes, generate revision questions and create concise study points.',
    default: 'You are CampusTask AI, a helpful assistant for college students.',
  }

  const systemPrompt = systemPrompts[mode] || systemPrompts.default

  // Add student context if provided
  const contextText = context
    ? `\n\nStudent context:\n${JSON.stringify(context, null, 2)}\n\n`
    : ''

  const fullPrompt = `${systemPrompt}${contextText}\n\nStudent: ${prompt.trim()}`

  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    // Using gemini-1.5-flash — fast and free tier supported
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const result   = await model.generateContent(fullPrompt)
    const response = await result.response
    const text     = response.text()

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ response: text }),
    }
  } catch (err) {
    // Don't expose internal error details
    console.error('Gemini error:', err.message)

    let userMessage = 'AI request failed. Please try again.'
    if (err.message?.includes('API_KEY')) {
      userMessage = 'Invalid API key. Please check your Netlify environment variables.'
    } else if (err.message?.includes('quota')) {
      userMessage = 'AI quota exceeded. Please try again later.'
    } else if (err.message?.includes('SAFETY')) {
      userMessage = 'Request blocked by safety filter. Please rephrase your message.'
    }

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: userMessage }),
    }
  }
}
