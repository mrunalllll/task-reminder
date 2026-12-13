/**
 * Expenses.jsx — Personal finance tracker for students.
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, X, Save, TrendingUp, TrendingDown, Wallet } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { load, save, KEYS } from '../../utils/storage'
import { genId, today } from '../../utils/helpers'
import Toast from '../../components/Toast'

const CATEGORIES = ['Food','Travel','College','Books','Shopping','Entertainment','Medical','Other']
const COLORS_PIE = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#06b6d4','#6b7280']

const emptyTx = () => ({ id: genId(), type: 'expense', amount: '', category: 'Food', description: '', date: today() })

const Expenses = () => {
  const [txs,   setTxs]   = useState(() => load(KEYS.EXPENSES, []))
  const [form,  setForm]  = useState(null)
  const [toast, setToast] = useState(null)
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))

  const persist = (data) => { setTxs(data); save(KEYS.EXPENSES, data) }

  const handleSave = () => {
    if (!form.amount || isNaN(form.amount)) return
    if (form._new) { const { _new, ...tx } = form; persist([{ ...tx, amount: parseFloat(tx.amount) }, ...txs]) }
    setForm(null)
    setToast({ message: 'Transaction saved!', type: 'success' })
  }

  const deleteTx = (id) => { persist(txs.filter(t => t.id !== id)) }

  // Filter for selected month
  const monthTxs   = txs.filter(t => t.date?.startsWith(month))
  const income     = monthTxs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expenses   = monthTxs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const balance    = income - expenses

  // Category breakdown for pie chart
  const catData = CATEGORIES.map((cat, i) => ({
    name: cat,
    value: monthTxs.filter(t => t.type === 'expense' && t.category === cat).reduce((s, t) => s + t.amount, 0),
    color: COLORS_PIE[i],
  })).filter(c => c.value > 0)

  return (
    <div className="p-5 sm:p-6 max-w-5xl mx-auto">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-5">
        <div>
          <h2 className="section-title">Expense Tracker</h2>
          <p className="text-xs text-gray-400 mt-0.5">Personal finance tracker — no bank data required.</p>
        </div>
        <div className="flex gap-2">
          <input type="month" value={month} onChange={e => setMonth(e.target.value)} className="input text-sm py-2 w-auto" />
          <button onClick={() => setForm({ ...emptyTx(), _new: true })} className="btn-primary text-sm">
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Income',   val: income,   color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-950',  icon: TrendingUp   },
          { label: 'Expenses', val: expenses,  color: 'text-red-600',   bg: 'bg-red-50 dark:bg-red-950',      icon: TrendingDown },
          { label: 'Balance',  val: balance,   color: balance >= 0 ? 'text-blue-600' : 'text-red-600', bg: 'bg-blue-50 dark:bg-blue-950', icon: Wallet },
        ].map(c => (
          <div key={c.label} className={`${c.bg} rounded-2xl p-4`}>
            <div className="flex items-center gap-2 mb-1">
              <c.icon className={`w-4 h-4 ${c.color}`} />
              <p className="text-xs text-gray-500">{c.label}</p>
            </div>
            <p className={`text-xl font-bold ${c.color}`}>₹{Math.abs(c.val).toLocaleString('en-IN')}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Pie chart */}
        {catData.length > 0 && (
          <div className="card p-4">
            <h3 className="section-title mb-3">Spending by Category</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={catData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {catData.map((c, i) => <Cell key={i} fill={c.color} />)}
                </Pie>
                <Tooltip formatter={v => `₹${v.toLocaleString('en-IN')}`} />
                <Legend iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Transactions list */}
        <div className="card p-4">
          <h3 className="section-title mb-3">Transactions</h3>
          {monthTxs.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No transactions this month.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {monthTxs.sort((a, b) => new Date(b.date) - new Date(a.date)).map(tx => (
                <div key={tx.id} className="flex items-center gap-3 p-2.5 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{tx.description || tx.category}</p>
                    <p className="text-xs text-gray-400">{tx.category} • {tx.date}</p>
                  </div>
                  <span className={`text-sm font-bold ${tx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                  </span>
                  <button onClick={() => deleteTx(tx.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add modal */}
      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="card w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 dark:text-white">Add Transaction</h3>
              <button onClick={() => setForm(null)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {['expense','income'].map(t => (
                  <button key={t} onClick={() => setForm(f => ({ ...f, type: t }))}
                    className={`py-2 rounded-xl text-sm font-medium transition-colors capitalize ${form.type === t ? (t === 'income' ? 'bg-green-600 text-white' : 'bg-red-500 text-white') : 'btn-secondary'}`}>
                    {t}
                  </button>
                ))}
              </div>
              <div><label className="label">Amount (₹) *</label>
                <input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} className="input" placeholder="0.00" /></div>
              <div><label className="label">Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="input">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="label">Description</label>
                <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input" placeholder="What was this for?" /></div>
              <div><label className="label">Date</label>
                <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} className="input" /></div>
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

export default Expenses
