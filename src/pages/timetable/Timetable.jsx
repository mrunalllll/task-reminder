/**
 * Timetable.jsx — Weekly college timetable manager.
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Save, Clock } from 'lucide-react'
import { load, save, KEYS } from '../../utils/storage'
import { genId } from '../../utils/helpers'
import Toast from '../../components/Toast'

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const TYPES = ['Theory','Practical','Tutorial']

const emptySlot = () => ({ id: genId(), day: 'Monday', subject: '', faculty: '', room: '', startTime: '09:00', endTime: '10:00', type: 'Theory' })

const Timetable = () => {
  const [slots,   setSlots]   = useState(() => load(KEYS.TIMETABLE, []))
  const [form,    setForm]    = useState(null)  // null | slot object
  const [toast,   setToast]   = useState(null)
  const [selDay,  setSelDay]  = useState('Monday')

  const persist = (data) => { setSlots(data); save(KEYS.TIMETABLE, data) }

  const handleSave = () => {
    if (!form.subject.trim()) return
    if (form._new) {
      const { _new, ...slot } = form
      persist([...slots, slot])
    } else {
      persist(slots.map(s => s.id === form.id ? form : s))
    }
    setForm(null)
    setToast({ message: 'Timetable saved!', type: 'success' })
  }

  const deleteSlot = (id) => { persist(slots.filter(s => s.id !== id)); setToast({ message: 'Entry deleted.', type: 'success' }) }

  const daySlots = (day) => slots.filter(s => s.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime))

  return (
    <div className="p-5 sm:p-6 max-w-5xl mx-auto">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-5">
        <h2 className="section-title">Weekly Timetable</h2>
        <button onClick={() => setForm({ ...emptySlot(), _new: true })} className="btn-primary text-sm">
          <Plus className="w-4 h-4" /> Add Class
        </button>
      </div>

      {/* Day tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
        {DAYS.map(d => (
          <button key={d} onClick={() => setSelDay(d)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors
              ${selDay === d ? 'bg-blue-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
            {d.slice(0, 3)}
            {daySlots(d).length > 0 && <span className="ml-1.5 text-xs opacity-70">{daySlots(d).length}</span>}
          </button>
        ))}
      </div>

      {/* Slots for selected day */}
      <div className="space-y-3">
        {daySlots(selDay).length === 0 ? (
          <div className="card p-10 text-center">
            <Clock className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No classes on {selDay}.</p>
            <button onClick={() => setForm({ ...emptySlot(), day: selDay, _new: true })} className="mt-3 text-sm text-blue-600 hover:underline">
              + Add a class
            </button>
          </div>
        ) : daySlots(selDay).map((s, i) => (
          <motion.div key={s.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
            className="card p-4 flex items-center gap-4">
            {/* Time */}
            <div className="text-center min-w-[72px]">
              <p className="text-sm font-bold text-blue-600">{s.startTime}</p>
              <p className="text-xs text-gray-400">to {s.endTime}</p>
            </div>
            <div className="w-px h-10 bg-gray-200 dark:bg-gray-700" />
            {/* Details */}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 dark:text-white">{s.subject}</p>
              <p className="text-xs text-gray-500">{s.faculty && `Prof. ${s.faculty}`}{s.room && ` • Room ${s.room}`}</p>
            </div>
            <span className={`badge ${s.type === 'Practical' ? 'bg-green-100 text-green-700' : s.type === 'Tutorial' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
              {s.type}
            </span>
            <div className="flex gap-1">
              <button onClick={() => setForm({ ...s })} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => deleteSlot(s.id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg"><Trash2 className="w-4 h-4" /></button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add/Edit modal */}
      <AnimatePresence>
        {form && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="card w-full max-w-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 dark:text-white">{form._new ? 'Add Class' : 'Edit Class'}</h3>
                <button onClick={() => setForm(null)}><X className="w-5 h-5 text-gray-400" /></button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="label">Day</label>
                  <select value={form.day} onChange={e => setForm(f => ({ ...f, day: e.target.value }))} className="input">
                    {DAYS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Subject *</label>
                  <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} className="input" placeholder="e.g. Data Structures" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Start Time</label>
                    <input type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} className="input" />
                  </div>
                  <div>
                    <label className="label">End Time</label>
                    <input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} className="input" />
                  </div>
                </div>
                <div>
                  <label className="label">Faculty</label>
                  <input value={form.faculty} onChange={e => setForm(f => ({ ...f, faculty: e.target.value }))} className="input" placeholder="Professor name" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Room</label>
                    <input value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} className="input" placeholder="e.g. A301" />
                  </div>
                  <div>
                    <label className="label">Type</label>
                    <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="input">
                      {TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-5">
                <button onClick={() => setForm(null)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={handleSave} className="btn-primary flex-1"><Save className="w-4 h-4" /> Save</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Timetable
