/**
 * Loading.jsx
 * ------------
 * A reusable loading spinner shown while API calls are in progress.
 */

import { motion } from 'framer-motion'

const Loading = ({ message = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      {/* Spinning ring */}
      <motion.div
        className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
      />
      <p className="mt-4 text-gray-500 text-sm font-medium">{message}</p>
    </div>
  )
}

export default Loading
