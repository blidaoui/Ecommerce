import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001'

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>
)

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [sent, setSent] = useState(false)
  const [resending, setResending] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      setSent(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const resend = async () => {
    setResending(true)
    try {
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/auth/resend-verification`, { email: form.email })
    } finally {
      setResending(false)
    }
  }

  if (sent) return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📧</div>
        <h3>Check your email!</h3>
        <p className="auth-subtitle">We sent a verification link to <strong>{form.email}</strong></p>
        <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Click the link in the email to activate your account. Check your spam folder if you don't see it.</p>
        <button className="btn-auth mt-3" style={{ background: 'none', color: '#6c63ff', border: '1.5px solid #6c63ff' }} onClick={resend} disabled={resending}>
          {resending ? 'Sending…' : 'Resend email'}
        </button>
        <p className="auth-footer mt-3"><Link to="/login">Back to login</Link></p>
      </div>
    </div>
  )

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h3>Create account</h3>
        <p className="auth-subtitle">Join us today — it's free</p>

        {error && <div className="alert alert-danger py-2 px-3" style={{ borderRadius: 10, fontSize: '0.875rem' }}>{error}</div>}

        <a href={`${API_BASE}/api/auth/google`} className="btn-google">
          <GoogleIcon /> Sign up with Google
        </a>

        <div className="auth-divider">or register with email</div>

        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label">Full name</label>
            <input name="name" className="form-control" value={form.name} onChange={handle} placeholder="Jane Doe" required />
          </div>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input name="email" type="email" className="form-control" value={form.email} onChange={handle} placeholder="you@example.com" required />
          </div>
          <div className="mb-4">
            <label className="form-label">Password</label>
            <input name="password" type="password" className="form-control" value={form.password} onChange={handle} placeholder="Min. 6 characters" required minLength={6} />
          </div>
          <button className="btn-auth" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
