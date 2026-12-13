/**
 * TaskForm.jsx — Add or edit a task modal.
 * Fields: title, subject, description, priority, status, dueDate
 */

import { useState } from 'react'
import { motion }   from 'framer-motion'
import { X, Save }  from 'lucide-react'

const EMPTY = { title: '', description: '', subject: '', priority: 'Medium', status: 'Pending', dueDate: '' }

const TaskForm = ({ initialData, onSubmit, onCancel, loading }) => {
  const [form,   setForm]   = useState(() => initialData
    ? { ...EMPTY, ...initialData, dueDate: initialData.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : '' }
    : EMPTY
  )
  const [errors, setErrors] = useState({})

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }

  const validate = () => {
    const e = {}
    if (!form.title.trim())   e.title   = 'Title is required'
    if (!form.subject.trim()) e.subject = 'Subject is required'
    return e
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    onSubmit({ ...form, dueDate: form.dueDate || null })
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
        className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-bold text-gray-900 dark:text-white">{initialData ? 'Edit Task' : 'Add New Task'}</h2>
          <button onClick={onCancel}><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="label">Title <span className="text-red-500">*</span></label>
            <input value={form.title} onChange={e => set('title', e.target.value)} maxLength={100}
              className={`input ${errors.title ? 'border-red-400' : ''}`} placeholder="e.g. Complete Math Assignment" />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="label">Subject <span className="text-red-500">*</span></label>
            <input value={form.subject} onChange={e => set('subject', e.target.value)} maxLength={50}
              className={`input ${errors.subject ? 'border-red-400' : ''}`} placeholder="e.g. Mathematics" />
            {errors.subject && <p className="text-xs text-red-500 mt-1">{errors.subject}</p>}
          </div>

          <div>
            <label className="label">Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)}
              rows={3} maxLength={500} className="input resize-none" placeholder="Add details..." />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Priority</label>
              <select value={form.priority} onChange={e => set('priority', e.target.value)} className="input">
                <option>Low</option><option>Medium</option><option>High</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} className="input">
                <option>Pending</option><option value="In Progress">In Progress</option><option>Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Due Date (optional)</label>
            <input type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} className="input" />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onCancel} disabled={loading} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
              {loading ? 'Saving...' : initialData ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default TaskForm
