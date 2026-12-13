/**
 * ComingSoon.jsx — Placeholder for modules under development.
 */
import { motion } from 'framer-motion'
import { Wrench } from 'lucide-react'

const ComingSoon = ({ title }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      className="w-16 h-16 bg-blue-100 dark:bg-blue-950 rounded-2xl flex items-center justify-center mb-5">
      <Wrench className="w-8 h-8 text-blue-600" />
    </motion.div>
    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h2>
    <p className="text-gray-500 max-w-sm text-sm">
      This module is coming soon. The dashboard and core modules (Tasks, Notes, Attendance, Timetable, Assignments, Expenses, Habits, AI) are fully functional.
    </p>
  </div>
)

export default ComingSoon
