/**
 * authService.js
 * ----------------
 * All API calls related to authentication:
 * register, login, get current user (me).
 */

import api from './api'

// Register a new account
// Sends: { name, email, password }
// Returns: { user, token }
export const registerUser = async (name, email, password) => {
  const response = await api.post('/api/auth/register', { name, email, password })
  return response.data.data // { user, token }
}

// Log in with email + password
// Returns: { user, token }
export const loginUser = async (email, password) => {
  const response = await api.post('/api/auth/login', { email, password })
  return response.data.data // { user, token }
}

// Fetch the currently logged-in user's profile (requires JWT)
export const getMe = async () => {
  const response = await api.get('/api/auth/me')
  return response.data.data.user
}
