/**
 * taskService.js
 * ----------------
 * All API calls for tasks:
 * create, read, update, delete, summary.
 *
 * Task fields: title, description, subject, priority, status, dueDate
 */

import api from './api'

// Get all tasks — supports search, filters, sort, pagination
// params example: { search: 'math', priority: 'High', page: 1 }
export const getTasks = async (params = {}) => {
  const response = await api.get('/api/tasks', { params })
  return response.data.data // { tasks, pagination }
}

// Get dashboard summary counts
// Returns: { total, completed, pending, inProgress, highPriority, upcomingDeadlines, overdue }
export const getTaskSummary = async () => {
  const response = await api.get('/api/tasks/summary')
  return response.data.data.summary
}

// Get a single task by its MongoDB ID
export const getTaskById = async (id) => {
  const response = await api.get(`/api/tasks/${id}`)
  return response.data.data.task
}

// Create a new task
// taskData: { title, description, subject, priority, status, dueDate }
export const createTask = async (taskData) => {
  const response = await api.post('/api/tasks', taskData)
  return response.data.data.task
}

// Update an existing task by ID
// taskData: any subset of { title, description, subject, priority, status, dueDate }
export const updateTask = async (id, taskData) => {
  const response = await api.put(`/api/tasks/${id}`, taskData)
  return response.data.data.task
}

// Delete a task by ID
export const deleteTask = async (id) => {
  const response = await api.delete(`/api/tasks/${id}`)
  return response.data
}
