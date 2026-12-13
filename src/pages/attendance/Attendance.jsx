/**
 * Attendance.jsx — Subject-wise attendance tracker with bunk calculator.
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Save, GraduationCap, AlertTriangle } from 'lucide-react'
import { load, save, KEYS } from '../../utils/storage'
import { genId } from '../../utils/helpers'
import Toast from '../../components/Toast'

const emptySubject = () => ({ id: genId(), name: '', total: 0, present: 0, target: 75 })

const calcPct = (present, total) => total > 0 ? Math.round((present / total) * 100) : 0

const Attendance = () => {
  const [subjects, setSubjects] = useState(() => load(KEYS.ATTENDANCE, []))
  const [form,     setForm]     = useState(null)
  const [toast,    setToast]    = useState(null)

  const persist = (data) => { setSubjects(data); save(KEYS.ATTENDANCE, data) }

  const handleSave = () => {
    if (!form.name.trim()) return
    const total   = parseInt(form.total)   || 0
    const present = parseInt(form.present) || 0
    const target  = parseInt(form.target)  || 75
    const updated = { ...form, total, present, target }
    if (form._new) {
      const { _new, ...s } = updated
      persist([...subjects, s])
    } else {
      persist(subjects.map(s => s.id === form.id ? updated : s))
    }
    setForm(null)
    setToast({ message: 'Attendance saved!', type: 'success' })
  }

  const markClass = (id, attended) => {
    persist(subjects.map(s => s.id === id
      ? { ...s, total: s.total + 1, present: attended ? s.present + 1 : s.present }
      : s))
    setToast({ message: attended ? 'Marked Present ✓' : 'Marked Absent ✗', type: attended ? 'success' : 'error' })
  }

  const deleteSubject = (id) => { persist(subjects.filter(s => s.id !== id)) }

  // Bunk calculator: how many can you skip and stay above target?
  const bunksLeft = (s) => {
    const { present, total, target } = s
    // present / (total + future) >= target/100
    // present * 100 >= target * (total + future)
    // future <= (present * 100 - target * total) / target
    const val = Math.floor((present * 100 - target * total) / target)
    return Math.max(0, val)
  }

  // Classes needed to reach target
  const classesNeeded = (s) => {
    const { present, total, target } = s
    const pct = calcPct(present, total)
    if (pct >= target) return 0
    // (present + x) / (total + x) >= target/100
    // 100*present + 100x >= target*total + target*x
    // x(100 - target) >= target*total - 100*present
    const num = target * total - 100 * present
    const den = 100 - target
    return den > 0 ? Math.ceil(num / den) : 0
  }

  const overall = subjects.length > 0
    ? Math.round(subjects.reduce((s, a) => s + calcPct(a.present, a.total), 0) / subjects.length)
    : 0

  return (
    <div className="p-5 sm:p-6 max-w-4xl mx-auto">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="section-title">Attendance Tracker</h2>
          {subjects.length > 0 && (
            <p className="text-sm text-gray-500 mt-0.5">Overall: <span className={`font-bold ${overall >= 75 ? 'text-green-600' : 'text-red-600'}`}>{overall}%</span></p>
          )}
        </div>
        <button onClick={() => setForm({ ...emptySubject(), _new: true })} className="btn-primary text-sm">
          <Plus className="w-4 h-4" /> Add Subject
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="card p-12 text-center">
          <GraduationCap className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No subjects added yet.</p>
          <button onClick={() => setForm({ ...emptySubject(), _new: true })} className="mt-3 btn-primary text-sm mx-auto">
            <Plus className="w-4 h-4" /> Add Subject
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {subjects.map((s, i) => {
            const pct  = calcPct(s.present, s.total)
            const good = pct >= s.target
            const left = bunksLeft(s)
            const need = classesNeeded(s)

            return (
              <motion.div key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{s.name}</h3>
                    <p className="text-sm text-gray-500">{s.present}/{s.total} classes attended</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-2xl font-bold ${good ? 'text-green-600' : 'text-red-600'}`}>{pct}%</span>
                    <div className="flex gap-1">
                      <button onClick={() => setForm({ ...s })} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-lg"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => deleteSubject(s.id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full mb-3">
                  <div className={`h-full rounded-full transition-all ${good ? 'bg-green-500' : 'bg-red-500'}`}
                    style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>

                {/* Info row */}
                <div className="flex flex-wrap gap-3 text-xs">
                  <span className="text-gray-500">Target: <b>{s.target}%</b></span>
                  {good
                    ? <span className="text-green-600">✓ You can skip <b>{left}</b> more class{left !== 1 ? 'es' : ''}</span>
                    : <span className="text-red-600 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Need <b>{need}</b> more class{need !== 1 ? 'es' : ''} to reach {s.target}%</span>
                  }
                </div>

                {/* Quick mark */}
                <div className="flex gap-2 mt-3">
                  <button onClick={() => markClass(s.id, true)}
                    className="flex-1 py-2 text-xs font-semibold bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-400 rounded-xl hover:bg-green-100 transition-colors">
                    ✓ Present
                  </button>
                  <button onClick={() => markClass(s.id, false)}
                    className="flex-1 py-2 text-xs font-semibold bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400 rounded-xl hover:bg-red-100 transition-colors">
                    ✗ Absent
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Modal */}
      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="card w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 dark:text-white">{form._new ? 'Add Subject' : 'Edit Subject'}</h3>
              <button onClick={() => setForm(null)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              <div><label className="label">Subject Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input" placeholder="e.g. Data Structures" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Total Classes</label>
                  <input type="number" min="0" value={form.total} onChange={e => setForm(f => ({ ...f, total: e.target.value }))} className="input" /></div>
                <div><label className="label">Classes Present</label>
                  <input type="number" min="0" value={form.present} onChange={e => setForm(f => ({ ...f, present: e.target.value }))} className="input" /></div>
              </div>
              <div><label className="label">Target % (default 75)</label>
                <input type="number" min="0" max="100" value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))} className="input" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setForm(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleSave} className="btn-primary flex-1"><Save className="w-4 h-4" /> Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Attendance
