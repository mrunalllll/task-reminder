/**
 * Toast.jsx
 * ----------
 * Small popup notification at the top-right of the screen.
 * Used to show success/error messages after actions.
 *
 * Usage: <Toast message="Task created!" type="success" onClose={() => setToast(null)} />
 */

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, X } from 'lucide-react'

const Toast = ({ message, type = 'success', onClose }) => {
  // Auto-close after 3 seconds
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  const isSuccess = type === 'success'

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 100 }}
        className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-white max-w-sm
          ${isSuccess ? 'bg-green-500' : 'bg-red-500'}`}
      >
        {isSuccess
          ? <CheckCircle className="w-5 h-5 flex-shrink-0" />
          : <XCircle className="w-5 h-5 flex-shrink-0" />
        }
        <p className="text-sm font-medium flex-1">{message}</p>
        <button onClick={onClose} className="ml-2 hover:opacity-70 transition-opacity">
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    </AnimatePresence>
  )
}

export default Toast
