/**
 * ErrorMessage.jsx
 * -----------------
 * Shows an error message with an optional retry button.
 */

import { motion } from 'framer-motion'
import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react'

const ErrorMessage = ({ message, onRetry }) => {
  // Detect if it's a network/connection error
  const isNetworkError = message?.toLowerCase().includes('network') ||
                         message?.toLowerCase().includes('connect') ||
                         message?.toLowerCase().includes('econnrefused')

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
        {isNetworkError
          ? <WifiOff className="w-8 h-8 text-red-500" />
          : <AlertCircle className="w-8 h-8 text-red-500" />
        }
      </div>

      <h3 className="text-lg font-semibold text-gray-800 mb-2">
        {isNetworkError ? 'Cannot connect to backend' : 'Something went wrong'}
      </h3>

      <p className="text-gray-500 text-sm max-w-sm mb-2">
        {message || 'An unexpected error occurred.'}
      </p>

      {isNetworkError && (
        <p className="text-xs text-gray-400 mb-6">
          Make sure the backend is running on <code className="bg-gray-100 px-1 rounded">http://localhost:5000</code>
        </p>
      )}

      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      )}
    </motion.div>
  )
}

export default ErrorMessage
