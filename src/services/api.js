/**
 * api.js
 * ---------
 * This file sets up Axios — the tool we use to call our backend API.
 * Every API call in the app goes through this configured instance.
 *
 * Base URL is read from the .env file: VITE_API_BASE_URL
 */

import axios from 'axios'

// Create an Axios instance with the backend URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds — if backend doesn't respond, stop waiting
})

// ─────────────────────────────────────────────
// REQUEST INTERCEPTOR
// Runs before every API call.
// Automatically attaches the JWT token from localStorage.
// ─────────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('campustask_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ─────────────────────────────────────────────
// RESPONSE INTERCEPTOR
// Runs after every API response.
// If we get a 401 (Unauthorized), log the user out automatically.
// ─────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear storage and reload
      localStorage.removeItem('campustask_token')
      localStorage.removeItem('campustask_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
