/**
 * AIAssistant.jsx
 * ----------------
 * ChatGPT-style AI chat powered by Google Gemini (via Netlify Function).
 */

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence }     from 'framer-motion'
import {
  Send, Bot, User, Trash2, Copy, RefreshCw,
  Sparkles, BookOpen, Code, FlaskConical,
  Briefcase, CheckSquare, MessageSquare
} from 'lucide-react'
import { askAI }         from '../../services/aiService'
import { load, save, KEYS } from '../../utils/storage'
import { genId }         from '../../utils/helpers'

const MODES = [
  { id: 'chat',    label: 'General',   icon: MessageSquare, color: 'bg-blue-100 text-blue-700'   },
  { id: 'study',   label: 'Study',     icon: BookOpen,      color: 'bg-green-100 text-green-700'  },
  { id: 'coding',  label: 'Coding',    icon: Code,          color: 'bg-purple-100 text-purple-700' },
  { id: 'exam',    label: 'Exam Prep', icon: FlaskConical,  color: 'bg-orange-100 text-orange-700' },
  { id: 'viva',    label: 'Viva',      icon: Sparkles,      color: 'bg-pink-100 text-pink-700'    },
  { id: 'career',  label: 'Career',    icon: Briefcase,     color: 'bg-yellow-100 text-yellow-700' },
  { id: 'tasks',   label: 'Planning',  icon: CheckSquare,   color: 'bg-teal-100 text-teal-700'    },
]

const SUGGESTIONS = [
  'Explain polymorphism in OOP with an example.',
  'Generate 5 MCQs on Operating Systems.',
  'Write a simple React hook example.',
  'Prepare 10 viva questions on DBMS.',
  'Create a weekly study plan for my exams.',
  'What skills should I learn for a web dev job?',
  'Debug: why does useEffect run twice in React?',
  'Summarize the concept of Big O notation.',
]

// Typing animation dots
const TypingDots = () => (
  <div className="flex gap-1 items-center h-5">
    {[0, 1, 2].map(i => (
      <span key={i} className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
        style={{ animationDelay: `${i * 0.15}s`, animationDuration: '0.9s' }} />
    ))}
  </div>
)

// Format AI markdown-ish text
const FormattedText = ({ text }) => {
  const lines = text.split('\n')
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (line.startsWith('**') && line.endsWith('**'))
          return <p key={i} className="font-bold">{line.slice(2, -2)}</p>
        if (line.startsWith('## '))
          return <p key={i} className="font-bold text-base mt-2">{line.slice(3)}</p>
        if (line.startsWith('# '))
          return <p key={i} className="font-bold text-lg mt-2">{line.slice(2)}</p>
        if (line.match(/^(\d+)\.\s/))
          return <p key={i} className="pl-2">{line}</p>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <p key={i} className="pl-2">• {line.slice(2)}</p>
        if (line.startsWith('```'))
          return null
        if (line.trim() === '') return <div key={i} className="h-1" />
        // Bold inline **text**
        const boldParts = line.split(/\*\*(.*?)\*\*/g)
        if (boldParts.length > 1) {
          return (
            <p key={i}>
              {boldParts.map((p, j) =>
                j % 2 === 1 ? <strong key={j}>{p}</strong> : p
              )}
            </p>
          )
        }
        return <p key={i}>{line}</p>
      })}
    </div>
  )
}

const AIAssistant = () => {
  const [messages, setMessages] = useState(() => load(KEYS.AI_HISTORY, []))
  const [input,    setInput]    = useState('')
  const [mode,     setMode]     = useState('chat')
  const [loading,  setLoading]  = useState(false)
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  // Scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // Save history
  useEffect(() => {
    save(KEYS.AI_HISTORY, messages.slice(-50)) // keep last 50 messages
  }, [messages])

  const send = async (text) => {
    const prompt = (text || input).trim()
    if (!prompt) return

    const userMsg = { id: genId(), role: 'user', text: prompt, time: new Date().toISOString() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const response = await askAI(prompt, mode)
      const aiMsg    = { id: genId(), role: 'ai', text: response, time: new Date().toISOString(), mode }
      setMessages(prev => [...prev, aiMsg])
    } catch (err) {
      const errMsg = { id: genId(), role: 'error', text: err.message, time: new Date().toISOString() }
      setMessages(prev => [...prev, errMsg])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const regenerate = async () => {
    const lastUser = [...messages].reverse().find(m => m.role === 'user')
    if (!lastUser) return
    // Remove last AI message
    setMessages(prev => {
      const idx = [...prev].reverse().findIndex(m => m.role === 'ai' || m.role === 'error')
      if (idx === -1) return prev
      return prev.slice(0, prev.length - 1 - idx).concat(prev.slice(prev.length - idx))
    })
    await send(lastUser.text)
  }

  const copyText = (text) => navigator.clipboard.writeText(text)

  const clearChat = () => {
    setMessages([])
    save(KEYS.AI_HISTORY, [])
  }

  return (
    <div className="flex flex-col h-[calc(100vh-57px)]">
      {/* Mode selector */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 py-2 flex gap-2 overflow-x-auto flex-shrink-0">
        {MODES.map(m => {
          const Icon = m.icon
          return (
            <button key={m.id} onClick={() => setMode(m.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all
                ${mode === m.id ? m.color + ' ring-2 ring-offset-1 ring-blue-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
              <Icon className="w-3.5 h-3.5" />{m.label}
            </button>
          )
        })}
        <button onClick={clearChat} className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors whitespace-nowrap">
          <Trash2 className="w-3.5 h-3.5" /> Clear
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <div className="w-14 h-14 bg-blue-100 dark:bg-blue-950 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Bot className="w-7 h-7 text-blue-600" />
            </div>
            <h3 className="font-bold text-gray-800 dark:text-white mb-1">CampusTask AI</h3>
            <p className="text-sm text-gray-500 mb-6">Your personal study assistant. Ask anything!</p>
            {/* Suggested questions */}
            <div className="grid sm:grid-cols-2 gap-2 max-w-xl mx-auto">
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => send(s)}
                  className="text-left text-xs p-3 bg-gray-100 dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-950 rounded-xl text-gray-700 dark:text-gray-300 transition-colors">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map(msg => (
            <motion.div key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-1
                ${msg.role === 'user' ? 'bg-blue-600' : msg.role === 'error' ? 'bg-red-100' : 'bg-gray-100 dark:bg-gray-800'}`}>
                {msg.role === 'user'
                  ? <User className="w-4 h-4 text-white" />
                  : <Bot className={`w-4 h-4 ${msg.role === 'error' ? 'text-red-500' : 'text-blue-600'}`} />
                }
              </div>

              {/* Bubble */}
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm relative group
                ${msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-sm'
                  : msg.role === 'error'
                  ? 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400 rounded-tl-sm'
                  : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-tl-sm'
                }`}>
                {msg.role === 'ai'
                  ? <FormattedText text={msg.text} />
                  : <p className="whitespace-pre-wrap">{msg.text}</p>
                }

                {/* Copy button for AI messages */}
                {msg.role === 'ai' && (
                  <button onClick={() => copyText(msg.text)}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-all">
                    <Copy className="w-3 h-3 text-gray-400" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {loading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
              <Bot className="w-4 h-4 text-blue-600" />
            </div>
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl rounded-tl-sm px-4 py-3">
              <TypingDots />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 flex-shrink-0">
        {/* Regenerate */}
        {messages.some(m => m.role === 'ai') && !loading && (
          <button onClick={regenerate}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-2 transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> Regenerate last response
          </button>
        )}

        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            placeholder="Ask anything... (Enter to send, Shift+Enter for new line)"
            rows={2}
            className="input flex-1 resize-none"
            disabled={loading}
          />
          <button onClick={() => send()} disabled={loading || !input.trim()}
            className="btn-primary px-4 self-end">
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1.5">
          Mode: <span className="font-medium">{MODES.find(m => m.id === mode)?.label}</span> • Powered by Google Gemini
        </p>
      </div>
    </div>
  )
}

export default AIAssistant
