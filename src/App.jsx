/**
 * App.jsx
 * --------
 * Root component. Sets up:
 * - React Router (page navigation)
 * - AuthContext (global login state)
 * - Protected routes (redirect to login if not logged in)
 * - Layout with Sidebar + Navbar for logged-in pages
 */

import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

import Sidebar   from './components/Sidebar'
import Navbar    from './components/Navbar'
import Login     from './pages/Login'
import Register  from './pages/Register'
import Dashboard from './pages/Dashboard'
import Tasks     from './pages/Tasks'
import Loading   from './components/Loading'

// ─────────────────────────────────────────────────────────────
// Layout wrapper for pages that require login
// Shows Sidebar + Navbar + page content
// ─────────────────────────────────────────────────────────────
const AppLayout = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar onMenuClick={() => setMobileMenuOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// ProtectedRoute — if not logged in, redirect to /login
// ─────────────────────────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuth()

  // Still checking localStorage — show spinner
  if (loading) return <Loading message="Checking session..." />

  // Not logged in — send to login page
  if (!isLoggedIn) return <Navigate to="/login" replace />

  return <AppLayout>{children}</AppLayout>
}

// ─────────────────────────────────────────────────────────────
// PublicRoute — if already logged in, go straight to dashboard
// ─────────────────────────────────────────────────────────────
const PublicRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuth()
  if (loading)    return <Loading />
  if (isLoggedIn) return <Navigate to="/dashboard" replace />
  return children
}

// ─────────────────────────────────────────────────────────────
// Router — all pages defined here
// ─────────────────────────────────────────────────────────────
const AppRoutes = () => (
  <Routes>
    {/* Default: redirect / → /dashboard */}
    <Route path="/" element={<Navigate to="/dashboard" replace />} />

    {/* Public pages */}
    <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
    <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

    {/* Protected pages */}
    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
    <Route path="/tasks"     element={<ProtectedRoute><Tasks /></ProtectedRoute>} />

    {/* Catch-all */}
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
)

// ─────────────────────────────────────────────────────────────
// App — wraps everything in AuthProvider and BrowserRouter
// ─────────────────────────────────────────────────────────────
const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AuthProvider>
)

export default App
