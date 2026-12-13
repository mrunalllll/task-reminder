/**
 * AuthContext.jsx
 * -----------------
 * This provides login state to the whole app.
 * Any component can call useAuth() to know:
 *   - who is logged in (user)
 *   - whether we're checking auth (loading)
 *   - login / logout functions
 */

import { createContext, useContext, useState, useEffect } from 'react'
import { loginUser, registerUser } from '../services/authService'

// Create the context
const AuthContext = createContext(null)

// Hook — call this in any component to access auth state
export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null)
  const [token, setToken]     = useState(null)
  const [loading, setLoading] = useState(true) // true while we check localStorage

  // On app start, restore user from localStorage if they were previously logged in
  useEffect(() => {
    const savedToken = localStorage.getItem('campustask_token')
    const savedUser  = localStorage.getItem('campustask_user')

    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  // Save token + user to localStorage and state
  const saveAuth = (userData, tokenValue) => {
    localStorage.setItem('campustask_token', tokenValue)
    localStorage.setItem('campustask_user', JSON.stringify(userData))
    setToken(tokenValue)
    setUser(userData)
  }

  // Login function — calls the API, then saves the result
  const login = async (email, password) => {
    const data = await loginUser(email, password) // throws on error
    saveAuth(data.user, data.token)
    return data
  }

  // Register function — calls the API, then auto-logs in
  const register = async (name, email, password) => {
    const data = await registerUser(name, email, password) // throws on error
    saveAuth(data.user, data.token)
    return data
  }

  // Logout — clear everything
  const logout = () => {
    localStorage.removeItem('campustask_token')
    localStorage.removeItem('campustask_user')
    setToken(null)
    setUser(null)
  }

  const value = { user, token, loading, login, register, logout, isLoggedIn: !!token }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
