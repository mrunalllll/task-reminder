/**
 * DashboardCard.jsx
 * ------------------
 * A single stat card shown on the dashboard (e.g. "Total Tasks: 12").
 * Animates in when the page loads using Framer Motion.
 */

import { motion } from 'framer-motion'

const DashboardCard = ({ title, value, icon: Icon, color, delay = 0 }) => {
  // color options: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'orange'
  const colorMap = {
    blue:   { bg: 'bg-blue-50',   icon: 'bg-blue-600',   text: 'text-blue-700'   },
    green:  { bg: 'bg-green-50',  icon: 'bg-green-600',  text: 'text-green-700'  },
    yellow: { bg: 'bg-yellow-50', icon: 'bg-yellow-500', text: 'text-yellow-700' },
    red:    { bg: 'bg-red-50',    icon: 'bg-red-500',    text: 'text-red-700'    },
    purple: { bg: 'bg-purple-50', icon: 'bg-purple-600', text: 'text-purple-700' },
    orange: { bg: 'bg-orange-50', icon: 'bg-orange-500', text: 'text-orange-700' },
  }

  const c = colorMap[color] || colorMap.blue

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className={`${c.bg} rounded-2xl p-5 border border-white shadow-sm`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
          <p className={`text-3xl font-bold ${c.text}`}>{value ?? '—'}</p>
        </div>
        <div className={`${c.icon} p-3 rounded-xl`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </motion.div>
  )
}

export default DashboardCard
