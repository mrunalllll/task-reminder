/**
 * TaskForm.jsx
 * -------------
 * Form to create or edit a task.
 * Fields come directly from the backend Task model:
 *   title, description, subject, priority, status, dueDate
 *
 * Props:
 *   initialData  — if editing, pass the existing task object
 *   onSubmit     — async function called with form data
 *   onCancel     — function to close the form
 *   loading      — boolean to show loading state
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Save } from 'lucide-react'

// Default empty form state
const EMPTY_FORM = {
  title:       '',
  description: '',
  subject:     '',
  priority:    'Medium',
  status:      'Pending',
  dueDate:     '',
}

const TaskForm = ({ initialData, onSubmit, onCancel, loading }) => {
  // Pre-fill with existing task data when editing
  const [form, setForm] = useState(() => {
    if (initialData) {
      return {
        title:       initialData.title       || '',
        description: initialData.description || '',
        subject:     initialData.subject     || '',
        priority:    initialData.priority    || 'Medium',
        status:      initialData.status      || 'Pending',
        // Format date for the date input (YYYY-MM-DD)
        dueDate: initialData.dueDate
          ? new Date(initialData.dueDate).toISOString().split('T')[0]
          : '',
      }
    }
    return EMPTY_FORM
  })

  const [errors, setErrors] = useState({})

  // Update a single field
  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    // Clear error for that field when user starts typing
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  // Validate required fields before submitting
  const validate = () => {
    const newErrors = {}
    if (!form.title.trim())   newErrors.title   = 'Title is required'
    if (!form.subject.trim()) newErrors.subject = 'Subject is required'
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    // Send empty string dueDate as null to backend
    const payload = { ...form, dueDate: form.dueDate || null }
    await onSubmit(payload)
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">
            {initialData ? 'Edit Task' : 'Add New Task'}
          </h2>
          <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Complete Math Assignment"
              maxLength={100}
              className={`w-full px-4 py-2.5 border rounded-xl text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500
                ${errors.title ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}
            />
            {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
          </div>

          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Subject <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="subject"
              value={form.subject}
              onChange={handleChange}
              placeholder="e.g. Mathematics, Physics, CS"
              maxLength={50}
              className={`w-full px-4 py-2.5 border rounded-xl text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500
                ${errors.subject ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}
            />
            {errors.subject && <p className="mt-1 text-xs text-red-500">{errors.subject}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Add more details about this task..."
              maxLength={500}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 hover:border-gray-300 rounded-xl text-sm resize-none transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-xs text-gray-400 text-right">{form.description.length}/500</p>
          </div>

          {/* Priority + Status — side by side */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Priority</label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Due Date (optional)</label>
            <input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
              className="w-full px-4 py-2.5 border border-gray-200 hover:border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Submit + Cancel */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {loading ? 'Saving...' : initialData ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  )
}

export default TaskForm
