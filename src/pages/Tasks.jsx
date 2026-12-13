/**
 * Tasks.jsx
 * ----------
 * Full task management page with:
 * - Search bar
 * - Filter by priority and status
 * - Task table (desktop) / cards (mobile)
 * - Add / Edit / Delete with real API calls
 * - Loading, error, empty states
 * - Pagination
 */

import { useState, useEffect, useCallback } from 'react'
import { useLocation }    from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react'
import { getTasks, createTask, updateTask, deleteTask } from '../services/taskService'
import TaskTable     from '../components/TaskTable'
import TaskForm      from '../components/TaskForm'
import ConfirmDialog from '../components/ConfirmDialog'
import Loading       from '../components/Loading'
import ErrorMessage  from '../components/ErrorMessage'
import Toast         from '../components/Toast'

const Tasks = () => {
  // ── Data state ──────────────────────────────────────────────────
  const [tasks,      setTasks]      = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 })
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState(null)

  // ── Form / modal state ──────────────────────────────────────────
  const [showForm,     setShowForm]     = useState(false)
  const [editingTask,  setEditingTask]  = useState(null)  // null = add mode, task obj = edit mode
  const [formLoading,  setFormLoading]  = useState(false)

  // ── Delete confirmation state ───────────────────────────────────
  const [deleteTarget,  setDeleteTarget]  = useState(null) // task to delete
  const [deleteLoading, setDeleteLoading] = useState(false)

  // ── Toast notification ──────────────────────────────────────────
  const [toast, setToast] = useState(null) // { message, type }

  // ── Filters ─────────────────────────────────────────────────────
  const [search,   setSearch]   = useState('')
  const [priority, setPriority] = useState('')
  const [status,   setStatus]   = useState('')
  const [page,     setPage]     = useState(1)

  // If navigated here with openForm: true (from Dashboard quick action)
  const location = useLocation()
  useEffect(() => {
    if (location.state?.openForm) {
      setShowForm(true)
      window.history.replaceState({}, '') // clear state so it doesn't reopen on refresh
    }
  }, [location.state])

  // ── Fetch tasks ─────────────────────────────────────────────────
  const loadTasks = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = { page, limit: 10 }
      if (search)   params.search   = search
      if (priority) params.priority = priority
      if (status)   params.status   = status

      const data = await getTasks(params)
      setTasks(data.tasks)
      setPagination(data.pagination)
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to load tasks'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [search, priority, status, page])

  // Reload whenever filters or page change
  useEffect(() => { loadTasks() }, [loadTasks])

  // ── Handlers ────────────────────────────────────────────────────

  const showToast = (message, type = 'success') => setToast({ message, type })

  // Open add form
  const handleAddClick = () => {
    setEditingTask(null)
    setShowForm(true)
  }

  // Open edit form with existing task data
  const handleEditClick = (task) => {
    setEditingTask(task)
    setShowForm(true)
  }

  // Open delete confirmation
  const handleDeleteClick = (task) => {
    setDeleteTarget(task)
  }

  // Submit add or edit
  const handleFormSubmit = async (formData) => {
    setFormLoading(true)
    try {
      if (editingTask) {
        // UPDATE existing task
        await updateTask(editingTask._id, formData)
        showToast('Task updated successfully!')
      } else {
        // CREATE new task
        await createTask(formData)
        showToast('Task added successfully!')
      }
      setShowForm(false)
      setEditingTask(null)
      loadTasks() // Refresh the list
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save task'
      showToast(msg, 'error')
    } finally {
      setFormLoading(false)
    }
  }

  // Confirm delete
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      await deleteTask(deleteTarget._id)
      showToast(`"${deleteTarget.title}" deleted.`)
      setDeleteTarget(null)
      loadTasks()
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete task'
      showToast(msg, 'error')
      setDeleteTarget(null)
    } finally {
      setDeleteLoading(false)
    }
  }

  // Reset all filters
  const clearFilters = () => {
    setSearch('')
    setPriority('')
    setStatus('')
    setPage(1)
  }

  const hasActiveFilters = search || priority || status

  return (
    <div className="p-5 sm:p-7">

      {/* Toast notification */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Task Form modal */}
      <AnimatePresence>
        {showForm && (
          <TaskForm
            initialData={editingTask}
            onSubmit={handleFormSubmit}
            onCancel={() => { setShowForm(false); setEditingTask(null) }}
            loading={formLoading}
          />
        )}
      </AnimatePresence>

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteLoading}
      />

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">My Tasks</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {pagination.total > 0 ? `${pagination.total} task${pagination.total !== 1 ? 's' : ''} total` : 'No tasks yet'}
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </div>

      {/* Search + Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search tasks..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-gray-300 transition-colors"
            />
          </div>

          {/* Priority filter */}
          <select
            value={priority}
            onChange={(e) => { setPriority(e.target.value); setPage(1) }}
            className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-600"
          >
            <option value="">All Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {/* Status filter */}
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1) }}
            className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-600"
          >
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          {/* Clear filters button */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 px-4 py-2.5 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <X className="w-4 h-4" /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Content area */}
      {loading ? (
        <Loading message="Loading tasks..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={loadTasks} />
      ) : tasks.length === 0 ? (
        // Empty state
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-sm"
        >
          <SlidersHorizontal className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <h3 className="text-gray-700 font-semibold mb-1">
            {hasActiveFilters ? 'No tasks match your filters' : 'No tasks yet'}
          </h3>
          <p className="text-gray-400 text-sm mb-5">
            {hasActiveFilters
              ? 'Try clearing filters to see all tasks.'
              : 'Create your first task to get started.'}
          </p>
          {hasActiveFilters ? (
            <button onClick={clearFilters} className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 text-sm rounded-xl hover:bg-gray-50 transition-colors">
              <X className="w-4 h-4" /> Clear Filters
            </button>
          ) : (
            <button onClick={handleAddClick} className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 transition-colors">
              <Plus className="w-4 h-4" /> Add Task
            </button>
          )}
        </motion.div>
      ) : (
        <>
          <TaskTable tasks={tasks} onEdit={handleEditClick} onDelete={handleDeleteClick} />

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={pagination.page <= 1}
                  className="px-4 py-2 text-sm border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-4 py-2 text-sm border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Tasks
