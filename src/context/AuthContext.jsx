/**
 * AuthContext.jsx
 * -----------------
 * Authentication using localStorage only.
 * No backend server required — works on Netlify without any API.
 *
 * Users register → credentials stored locally → login checks them.
 * This is single-device auth (not multi-device sync).
 */

import { createContext, useContext, useState, useEffect } from 'react'
import { load, save, KEYS } from '../utils/storage'
import { genId } from '../utils/helpers'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  // On app start, check if a session exists
  useEffect(() => {
    const session = load('ct_session')
    if (session?.user) setUser(session.user)
    setLoading(false)
  }, [])

  // Register — saves user to localStorage
  const register = (name, email, password) => {
    // Check if email already registered
    const users = load('ct_users', [])
    const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase())
    if (exists) throw new Error('An account with this email already exists.')

    const newUser = {
      id:        genId(),
      name:      name.trim(),
      email:     email.toLowerCase(),
      password,  // Note: for a real app use hashing; localStorage is local only
      createdAt: new Date().toISOString(),
    }

    save('ct_users', [...users, newUser])

    // Auto login after register
    const sessionUser = { id: newUser.id, name: newUser.name, email: newUser.email }
    save('ct_session', { user: sessionUser })
    setUser(sessionUser)

    // Initialize default profile
    const existing = load(KEYS.PROFILE)
    if (!existing) {
      save(KEYS.PROFILE, {
        name:        newUser.name,
        email:       newUser.email,
        college:     '',
        department:  '',
        year:        '',
        semester:    '',
        studyGoal:   2,
      })
    }

    return sessionUser
  }

  // Login — checks stored credentials
  const login = (email, password) => {
    const users = load('ct_users', [])
    const user  = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    )
    if (!user) throw new Error('Invalid email or password.')

    const sessionUser = { id: user.id, name: user.name, email: user.email }
    save('ct_session', { user: sessionUser })
    setUser(sessionUser)
    return sessionUser
  }

  // Logout
  const logout = () => {
    localStorage.removeItem('ct_session')
    setUser(null)
  }

  const value = { user, loading, login, register, logout, isLoggedIn: !!user }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
