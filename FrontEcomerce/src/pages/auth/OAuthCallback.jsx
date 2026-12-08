import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function OAuthCallback() {
  const { setAuthData } = useAuth()
  const navigate = useNavigate()
  const handled = useRef(false)

  useEffect(() => {
    if (handled.current) return
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    const user = params.get('user')
    if (token && user) {
      handled.current = true
      try {
        setAuthData({ token, user: JSON.parse(decodeURIComponent(user)) })
        navigate('/', { replace: true })
      } catch (e) {
        navigate('/login?error=google', { replace: true })
      }
    } else {
      // No params means this is a stale render, just go home
      navigate('/', { replace: true })
    }
  }, [])

  return <div className="container mt-5 text-center">Connexion en cours…</div>
}
