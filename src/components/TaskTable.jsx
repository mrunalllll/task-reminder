/**
 * TaskTable.jsx
 * --------------
 * Shows all tasks in a clean table with Edit and Delete buttons.
 * On mobile, falls back to a card-based layout.
 */

import { motion } from 'framer-motion'
import { Pencil, Trash2, Calendar, BookOpen } from 'lucide-react'

// Badge colors for Priority
const PRIORITY_STYLES = {
  High:   'bg-red-100 text-red-700',
  Medium: 'bg-yellow-100 text-yellow-700',
  Low:    'bg-green-100 text-green-700',
}

// Badge colors for Status
const STATUS_STYLES = {
  Pending:      'bg-gray-100 text-gray-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Completed:    'bg-green-100 text-green-700',
}

// Format a date string nicely
const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

const TaskTable = ({ tasks, onEdit, onDelete }) => {
  if (!tasks || tasks.length === 0) return null

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-gray-200 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Title</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Subject</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Priority</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Due Date</th>
              <th className="text-right px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {tasks.map((task, i) => (
              <motion.tr
                key={task._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900 truncate max-w-[200px]">{task.title}</p>
                  {task.description && (
                    <p className="text-xs text-gray-400 truncate max-w-[200px] mt-0.5">{task.description}</p>
                  )}
                </td>
                <td className="px-5 py-4">
                  <span className="flex items-center gap-1.5 text-gray-600">
                    <BookOpen className="w-3.5 h-3.5" />
                    {task.subject}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${PRIORITY_STYLES[task.priority]}`}>
                    {task.priority}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[task.status]}`}>
                    {task.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(task.dueDate)}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(task)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit task"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(task)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="md:hidden space-y-3">
        {tasks.map((task, i) => (
          <motion.div
            key={task._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm"
          >
            <div className="flex items-start justify-between mb-2">
              <p className="font-semibold text-gray-900 text-sm flex-1 mr-2">{task.title}</p>
              <div className="flex gap-1.5">
                <button onClick={() => onEdit(task)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => onDelete(task)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-3">{task.subject}</p>
            <div className="flex flex-wrap gap-2 items-center">
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${PRIORITY_STYLES[task.priority]}`}>
                {task.priority}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[task.status]}`}>
                {task.status}
              </span>
              {task.dueDate && (
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {formatDate(task.dueDate)}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </>
  )
}

export default TaskTable
