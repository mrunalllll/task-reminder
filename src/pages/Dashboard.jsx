/**
 * Dashboard.jsx
 * --------------
 * Main dashboard page showing:
 * - Summary cards (total, completed, pending, etc.)
 * - Quick Actions
 * - 5 most recent tasks
 */

import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CheckSquare, CheckCircle2, Clock, AlertCircle,
  Flame, CalendarClock, TrendingDown, Plus, List
} from 'lucide-react'
import { getTaskSummary, getTasks } from '../services/taskService'
import DashboardCard from '../components/DashboardCard'
import Loading        from '../components/Loading'
import ErrorMessage   from '../components/ErrorMessage'

// Badge colors (reused from TaskTable)
const PRIORITY_STYLES = { High: 'bg-red-100 text-red-700', Medium: 'bg-yellow-100 text-yellow-700', Low: 'bg-green-100 text-green-700' }
const STATUS_STYLES   = { Pending: 'bg-gray-100 text-gray-700', 'In Progress': 'bg-blue-100 text-blue-700', Completed: 'bg-green-100 text-green-700' }

const Dashboard = () => {
  const [summary,    setSummary]    = useState(null)
  const [recentTasks, setRecent]   = useState([])
  const [loading,    setLoading]   = useState(true)
  const [error,      setError]     = useState(null)
  const navigate = useNavigate()

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // Fetch summary stats AND the 5 most recent tasks at the same time
      const [summaryData, tasksData] = await Promise.all([
        getTaskSummary(),
        getTasks({ limit: 5, sortBy: 'createdAt', order: 'desc' }),
      ])
      setSummary(summaryData)
      setRecent(tasksData.tasks)
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to load dashboard'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  if (loading) return <Loading message="Loading dashboard..." />
  if (error)   return <ErrorMessage message={error} onRetry={loadData} />

  // Cards config — maps backend fields to card props
  const cards = [
    { title: 'Total Tasks',         value: summary?.total,            icon: CheckSquare,  color: 'blue',   delay: 0    },
    { title: 'Completed',           value: summary?.completed,        icon: CheckCircle2, color: 'green',  delay: 0.05 },
    { title: 'Pending',             value: summary?.pending,          icon: Clock,        color: 'yellow', delay: 0.1  },
    { title: 'In Progress',         value: summary?.inProgress,       icon: AlertCircle,  color: 'purple', delay: 0.15 },
    { title: 'High Priority',       value: summary?.highPriority,     icon: Flame,        color: 'red',    delay: 0.2  },
    { title: 'Upcoming (7 days)',   value: summary?.upcomingDeadlines,icon: CalendarClock,color: 'orange', delay: 0.25 },
    { title: 'Overdue',             value: summary?.overdue,          icon: TrendingDown, color: 'red',    delay: 0.3  },
  ]

  return (
    <div className="p-5 sm:p-7 space-y-8">

      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-blue-200"
      >
        <h2 className="text-xl font-bold mb-1">Your Task Overview</h2>
        <p className="text-blue-100 text-sm">Track your assignments and deadlines in one place.</p>
      </motion.div>

      {/* Stats cards */}
      <div>
        <h3 className="text-base font-semibold text-gray-700 mb-4">Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {cards.map((c) => (
            <DashboardCard key={c.title} {...c} />
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="text-base font-semibold text-gray-700 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/tasks', { state: { openForm: true } })}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add New Task
          </button>
          <button
            onClick={() => navigate('/tasks')}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
          >
            <List className="w-4 h-4" /> View All Tasks
          </button>
        </div>
      </div>

      {/* Recent tasks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-700">Recent Tasks</h3>
          <button
            onClick={() => navigate('/tasks')}
            className="text-sm text-blue-600 hover:underline font-medium"
          >
            View all
          </button>
        </div>

        {recentTasks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <CheckSquare className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No tasks yet. Add your first task!</p>
            <button
              onClick={() => navigate('/tasks', { state: { openForm: true } })}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Task
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm divide-y divide-gray-100">
            {recentTasks.map((task, i) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1 min-w-0 mr-4">
                  <p className="text-sm font-medium text-gray-900 truncate">{task.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{task.subject}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${PRIORITY_STYLES[task.priority]}`}>
                    {task.priority}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[task.status]}`}>
                    {task.status}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
