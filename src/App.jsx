/**
 * App.jsx — Root component with all routes for CampusTask AI platform.
 */

import { useState, Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth }  from './context/AuthContext'
import { ThemeProvider }          from './context/ThemeContext'

import Sidebar     from './components/Sidebar'
import Navbar      from './components/Navbar'
import Loading     from './components/Loading'

// Pages — lazy loaded for performance
import Login       from './pages/Login'
import Register    from './pages/Register'
import Dashboard   from './pages/Dashboard'
import Tasks       from './pages/Tasks'
import AIAssistant from './pages/ai/AIAssistant'
import Notes       from './pages/notes/Notes'
import Timetable   from './pages/timetable/Timetable'
import Attendance  from './pages/attendance/Attendance'
import Assignments from './pages/assignments/Assignments'
import Expenses    from './pages/expenses/Expenses'
import Habits      from './pages/habits/Habits'
import Profile     from './pages/profile/Profile'
import ComingSoon  from './pages/ComingSoon'

// Layout for authenticated pages
const AppLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Navbar onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          <Suspense fallback={<Loading />}>
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  )
}

// Protected route
const Protected = ({ children }) => {
  const { isLoggedIn, loading } = useAuth()
  if (loading) return <Loading message="Loading..." />
  if (!isLoggedIn) return <Navigate to="/login" replace />
  return <AppLayout>{children}</AppLayout>
}

// Public route (redirect to dashboard if logged in)
const Public = ({ children }) => {
  const { isLoggedIn, loading } = useAuth()
  if (loading) return <Loading />
  if (isLoggedIn) return <Navigate to="/dashboard" replace />
  return children
}

const AppRoutes = () => (
  <Routes>
    <Route path="/"           element={<Navigate to="/dashboard" replace />} />
    <Route path="/login"      element={<Public><Login /></Public>} />
    <Route path="/register"   element={<Public><Register /></Public>} />

    <Route path="/dashboard"  element={<Protected><Dashboard /></Protected>} />
    <Route path="/ai"         element={<Protected><AIAssistant /></Protected>} />
    <Route path="/tasks"      element={<Protected><Tasks /></Protected>} />
    <Route path="/notes"      element={<Protected><Notes /></Protected>} />
    <Route path="/timetable"  element={<Protected><Timetable /></Protected>} />
    <Route path="/attendance" element={<Protected><Attendance /></Protected>} />
    <Route path="/assignments"element={<Protected><Assignments /></Protected>} />
    <Route path="/expenses"   element={<Protected><Expenses /></Protected>} />
    <Route path="/habits"     element={<Protected><Habits /></Protected>} />
    <Route path="/profile"    element={<Protected><Profile /></Protected>} />

    {/* Modules coming soon */}
    <Route path="/calendar"   element={<Protected><ComingSoon title="Calendar & Reminders" /></Protected>} />
    <Route path="/projects"   element={<Protected><ComingSoon title="Group Project Manager" /></Protected>} />
    <Route path="/career"     element={<Protected><ComingSoon title="Career & Skills" /></Protected>} />
    <Route path="/resources"  element={<Protected><ComingSoon title="Resource Library" /></Protected>} />

    <Route path="*"           element={<Navigate to="/dashboard" replace />} />
  </Routes>
)

const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  </ThemeProvider>
)

export default App
