/**
 * Profile.jsx — Student profile + settings.
 */

import { useState } from 'react'
import { motion }   from 'framer-motion'
import { Save, Download, Trash2, Moon, Sun, User } from 'lucide-react'
import { load, save, KEYS, exportAll, clearAll } from '../../utils/storage'
import { downloadJSON } from '../../utils/helpers'
import { useTheme }     from '../../context/ThemeContext'
import { useAuth }      from '../../context/AuthContext'
import Toast            from '../../components/Toast'
import ConfirmDialog    from '../../components/ConfirmDialog'

const Profile = () => {
  const { user, logout }    = useAuth()
  const { dark, toggle }    = useTheme()
  const [profile, setProfile] = useState(() => load(KEYS.PROFILE, {
    name: user?.name || '', college: '', department: '', year: '', semester: '', studyGoal: 2,
  }))
  const [toast,   setToast]   = useState(null)
  const [confirm, setConfirm] = useState(false)

  const handleSave = () => {
    save(KEYS.PROFILE, profile)
    setToast({ message: 'Profile saved!', type: 'success' })
  }

  const handleExport = () => {
    downloadJSON(exportAll(), `campustask-backup-${new Date().toISOString().split('T')[0]}.json`)
    setToast({ message: 'Data exported!', type: 'success' })
  }

  const handleClearAll = () => {
    clearAll()
    setConfirm(false)
    setToast({ message: 'All data cleared.', type: 'success' })
    setTimeout(() => { logout(); window.location.href = '/login' }, 1200)
  }

  const F = ({ label, name, type = 'text', placeholder = '' }) => (
    <div>
      <label className="label">{label}</label>
      <input type={type} value={profile[name] || ''} placeholder={placeholder}
        onChange={e => setProfile(p => ({ ...p, [name]: e.target.value }))} className="input" />
    </div>
  )

  return (
    <div className="p-5 sm:p-6 max-w-2xl mx-auto space-y-5">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <ConfirmDialog isOpen={confirm} title="Clear All Data"
        message="This will permanently delete ALL your tasks, notes, attendance, and other data. This cannot be undone."
        onConfirm={handleClearAll} onCancel={() => setConfirm(false)} loading={false} />

      {/* Avatar */}
      <div className="card p-5 flex items-center gap-4">
        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-bold text-lg text-gray-900 dark:text-white">{user?.name}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
        </div>
      </div>

      {/* Profile form */}
      <div className="card p-5">
        <h3 className="section-title mb-4">Student Information</h3>
        <div className="space-y-3">
          <F label="Full Name"    name="name"       placeholder="Your full name" />
          <F label="College"      name="college"    placeholder="Your college name" />
          <F label="Department"   name="department" placeholder="e.g. Computer Engineering" />
          <div className="grid grid-cols-2 gap-3">
            <F label="Year"     name="year"     placeholder="e.g. 2nd Year" />
            <F label="Semester" name="semester" placeholder="e.g. 4th Sem" />
          </div>
          <div>
            <label className="label">Daily Study Goal (hours)</label>
            <input type="number" min="1" max="12" value={profile.studyGoal || 2}
              onChange={e => setProfile(p => ({ ...p, studyGoal: e.target.value }))} className="input" />
          </div>
        </div>
        <button onClick={handleSave} className="btn-primary mt-4 w-full"><Save className="w-4 h-4" /> Save Profile</button>
      </div>

      {/* Settings */}
      <div className="card p-5">
        <h3 className="section-title mb-4">Settings</h3>
        <div className="space-y-3">
          {/* Theme toggle */}
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div className="flex items-center gap-3">
              {dark ? <Moon className="w-5 h-5 text-blue-500" /> : <Sun className="w-5 h-5 text-yellow-500" />}
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Theme</p>
                <p className="text-xs text-gray-500">{dark ? 'Dark mode' : 'Light mode'}</p>
              </div>
            </div>
            <button onClick={toggle}
              className={`w-11 h-6 rounded-full transition-colors relative ${dark ? 'bg-blue-600' : 'bg-gray-300'}`}>
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${dark ? 'left-5' : 'left-0.5'}`} />
            </button>
          </div>

          {/* Export */}
          <button onClick={handleExport}
            className="w-full flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 rounded-xl hover:bg-green-100 transition-colors">
            <Download className="w-5 h-5" />
            <div className="text-left">
              <p className="text-sm font-medium">Export All Data</p>
              <p className="text-xs opacity-70">Download a JSON backup of all your data</p>
            </div>
          </button>

          {/* Clear all */}
          <button onClick={() => setConfirm(true)}
            className="w-full flex items-center gap-3 p-3 bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 transition-colors">
            <Trash2 className="w-5 h-5" />
            <div className="text-left">
              <p className="text-sm font-medium">Clear All Data</p>
              <p className="text-xs opacity-70">Permanently delete all stored data</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Profile
