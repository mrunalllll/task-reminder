/**
 * Notes.jsx — Google Keep-style notes with AI features.
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Pin, Trash2, Pencil, Bot, Grid, List, X, Save } from 'lucide-react'
import { load, save, KEYS } from '../../utils/storage'
import { genId, today }     from '../../utils/helpers'
import { askAI }            from '../../services/aiService'
import Toast                from '../../components/Toast'

const COLORS = [
  { bg: 'bg-white dark:bg-gray-800',       label: 'Default' },
  { bg: 'bg-yellow-50 dark:bg-yellow-950', label: 'Yellow'  },
  { bg: 'bg-blue-50 dark:bg-blue-950',     label: 'Blue'    },
  { bg: 'bg-green-50 dark:bg-green-950',   label: 'Green'   },
  { bg: 'bg-pink-50 dark:bg-pink-950',     label: 'Pink'    },
  { bg: 'bg-purple-50 dark:bg-purple-950', label: 'Purple'  },
]

const emptyNote = () => ({ id: genId(), title: '', content: '', color: 0, pinned: false, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })

const Notes = () => {
  const [notes,    setNotes]    = useState(() => load(KEYS.NOTES, []))
  const [search,   setSearch]   = useState('')
  const [gridView, setGridView] = useState(true)
  const [editing,  setEditing]  = useState(null)  // note being edited
  const [adding,   setAdding]   = useState(false)
  const [newNote,  setNewNote]  = useState(emptyNote())
  const [aiTarget, setAiTarget] = useState(null)  // note id for AI
  const [aiResult, setAiResult] = useState('')
  const [aiLoading,setAiLoading]= useState(false)
  const [toast,    setToast]    = useState(null)

  const persist = (updated) => { setNotes(updated); save(KEYS.NOTES, updated) }

  const saveNew = () => {
    if (!newNote.title && !newNote.content) { setAdding(false); return }
    persist([{ ...newNote }, ...notes])
    setAdding(false)
    setNewNote(emptyNote())
    setToast({ message: 'Note saved!', type: 'success' })
  }

  const saveEdit = () => {
    persist(notes.map(n => n.id === editing.id ? { ...editing, updatedAt: new Date().toISOString() } : n))
    setEditing(null)
    setToast({ message: 'Note updated!', type: 'success' })
  }

  const deleteNote = (id) => {
    persist(notes.filter(n => n.id !== id))
    setToast({ message: 'Note deleted.', type: 'success' })
  }

  const togglePin = (id) => {
    persist(notes.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n))
  }

  const handleAI = async (note, action) => {
    setAiTarget(note.id)
    setAiLoading(true)
    setAiResult('')
    try {
      const prompts = {
        summarize: `Summarize this note in 3-4 bullet points:\n\n${note.title}\n${note.content}`,
        questions: `Generate 5 revision questions from this note:\n\n${note.title}\n${note.content}`,
        mcq:       `Generate 5 MCQs from this note:\n\n${note.title}\n${note.content}`,
        explain:   `Explain this note in simple language:\n\n${note.title}\n${note.content}`,
      }
      const result = await askAI(prompts[action], 'notes')
      setAiResult(result)
    } catch (e) {
      setAiResult('Error: ' + e.message)
    } finally {
      setAiLoading(false)
    }
  }

  const saveAIAsNote = () => {
    if (!aiResult) return
    const n = { ...emptyNote(), title: 'AI Result', content: aiResult, color: 2 }
    persist([n, ...notes])
    setAiResult('')
    setAiTarget(null)
    setToast({ message: 'AI result saved as note!', type: 'success' })
  }

  const filtered = notes
    .filter(n => n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))

  const NoteCard = ({ note }) => (
    <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
      className={`${COLORS[note.color || 0].bg} rounded-2xl border border-gray-200 dark:border-gray-700 p-4 relative group shadow-sm`}>
      {/* Pin */}
      <button onClick={() => togglePin(note.id)}
        className={`absolute top-3 right-10 p-1 rounded-lg transition-opacity ${note.pinned ? 'opacity-100 text-blue-600' : 'opacity-0 group-hover:opacity-100 text-gray-400'}`}>
        <Pin className="w-3.5 h-3.5" />
      </button>
      {/* Delete */}
      <button onClick={() => deleteNote(note.id)}
        className="absolute top-3 right-3 p-1 rounded-lg opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all">
        <Trash2 className="w-3.5 h-3.5" />
      </button>

      <div onClick={() => setEditing({ ...note })} className="cursor-pointer">
        {note.title && <p className="font-semibold text-sm text-gray-900 dark:text-white mb-1 pr-10">{note.title}</p>}
        <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap line-clamp-6">{note.content}</p>
      </div>

      {/* AI actions */}
      <div className="mt-3 pt-2 border-t border-gray-100 dark:border-gray-700 flex flex-wrap gap-1">
        {['summarize','questions','mcq','explain'].map(a => (
          <button key={a} onClick={() => handleAI(note, a)}
            className="text-xs px-2 py-0.5 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors capitalize">
            {a}
          </button>
        ))}
      </div>
    </motion.div>
  )

  return (
    <div className="p-5 sm:p-6 max-w-6xl mx-auto">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search notes..." className="input pl-9" />
        </div>
        <div className="flex gap-2">
          <button onClick={() => setGridView(v => !v)} className="btn-secondary px-3">
            {gridView ? <List className="w-4 h-4" /> : <Grid className="w-4 h-4" />}
          </button>
          <button onClick={() => setAdding(true)} className="btn-primary"><Plus className="w-4 h-4" /> Add Note</button>
        </div>
      </div>

      {/* Add note panel */}
      <AnimatePresence>
        {adding && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="card p-4 mb-5">
            <input value={newNote.title} onChange={e => setNewNote(n => ({ ...n, title: e.target.value }))}
              placeholder="Title" className="input mb-2 font-semibold" />
            <textarea value={newNote.content} onChange={e => setNewNote(n => ({ ...n, content: e.target.value }))}
              placeholder="Take a note..." rows={4} className="input resize-none mb-3" />
            {/* Color picker */}
            <div className="flex gap-2 mb-3">
              {COLORS.map((c, i) => (
                <button key={i} onClick={() => setNewNote(n => ({ ...n, color: i }))}
                  className={`w-6 h-6 rounded-full border-2 ${c.bg} ${newNote.color === i ? 'border-blue-500 scale-110' : 'border-gray-300'} transition-transform`} />
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setAdding(false); setNewNote(emptyNote()) }} className="btn-secondary text-xs px-3 py-2"><X className="w-3.5 h-3.5" /> Cancel</button>
              <button onClick={saveNew} className="btn-primary text-xs px-3 py-2"><Save className="w-3.5 h-3.5" /> Save</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI result panel */}
      <AnimatePresence>
        {(aiLoading || aiResult) && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="card p-4 mb-5 border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2 mb-2">
              <Bot className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-semibold text-blue-700 dark:text-blue-400">AI Result</span>
              <button onClick={() => { setAiResult(''); setAiTarget(null) }} className="ml-auto text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>
            {aiLoading
              ? <div className="flex gap-1">{[0,1,2].map(i => <span key={i} className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>
              : (
                <>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{aiResult}</p>
                  <button onClick={saveAIAsNote} className="mt-3 btn-secondary text-xs px-3 py-1.5"><Save className="w-3.5 h-3.5" /> Save as Note</button>
                </>
              )
            }
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notes grid/list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <StickyNote className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No notes yet. Click "Add Note" to start.</p>
        </div>
      ) : (
        <div className={gridView
          ? 'columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-3 space-y-3'
          : 'space-y-3 max-w-2xl'}>
          {filtered.map(n => <NoteCard key={n.id} note={n} />)}
        </div>
      )}

      {/* Edit modal */}
      <AnimatePresence>
        {editing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className={`${COLORS[editing.color || 0].bg} rounded-2xl shadow-2xl w-full max-w-lg p-6`}>
              <input value={editing.title} onChange={e => setEditing(n => ({ ...n, title: e.target.value }))}
                placeholder="Title" className="input mb-3 font-semibold text-base" />
              <textarea value={editing.content} onChange={e => setEditing(n => ({ ...n, content: e.target.value }))}
                rows={8} className="input resize-none mb-3" />
              <div className="flex gap-2 mb-4">
                {COLORS.map((c, i) => (
                  <button key={i} onClick={() => setEditing(n => ({ ...n, color: i }))}
                    className={`w-6 h-6 rounded-full border-2 ${c.bg} ${editing.color === i ? 'border-blue-500 scale-110' : 'border-gray-300'} transition-transform`} />
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditing(null)} className="btn-secondary flex-1"><X className="w-4 h-4" /> Cancel</button>
                <button onClick={saveEdit} className="btn-primary flex-1"><Save className="w-4 h-4" /> Save</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Fix missing import
import { StickyNote } from 'lucide-react'

export default Notes
