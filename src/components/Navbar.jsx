/**
 * Navbar.jsx — Top bar with page title, theme toggle and menu button.
 */

import { useLocation } from 'react-router-dom'
import { Menu, Sun, Moon } from 'lucide-react'
import { useAuth }  from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const TITLES = {
  '/dashboard':   'Dashboard',
  '/ai':          'AI Assistant',
  '/tasks':       'My Tasks',
  '/notes':       'My Notes',
  '/timetable':   'Timetable',
  '/attendance':  'Attendance',
  '/assignments': 'Assignments',
  '/calendar':    'Calendar',
  '/expenses':    'Expense Tracker',
  '/habits':      'Habits & Focus',
  '/projects':    'Projects',
  '/career':      'Career',
  '/resources':   'Resources',
  '/profile':     'Profile & Settings',
}

const Navbar = ({ onMenuClick }) => {
  const { user }   = useAuth()
  const { dark, toggle } = useTheme()
  const location   = useLocation()
  const title      = TITLES[location.pathname] || 'CampusTask'

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center gap-3">
      <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors">
        <Menu className="w-5 h-5" />
      </button>

      <h1 className="text-base font-bold text-gray-900 dark:text-white flex-1">{title}</h1>

      {/* Theme toggle */}
      <button onClick={toggle} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors">
        {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      {/* Avatar */}
      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
        {user?.name?.charAt(0).toUpperCase()}
      </div>
    </header>
  )
}

export default Navbar
