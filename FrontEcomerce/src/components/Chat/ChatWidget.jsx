import { useState, useRef, useEffect } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'

const USER_SUGGESTIONS = ['Show articles', 'Categories', 'Low stock', 'Statistics', 'List brands']
const ADMIN_SUGGESTIONS = ['Show articles', 'Statistics', 'Low stock', 'Add article', 'Add category', 'Add subcategory']

function ChatMessage({ msg }) {
  const isBot = msg.role === 'bot'
  return (
    <div style={{ display: 'flex', justifyContent: isBot ? 'flex-start' : 'flex-end', marginBottom: '0.6rem' }}>
      {isBot && (
        <div style={{
          width: 28, height: 28, borderRadius: '50%', background: '#6c63ff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.75rem', color: '#fff', flexShrink: 0, marginRight: 8, marginTop: 2,
        }}>🤖</div>
      )}
      <div style={{
        maxWidth: '78%',
        background: isBot ? '#f3f2ff' : '#6c63ff',
        color: isBot ? '#1a1a2e' : '#fff',
        borderRadius: isBot ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
        padding: '0.55rem 0.85rem',
        fontSize: '0.85rem', lineHeight: 1.5,
        whiteSpace: 'pre-wrap', wordBreak: 'break-word',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
      }}>
        {msg.text}
      </div>
    </div>
  )
}

export default function ChatWidget() {
  const { auth } = useAuth()
  const isAdmin = auth?.user?.role === 'admin'
  const token = auth?.token

  const [open, setOpen] = useState(false)
  const [sessionId] = useState(() => Math.random().toString(36).slice(2))
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: isAdmin
        ? "👋 Hi Admin! I can help you manage the shop.\n\nYou can:\n• Consult articles, categories, stats\n• create article {json}\n• update article [id] {json}\n• delete article [id]\n• Same for categorie & scategorie\n\nType 'help' for more info."
        : "👋 Hi! I'm your shop assistant.\nAsk me about products, categories, stock or statistics!"
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text: msg }])
    setLoading(true)
    try {
      const { data } = await api.post('/chat', { message: msg, token, sessionId })
      setMessages((prev) => [...prev, { role: 'bot', text: data.reply }])
    } catch {
      setMessages((prev) => [...prev, { role: 'bot', text: '❌ Sorry, something went wrong.' }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  const suggestions = isAdmin ? ADMIN_SUGGESTIONS : USER_SUGGESTIONS

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 1000,
          width: 56, height: 56, borderRadius: '50%',
          background: 'linear-gradient(135deg, #6c63ff, #5a52e0)',
          border: 'none', color: '#fff', fontSize: '1.4rem',
          boxShadow: '0 4px 20px rgba(108,99,255,0.45)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        title="Chat with assistant"
      >
        {open ? '✕' : '💬'}
      </button>

      {/* Chat window */}
      {open && (
        <div style={{
          position: 'fixed', bottom: '5rem', right: '1.5rem', zIndex: 999,
          width: 'min(380px, calc(100vw - 2rem))',
          background: '#fff', borderRadius: 20,
          boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden', animation: 'chatIn 0.2s ease',
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #1a1a2e, #2d2b55)',
            padding: '1rem 1.25rem',
            display: 'flex', alignItems: 'center', gap: '0.75rem',
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', background: '#6c63ff',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
            }}>🤖</div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>
                Shop Assistant {isAdmin && <span style={{ background: '#6c63ff', borderRadius: 6, fontSize: '0.65rem', padding: '1px 6px', marginLeft: 4 }}>ADMIN</span>}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.75rem' }}>Powered by MCP</div>
            </div>
            <div style={{ marginLeft: 'auto', width: 8, height: 8, borderRadius: '50%', background: '#4ade80' }} />
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '1rem',
            maxHeight: 340, minHeight: 200, background: '#fafafa',
          }}>
            {messages.map((msg, i) => <ChatMessage key={i} msg={msg} />)}
            {loading && (
              <div style={{ display: 'flex', gap: 4, padding: '0.4rem 0.6rem' }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{
                    width: 7, height: 7, borderRadius: '50%', background: '#6c63ff',
                    animation: `bounce 1s ${i * 0.2}s infinite`,
                  }} />
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions */}
          {messages.length <= 2 && (
            <div style={{ padding: '0.5rem 1rem 0', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {suggestions.map((s) => (
                <button key={s} onClick={() => send(s)} style={{
                  background: '#f0f0ff', border: '1px solid #d4d0ff', borderRadius: 20,
                  color: '#6c63ff', fontSize: '0.75rem', fontWeight: 600,
                  padding: '0.25rem 0.65rem', cursor: 'pointer',
                }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Admin hint */}
          {isAdmin && (
            <div style={{ padding: '0.4rem 1rem 0', fontSize: '0.72rem', color: '#9ca3af' }}>
              💡 Admin: type **add article**, **add category**, **update article**, **delete article**
            </div>
          )}

          {/* Input */}
          <div style={{
            padding: '0.75rem 1rem', borderTop: '1px solid #f0f0f0',
            display: 'flex', gap: '0.5rem', alignItems: 'center',
          }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder={isAdmin ? 'Ask or manage data…' : 'Ask something…'}
              style={{
                flex: 1, border: '1.5px solid #e5e7eb', borderRadius: 12,
                padding: '0.5rem 0.85rem', fontSize: '0.875rem', outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => e.target.style.borderColor = '#6c63ff'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || loading}
              style={{
                width: 38, height: 38, borderRadius: '50%',
                background: input.trim() && !loading ? '#6c63ff' : '#e5e7eb',
                border: 'none', color: '#fff', fontSize: '1rem',
                cursor: input.trim() && !loading ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'background 0.2s', flexShrink: 0,
              }}
            >
              ➤
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes chatIn {
          from { opacity: 0; transform: translateY(12px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
    </>
  )
}
