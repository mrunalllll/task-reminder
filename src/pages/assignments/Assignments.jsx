/**
 * Assignments.jsx — Assignments + Exams manager.
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Save, ClipboardList, FlaskConical, Calendar, CheckCircle2, Circle } from 'lucide-react'
import { load, save, KEYS } from '../../utils/storage'
import { genId, formatDate, daysUntil } from '../../utils/helpers'
import Toast from '../../components/Toast'

const emptyAssignment = () => ({ id: genId(), title: '', subject: '', description: '', dueDate: '', priority: 'Medium', completed: false, type: 'assignment' })
const emptyExam       = () => ({ id: genId(), title: '', subject: '', date: '', syllabus: '', status: 'Not Started', type: 'exam' })

const PRIORITY_STYLES = { High: 'bg-red-100 text-red-700', Medium: 'bg-yellow-100 text-yellow-700', Low: 'bg-green-100 text-green-700' }
const STATUS_STYLES   = { 'Not Started': 'bg-gray-100 text-gray-700', 'In Progress': 'bg-blue-100 text-blue-700', 'Completed': 'bg-green-100 text-green-700' }

const Assignments = () => {
  const [items,  setItems]  = useState(() => [
    ...load(KEYS.ASSIGNMENTS, []).map(a => ({ ...a, type: 'assignment' })),
    ...load(KEYS.EXAMS, []).map(e => ({ ...e, type: 'exam' })),
  ])
  const [tab,    setTab]    = useState('assignment')
  const [form,   setForm]   = useState(null)
  const [toast,  setToast]  = useState(null)

  const persist = (data) => {
    setItems(data)
    save(KEYS.ASSIGNMENTS, data.filter(i => i.type === 'assignment'))
    save(KEYS.EXAMS,       data.filter(i => i.type === 'exam'))
  }

  const handleSave = () => {
    if (!form.title.trim()) return
    if (form._new) { const { _new, ...item } = form; persist([...items, item]) }
    else persist(items.map(i => i.id === form.id ? form : i))
    setForm(null)
    setToast({ message: 'Saved!', type: 'success' })
  }

  const toggleComplete = (id) => persist(items.map(i => i.id === id ? { ...i, completed: !i.completed } : i))
  const deleteItem     = (id) => persist(items.filter(i => i.id !== id))

  const filtered = items.filter(i => i.type === tab).sort((a, b) => {
    const da = new Date(tab === 'assignment' ? a.dueDate : a.date)
    const db = new Date(tab === 'assignment' ? b.dueDate : b.date)
    return da - db
  })

  return (
    <div className="p-5 sm:p-6 max-w-4xl mx-auto">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* Tab selector */}
      <div className="flex gap-3 mb-5">
        <button onClick={() => setTab('assignment')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === 'assignment' ? 'bg-blue-600 text-white' : 'btn-secondary'}`}>
          <ClipboardList className="w-4 h-4" /> Assignments ({items.filter(i => i.type === 'assignment' && !i.completed).length})
        </button>
        <button onClick={() => setTab('exam')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${tab === 'exam' ? 'bg-blue-600 text-white' : 'btn-secondary'}`}>
          <FlaskConical className="w-4 h-4" /> Exams ({items.filter(i => i.type === 'exam').length})
        </button>
        <button onClick={() => setForm({ ...(tab === 'assignment' ? emptyAssignment() : emptyExam()), _new: true })}
          className="ml-auto btn-primary text-sm">
          <Plus className="w-4 h-4" /> Add {tab === 'assignment' ? 'Assignment' : 'Exam'}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-500">No {tab === 'assignment' ? 'assignments' : 'exams'} added yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item, i) => {
            const dateVal = tab === 'assignment' ? item.dueDate : item.date
            const days    = daysUntil(dateVal)
            const urgent  = days !== null && days <= 2 && days >= 0

            return (
              <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className={`card p-4 flex items-start gap-4 ${item.completed ? 'opacity-60' : ''}`}>

                {tab === 'assignment' && (
                  <button onClick={() => toggleComplete(item.id)} className="mt-0.5 flex-shrink-0 text-gray-400 hover:text-green-500 transition-colors">
                    {item.completed ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <Circle className="w-5 h-5" />}
                  </button>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className={`font-semibold text-sm text-gray-900 dark:text-white ${item.completed ? 'line-through' : ''}`}>{item.title}</p>
                    {tab === 'assignment' && item.priority && (
                      <span className={`badge text-xs ${PRIORITY_STYLES[item.priority]}`}>{item.priority}</span>
                    )}
                    {tab === 'exam' && item.status && (
                      <span className={`badge text-xs ${STATUS_STYLES[item.status]}`}>{item.status}</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">{item.subject}</p>
                  {item.description && <p className="text-xs text-gray-400 mt-1 line-clamp-2">{item.description}</p>}
                  {item.syllabus    && <p className="text-xs text-gray-400 mt-1 line-clamp-2">{item.syllabus}</p>}
                </div>

                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  {dateVal && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span className={`text-xs font-medium ${urgent ? 'text-red-600' : 'text-gray-500'}`}>
                        {days === 0 ? 'Today!' : days === 1 ? 'Tomorrow' : days < 0 ? `${Math.abs(days)}d overdue` : formatDate(dateVal)}
                      </span>
                    </div>
                  )}
                  <div className="flex gap-1">
                    <button onClick={() => setForm({ ...item })} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => deleteItem(item.id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {form && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="card w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 dark:text-white">{form._new ? 'Add' : 'Edit'} {form.type === 'assignment' ? 'Assignment' : 'Exam'}</h3>
                <button onClick={() => setForm(null)}><X className="w-5 h-5 text-gray-400" /></button>
              </div>

              <div className="space-y-3">
                <div><label className="label">Title *</label>
                  <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="input" /></div>
                <div><label className="label">Subject</label>
                  <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} className="input" /></div>
                <div><label className="label">{form.type === 'assignment' ? 'Description' : 'Syllabus'}</label>
                  <textarea value={form.type === 'assignment' ? form.description : form.syllabus}
                    onChange={e => setForm(f => ({ ...f, [form.type === 'assignment' ? 'description' : 'syllabus']: e.target.value }))}
                    rows={3} className="input resize-none" /></div>
                <div><label className="label">{form.type === 'assignment' ? 'Due Date' : 'Exam Date'}</label>
                  <input type="date" value={form.type === 'assignment' ? form.dueDate : form.date}
                    onChange={e => setForm(f => ({ ...f, [form.type === 'assignment' ? 'dueDate' : 'date']: e.target.value }))} className="input" /></div>
                {form.type === 'assignment' && (
                  <div><label className="label">Priority</label>
                    <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} className="input">
                      {['High','Medium','Low'].map(p => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                )}
                {form.type === 'exam' && (
                  <div><label className="label">Status</label>
                    <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="input">
                      {['Not Started','In Progress','Completed'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                )}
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

export default Assignments
