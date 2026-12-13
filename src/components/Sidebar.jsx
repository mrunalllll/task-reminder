/**
 * Sidebar.jsx
 * ------------
 * Main navigation sidebar with all 14 module links.
 * Collapsible on desktop, drawer on mobile.
 */

import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Bot, CheckSquare, StickyNote,
  Calendar, ClipboardList, BookOpen, Wallet,
  Flame, FolderKanban, Briefcase, Library,
  User, LogOut, X, ChevronLeft, ChevronRight,
  GraduationCap, Clock
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV = [
  { section: 'Main' },
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard'   },
  { to: '/ai',          icon: Bot,             label: 'AI Assistant' },

  { section: 'Academics' },
  { to: '/tasks',       icon: CheckSquare,  label: 'Tasks'       },
  { to: '/notes',       icon: StickyNote,   label: 'Notes'       },
  { to: '/timetable',   icon: Clock,        label: 'Timetable'   },
  { to: '/attendance',  icon: GraduationCap,label: 'Attendance'  },
  { to: '/assignments', icon: ClipboardList, label: 'Assignments' },
  { to: '/calendar',    icon: Calendar,     label: 'Calendar'    },

  { section: 'Life' },
  { to: '/expenses',    icon: Wallet,       label: 'Expenses'    },
  { to: '/habits',      icon: Flame,        label: 'Habits'      },
  { to: '/projects',    icon: FolderKanban, label: 'Projects'    },
  { to: '/career',      icon: Briefcase,    label: 'Career'      },
  { to: '/resources',   icon: Library,      label: 'Resources'   },

  { section: 'Account' },
  { to: '/profile',     icon: User,         label: 'Profile'     },
]

const Sidebar = ({ mobileOpen, onClose }) => {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  const Content = () => (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-4 border-b border-gray-200 dark:border-gray-800 flex-shrink-0 ${collapsed ? 'justify-center' : ''}`}>
        {!collapsed && (
          <>
            <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm text-gray-900 dark:text-white">CampusTask</p>
              <p className="text-xs text-gray-400">AI Platform</p>
            </div>
            <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </>
        )}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="hidden lg:flex p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {NAV.map((item, i) => {
          if (item.section) {
            if (collapsed) return null
            return (
              <p key={i} className="px-3 pt-4 pb-1 text-xs font-semibold text-gray-400 dark:text-gray-600 uppercase tracking-wider">
                {item.section}
              </p>
            )
          }
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              title={collapsed ? item.label : ''}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${collapsed ? 'justify-center' : ''}
                ${isActive
                  ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && item.label}
            </NavLink>
          )
        })}
      </nav>

      {/* User + Logout */}
      <div className={`border-t border-gray-200 dark:border-gray-800 p-3 flex-shrink-0 ${collapsed ? 'flex flex-col items-center gap-2' : ''}`}>
        {!collapsed && (
          <div className="flex items-center gap-2 px-2 py-2 mb-1 rounded-xl">
            <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          title="Logout"
          className={`flex items-center gap-2 px-3 py-2 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-xl transition-colors font-medium w-full ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && 'Logout'}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop */}
      <aside className={`hidden lg:flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-screen sticky top-0 flex-shrink-0 transition-all duration-300 ${collapsed ? 'w-16' : 'w-56'}`}>
        <Content />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />
            <motion.aside
              initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 h-full w-56 bg-white dark:bg-gray-900 z-40 lg:hidden shadow-2xl"
            >
              <Content />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default Sidebar
