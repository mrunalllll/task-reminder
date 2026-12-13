/**
 * Habits.jsx — Daily habit tracker + Pomodoro focus timer.
 */

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, X, Save, Flame, Play, Pause, RotateCcw, Check } from 'lucide-react'
import { load, save, KEYS } from '../../utils/storage'
import { genId, today } from '../../utils/helpers'
import Toast from '../../components/Toast'

const TIMER_MODES = [
  { label: 'Focus',       minutes: 25 },
  { label: 'Short Break', minutes: 5  },
  { label: 'Long Break',  minutes: 15 },
  { label: 'Custom',      minutes: 0  },
]

const emptyHabit = () => ({ id: genId(), name: '', emoji: '✅', completedDates: [] })

const Habits = () => {
  const [habits,      setHabits]      = useState(() => load(KEYS.HABITS, []))
  const [addForm,     setAddForm]     = useState(false)
  const [newHabit,    setNewHabit]    = useState(emptyHabit())
  const [toast,       setToast]       = useState(null)

  // Timer state
  const [timerMode,   setTimerMode]   = useState(0)
  const [customMins,  setCustomMins]  = useState(30)
  const [timeLeft,    setTimeLeft]    = useState(25 * 60)
  const [running,     setRunning]     = useState(false)
  const [sessions,    setSessions]    = useState(() => load(KEYS.FOCUS_LOGS, []))
  const intervalRef   = useRef(null)

  const persist = (data) => { setHabits(data); save(KEYS.HABITS, data) }

  const toggleHabit = (id) => {
    const t = today()
    persist(habits.map(h => h.id === id
      ? { ...h, completedDates: h.completedDates?.includes(t)
          ? h.completedDates.filter(d => d !== t)
          : [...(h.completedDates || []), t]
        }
      : h
    ))
  }

  const addHabit = () => {
    if (!newHabit.name.trim()) return
    persist([...habits, { ...newHabit }])
    setNewHabit(emptyHabit())
    setAddForm(false)
    setToast({ message: 'Habit added!', type: 'success' })
  }

  const deleteHabit = (id) => persist(habits.filter(h => h.id !== id))

  // Streak calculation
  const getStreak = (completedDates = []) => {
    if (!completedDates.length) return 0
    let streak = 0
    const d = new Date()
    while (true) {
      const str = d.toISOString().split('T')[0]
      if (completedDates.includes(str)) { streak++; d.setDate(d.getDate() - 1) }
      else break
    }
    return streak
  }

  // Timer
  const totalSeconds = timerMode === 3 ? customMins * 60 : TIMER_MODES[timerMode].minutes * 60

  useEffect(() => {
    setTimeLeft(timerMode === 3 ? customMins * 60 : TIMER_MODES[timerMode].minutes * 60)
    setRunning(false)
  }, [timerMode, customMins])

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            setRunning(false)
            clearInterval(intervalRef.current)
            if (timerMode === 0) {
              const log = { id: genId(), date: today(), duration: TIMER_MODES[0].minutes, completedAt: new Date().toISOString() }
              const updated = [...sessions, log]
              setSessions(updated)
              save(KEYS.FOCUS_LOGS, updated)
              setToast({ message: `Focus session complete! 🎉`, type: 'success' })
            }
            return 0
          }
          return t - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running])

  const mins  = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const secs  = String(timeLeft % 60).padStart(2, '0')
  const prog  = ((totalSeconds - timeLeft) / totalSeconds) * 100

  const todayDone    = habits.filter(h => h.completedDates?.includes(today())).length
  const todaySessions = sessions.filter(s => s.date === today()).length

  return (
    <div className="p-5 sm:p-6 max-w-4xl mx-auto space-y-6">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Habits */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="section-title">Daily Habits</h3>
              <p className="text-xs text-gray-500 mt-0.5">{todayDone}/{habits.length} completed today</p>
            </div>
            <button onClick={() => setAddForm(true)} className="btn-primary text-xs px-3 py-2">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>

          {addForm && (
            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
              className="card p-3 mb-3 flex gap-2">
              <input value={newHabit.emoji} onChange={e => setNewHabit(h => ({ ...h, emoji: e.target.value }))}
                className="input w-14 text-center text-lg" maxLength={2} />
              <input value={newHabit.name} onChange={e => setNewHabit(h => ({ ...h, name: e.target.value }))}
                className="input flex-1" placeholder="Habit name..." />
              <button onClick={addHabit} className="btn-primary px-3"><Save className="w-4 h-4" /></button>
              <button onClick={() => setAddForm(false)} className="btn-secondary px-3"><X className="w-4 h-4" /></button>
            </motion.div>
          )}

          {habits.length === 0 ? (
            <div className="card p-10 text-center">
              <Flame className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">No habits yet. Add your first one!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {habits.map((h, i) => {
                const done   = h.completedDates?.includes(today())
                const streak = getStreak(h.completedDates)
                return (
                  <motion.div key={h.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className={`card p-3 flex items-center gap-3 cursor-pointer transition-all ${done ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/40' : ''}`}
                    onClick={() => toggleHabit(h.id)}>
                    <span className="text-xl">{h.emoji}</span>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${done ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>{h.name}</p>
                      {streak > 0 && <p className="text-xs text-orange-500">🔥 {streak} day streak</p>}
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all
                      ${done ? 'bg-green-500 border-green-500' : 'border-gray-300 dark:border-gray-600'}`}>
                      {done && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                    <button onClick={e => { e.stopPropagation(); deleteHabit(h.id) }} className="text-gray-300 hover:text-red-500 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>

        {/* Focus Timer */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title">Focus Timer</h3>
            <p className="text-xs text-gray-500">{todaySessions} session{todaySessions !== 1 ? 's' : ''} today</p>
          </div>

          <div className="card p-5">
            {/* Mode buttons */}
            <div className="flex gap-1.5 mb-5 flex-wrap">
              {TIMER_MODES.map((m, i) => (
                <button key={i} onClick={() => setTimerMode(i)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                    ${timerMode === i ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
                  {m.label}{m.minutes > 0 ? ` (${m.minutes}m)` : ''}
                </button>
              ))}
            </div>

            {timerMode === 3 && (
              <div className="mb-4">
                <label className="label">Custom minutes</label>
                <input type="number" min="1" max="120" value={customMins}
                  onChange={e => setCustomMins(parseInt(e.target.value) || 1)} className="input w-24" />
              </div>
            )}

            {/* Circle timer */}
            <div className="flex justify-center mb-5">
              <div className="relative w-36 h-36">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="8" className="text-gray-100 dark:text-gray-800" />
                  <circle cx="60" cy="60" r="54" fill="none" stroke="#3b82f6" strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 54}`}
                    strokeDashoffset={`${2 * Math.PI * 54 * (1 - prog / 100)}`}
                    className="transition-all duration-1000" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-mono font-bold text-gray-900 dark:text-white">{mins}:{secs}</span>
                  <span className="text-xs text-gray-400">{TIMER_MODES[timerMode]?.label || 'Custom'}</span>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-3">
              <button onClick={() => { setTimeLeft(totalSeconds); setRunning(false) }}
                className="btn-secondary p-3 rounded-xl"><RotateCcw className="w-5 h-5" /></button>
              <button onClick={() => setRunning(r => !r)}
                className="btn-primary px-8 py-3 rounded-xl text-base">
                {running ? <><Pause className="w-5 h-5" /> Pause</> : <><Play className="w-5 h-5" /> Start</>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Habits
