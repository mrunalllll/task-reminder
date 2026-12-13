/**
 * Tasks.jsx — Full task management (upgraded to use localStorage).
 */

import { useState, useEffect } from 'react'
import { useLocation }         from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Search, X, SlidersHorizontal } from 'lucide-react'
import { load, save, KEYS }   from '../utils/storage'
import { genId }              from '../utils/helpers'
import TaskTable              from '../components/TaskTable'
import TaskForm               from '../components/TaskForm'
import ConfirmDialog          from '../components/ConfirmDialog'
import Loading                from '../components/Loading'
import Toast                  from '../components/Toast'

const Tasks = () => {
  const [tasks,         setTasks]         = useState(() => load(KEYS.TASKS, []))
  const [showForm,      setShowForm]      = useState(false)
  const [editingTask,   setEditingTask]   = useState(null)
  const [deleteTarget,  setDeleteTarget]  = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [toast,         setToast]         = useState(null)
  const [search,        setSearch]        = useState('')
  const [priority,      setPriority]      = useState('')
  const [status,        setStatus]        = useState('')

  const location = useLocation()
  useEffect(() => {
    if (location.state?.openForm) { setShowForm(true); window.history.replaceState({}, '') }
  }, [location.state])

  const persist = (data) => { setTasks(data); save(KEYS.TASKS, data) }

  const handleFormSubmit = (formData) => {
    if (editingTask) {
      persist(tasks.map(t => (t.id || t._id) === (editingTask.id || editingTask._id) ? { ...editingTask, ...formData } : t))
      setToast({ message: 'Task updated!', type: 'success' })
    } else {
      persist([{ id: genId(), ...formData, createdAt: new Date().toISOString() }, ...tasks])
      setToast({ message: 'Task added!', type: 'success' })
    }
    setShowForm(false)
    setEditingTask(null)
  }

  const handleDeleteConfirm = () => {
    setDeleteLoading(true)
    setTimeout(() => {
      persist(tasks.filter(t => (t.id || t._id) !== (deleteTarget.id || deleteTarget._id)))
      setToast({ message: 'Task deleted.', type: 'success' })
      setDeleteTarget(null)
      setDeleteLoading(false)
    }, 400)
  }

  const filtered = tasks.filter(t => {
    const matchSearch   = !search   || t.title?.toLowerCase().includes(search.toLowerCase())
    const matchPriority = !priority || t.priority === priority
    const matchStatus   = !status   || t.status === status
    return matchSearch && matchPriority && matchStatus
  })

  const hasFilters = search || priority || status

  return (
    <div className="p-5 sm:p-6">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <AnimatePresence>
        {showForm && (
          <TaskForm
            initialData={editingTask}
            onSubmit={handleFormSubmit}
            onCancel={() => { setShowForm(false); setEditingTask(null) }}
            loading={false}
          />
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Task"
        message={`Delete "${deleteTarget?.title}"? This cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteLoading}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="section-title">My Tasks</h2>
          <p className="text-sm text-gray-500 mt-0.5">{tasks.filter(t => t.status !== 'Completed').length} pending</p>
        </div>
        <button onClick={() => { setEditingTask(null); setShowForm(true) }} className="btn-primary self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </div>

      {/* Filters */}
      <div className="card p-3 mb-5 flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." className="input pl-9" />
        </div>
        <select value={priority} onChange={e => setPriority(e.target.value)} className="input sm:w-36">
          <option value="">All Priority</option>
          <option>High</option><option>Medium</option><option>Low</option>
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)} className="input sm:w-40">
          <option value="">All Status</option>
          <option>Pending</option><option value="In Progress">In Progress</option><option>Completed</option>
        </select>
        {hasFilters && (
          <button onClick={() => { setSearch(''); setPriority(''); setStatus('') }} className="btn-secondary px-3">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="card p-16 text-center">
          <SlidersHorizontal className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">{hasFilters ? 'No tasks match your filters.' : 'No tasks yet.'}</p>
          {!hasFilters && (
            <button onClick={() => setShowForm(true)} className="mt-4 btn-primary text-sm mx-auto">
              <Plus className="w-4 h-4" /> Add your first task
            </button>
          )}
        </motion.div>
      ) : (
        <TaskTable
          tasks={filtered}
          onEdit={(t) => { setEditingTask(t); setShowForm(true) }}
          onDelete={(t) => setDeleteTarget(t)}
        />
      )}
    </div>
  )
}

export default Tasks
