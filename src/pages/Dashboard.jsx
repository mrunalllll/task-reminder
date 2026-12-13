/**
 * Dashboard.jsx
 * --------------
 * Main dashboard — shows real data from all modules.
 */

import { useState, useEffect } from 'react'
import { useNavigate }  from 'react-router-dom'
import { motion }       from 'framer-motion'
import {
  CheckSquare, StickyNote, ClipboardList, GraduationCap,
  Plus, Bot, Clock, Flame, Calendar, ChevronRight,
  TrendingUp, AlertCircle, Sparkles
} from 'lucide-react'
import { load, KEYS }      from '../utils/storage'
import { today, daysUntil, formatShortDate } from '../utils/helpers'
import { useAuth }         from '../context/AuthContext'
import { askAI }           from '../services/aiService'
import DashboardCard       from '../components/DashboardCard'

const Dashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()

  // Load data from all modules
  const tasks       = load(KEYS.TASKS,       [])
  const notes       = load(KEYS.NOTES,       [])
  const assignments = load(KEYS.ASSIGNMENTS, [])
  const exams       = load(KEYS.EXAMS,       [])
  const habits      = load(KEYS.HABITS,      [])
  const timetable   = load(KEYS.TIMETABLE,   [])
  const attendance  = load(KEYS.ATTENDANCE,  [])
  const expenses    = load(KEYS.EXPENSES,    [])
  const profile     = load(KEYS.PROFILE,     {})

  // Computed stats
  const todayName         = new Date().toLocaleDateString('en-IN', { weekday: 'long' })
  const todayDate         = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const pendingTasks      = tasks.filter(t => t.status !== 'Completed')
  const todayClasses      = timetable.filter(e => e.day === todayName)
  const urgentAssignments = assignments.filter(a => !a.completed && daysUntil(a.dueDate) <= 3 && daysUntil(a.dueDate) >= 0)
  const upcomingExams     = exams.filter(e => daysUntil(e.date) >= 0 && daysUntil(e.date) <= 14)
    .sort((a, b) => new Date(a.date) - new Date(b.date))

  // Attendance avg
  const avgAttendance = attendance.length > 0
    ? Math.round(attendance.reduce((s, a) => s + (a.present / (a.total || 1)) * 100, 0) / attendance.length)
    : null

  // This month expenses
  const thisMonth  = new Date().toISOString().slice(0, 7)
  const monthSpend = expenses
    .filter(e => e.date?.startsWith(thisMonth) && e.type === 'expense')
    .reduce((s, e) => s + (e.amount || 0), 0)

  // Habits completed today
  const todayHabits     = habits.filter(h => h.completedDates?.includes(today()))
  const habitScore      = habits.length > 0 ? Math.round((todayHabits.length / habits.length) * 100) : 0

  // AI Recommendation
  const [aiRec,        setAiRec]        = useState('')
  const [aiLoading,    setAiLoading]    = useState(false)
  const [aiError,      setAiError]      = useState('')
  const [time,         setTime]         = useState(new Date())

  // Digital clock
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const getAIRec = async () => {
    setAiLoading(true)
    setAiError('')
    try {
      const context = {
        pendingTasks: pendingTasks.length,
        urgentAssignments: urgentAssignments.map(a => a.title),
        upcomingExams: upcomingExams.slice(0, 3).map(e => ({ name: e.title, date: e.date })),
        todayClasses: todayClasses.map(c => c.subject),
        attendance: avgAttendance ? `${avgAttendance}%` : 'not set',
        habitScore: `${habitScore}%`,
      }
      const rec = await askAI(
        `Give me a short, encouraging daily plan for today (${todayDate}). Be specific based on my data. Use numbered list. Max 6 points.`,
        'chat', context
      )
      setAiRec(rec)
    } catch (e) {
      setAiError(e.message)
    } finally {
      setAiLoading(false)
    }
  }

  const cards = [
    { title: 'Pending Tasks',   value: pendingTasks.length,       icon: CheckSquare,  color: 'blue',   to: '/tasks'       },
    { title: 'Notes',           value: notes.length,              icon: StickyNote,   color: 'yellow', to: '/notes'       },
    { title: 'Due Assignments', value: urgentAssignments.length,  icon: ClipboardList,color: 'red',    to: '/assignments' },
    { title: 'Attendance',      value: avgAttendance ? `${avgAttendance}%` : '—', icon: GraduationCap, color: 'green', to: '/attendance' },
    { title: 'Today Classes',   value: todayClasses.length,       icon: Clock,        color: 'purple', to: '/timetable'   },
    { title: 'Habit Score',     value: `${habitScore}%`,          icon: Flame,        color: 'orange', to: '/habits'      },
  ]

  const timeStr = time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })

  return (
    <div className="p-5 sm:p-6 space-y-6 max-w-6xl mx-auto">

      {/* Welcome banner */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-5 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-blue-200 text-sm">{todayDate}</p>
            <h2 className="text-xl font-bold mt-0.5">Good {time.getHours() < 12 ? 'Morning' : time.getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]}! 👋</h2>
            {pendingTasks.length > 0 && (
              <p className="text-blue-100 text-sm mt-1">You have {pendingTasks.length} pending task{pendingTasks.length !== 1 ? 's' : ''} today.</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-3xl font-mono font-bold text-white">{timeStr}</p>
          </div>
        </div>
      </motion.div>

      {/* Stats cards */}
      <div>
        <h3 className="section-title mb-3">Your Day at a Glance</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {cards.map((c, i) => (
            <div key={c.title} onClick={() => navigate(c.to)} className="cursor-pointer">
              <DashboardCard {...c} delay={i * 0.05} />
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="section-title mb-3">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Add Task',       icon: Plus,     to: '/tasks',       state: { openForm: true } },
            { label: 'Add Note',       icon: StickyNote, to: '/notes',     state: { openForm: true } },
            { label: 'Mark Attendance',icon: GraduationCap, to: '/attendance', state: {} },
            { label: 'Ask AI',         icon: Bot,      to: '/ai',          state: {} },
            { label: 'Add Assignment', icon: ClipboardList, to: '/assignments', state: { openForm: true } },
          ].map(a => (
            <button key={a.label} onClick={() => navigate(a.to, { state: a.state })}
              className="btn-secondary text-xs px-3 py-2">
              <a.icon className="w-3.5 h-3.5" />{a.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">

        {/* Today's timetable */}
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title">Today's Classes</h3>
            <button onClick={() => navigate('/timetable')} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          {todayClasses.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">No classes today.</p>
          ) : (
            <div className="space-y-2">
              {todayClasses.sort((a, b) => a.startTime?.localeCompare(b.startTime)).map(c => (
                <div key={c.id} className="flex items-center gap-3 p-2.5 bg-blue-50 dark:bg-blue-950/40 rounded-xl">
                  <div className="w-1 h-10 bg-blue-500 rounded-full flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{c.subject}</p>
                    <p className="text-xs text-gray-500">{c.startTime} – {c.endTime} • Room {c.room || '—'}</p>
                  </div>
                  <span className={`ml-auto badge ${c.type === 'Practical' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                    {c.type || 'Theory'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending tasks */}
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title">Pending Tasks</h3>
            <button onClick={() => navigate('/tasks')} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          {pendingTasks.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">All caught up! 🎉</p>
          ) : (
            <div className="space-y-2">
              {pendingTasks.slice(0, 5).map(t => (
                <div key={t.id || t._id} className="flex items-center gap-3 p-2.5 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <CheckSquare className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <p className="text-sm text-gray-800 dark:text-gray-200 flex-1 truncate">{t.title}</p>
                  <span className={`badge ${t.priority === 'High' ? 'bg-red-100 text-red-700' : t.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                    {t.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming exams */}
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title">Upcoming Exams</h3>
            <button onClick={() => navigate('/assignments')} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          {upcomingExams.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">No exams in next 14 days.</p>
          ) : (
            <div className="space-y-2">
              {upcomingExams.slice(0, 4).map(e => {
                const days = daysUntil(e.date)
                return (
                  <div key={e.id} className="flex items-center gap-3 p-2.5 bg-red-50 dark:bg-red-950/40 rounded-xl">
                    <Calendar className="w-4 h-4 text-red-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{e.title}</p>
                      <p className="text-xs text-gray-500">{formatShortDate(e.date)}</p>
                    </div>
                    <span className={`badge ${days <= 2 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                      {days === 0 ? 'Today!' : `${days}d`}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* AI Daily Coach */}
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <h3 className="section-title">AI Daily Coach</h3>
          </div>
          {!aiRec && !aiLoading && !aiError && (
            <div className="text-center py-4">
              <p className="text-sm text-gray-500 mb-3">Get a personalized plan for today based on your tasks, exams and schedule.</p>
              <button onClick={getAIRec} className="btn-primary text-xs px-4 py-2">
                <Sparkles className="w-3.5 h-3.5" /> Generate My Plan
              </button>
            </div>
          )}
          {aiLoading && (
            <div className="flex items-center gap-2 py-4 text-sm text-gray-500">
              <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              Generating your personalized plan...
            </div>
          )}
          {aiError && (
            <div className="text-sm text-red-500 py-2">
              <AlertCircle className="w-4 h-4 inline mr-1" />{aiError}
              <button onClick={getAIRec} className="ml-2 underline">Retry</button>
            </div>
          )}
          {aiRec && (
            <div>
              <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                {aiRec}
              </div>
              <button onClick={getAIRec} className="mt-3 text-xs text-blue-600 hover:underline">
                Regenerate
              </button>
            </div>
          )}
        </div>
      </div>

      {/* This month expenses summary */}
      {monthSpend > 0 && (
        <div className="card p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-green-50 dark:bg-green-950 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">This month's spending</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">₹{monthSpend.toLocaleString('en-IN')}</p>
          </div>
          <button onClick={() => navigate('/expenses')} className="ml-auto btn-secondary text-xs px-3 py-2">
            View Details
          </button>
        </div>
      )}
    </div>
  )
}

export default Dashboard
