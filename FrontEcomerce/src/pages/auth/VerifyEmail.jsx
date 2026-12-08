import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState('loading') // loading | success | error
  const [message, setMessage] = useState('')

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) { setStatus('error'); setMessage('Invalid verification link.'); return }

    axios.get(`${API}/auth/verify/${token}`)
      .then(({ data }) => { setStatus('success'); setMessage(data.message) })
      .catch((err) => { setStatus('error'); setMessage(err.response?.data?.message || 'Verification failed.') })
  }, [])

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        {status === 'loading' && (
          <>
            <div className="spinner-border mb-3" style={{ color: '#6c63ff' }} />
            <p style={{ color: '#6b7280' }}>Verifying your email…</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
            <h3>Email Verified!</h3>
            <p className="auth-subtitle">{message}</p>
            <Link to="/login" className="btn-auth" style={{ display: 'block', textDecoration: 'none', marginTop: '1rem' }}>
              Go to Login
            </Link>
          </>
        )}
        {status === 'error' && (
          <>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❌</div>
            <h3>Verification Failed</h3>
            <p className="auth-subtitle" style={{ color: '#dc2626' }}>{message}</p>
            <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>The link may have expired. Register again or request a new link.</p>
            <Link to="/register" className="btn-auth" style={{ display: 'block', textDecoration: 'none', marginTop: '1rem' }}>
              Back to Register
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
