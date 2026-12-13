/**
 * ThemeContext.jsx
 * -----------------
 * Manages light/dark theme across the app.
 */

import { createContext, useContext, useState, useEffect } from 'react'
import { load, save, KEYS } from '../utils/storage'

const ThemeContext = createContext(null)
export const useTheme = () => useContext(ThemeContext)

export const ThemeProvider = ({ children }) => {
  const [dark, setDark] = useState(() => load(KEYS.THEME, false))

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    save(KEYS.THEME, dark)
  }, [dark])

  const toggle = () => setDark(d => !d)

  return (
    <ThemeContext.Provider value={{ dark, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}
