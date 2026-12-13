/**
 * Navbar.jsx
 * -----------
 * Top bar with page title, hamburger menu (mobile), and user info.
 */

import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/tasks':     'My Tasks',
}

const Navbar = ({ onMenuClick }) => {
  const { user } = useAuth()
  const location = useLocation()
  const title    = PAGE_TITLES[location.pathname] || 'CampusTask'

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center gap-4">
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Page title */}
      <h1 className="text-lg font-bold text-gray-900 flex-1">{title}</h1>

      {/* User avatar */}
      <div className="flex items-center gap-2">
        <span className="hidden sm:block text-sm text-gray-500">Hi, {user?.name?.split(' ')[0]}</span>
        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  )
}

export default Navbar
