import { createContext, useContext, useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem('auth')
    return stored ? JSON.parse(stored) : null
  })

  const persist = (data) => {
    setAuth(data)
    if (data) localStorage.setItem('auth', JSON.stringify(data))
    else localStorage.removeItem('auth')
  }

  const login = async (email, password) => {
    const { data } = await axios.post(`${API}/auth/login`, { email, password })
    persist(data)
    return data
  }

  const register = async (name, email, password) => {
    const { data } = await axios.post(`${API}/auth/register`, { name, email, password })
    // Don't persist — user must verify email first
    return data
  }

  const logout = () => persist(null)

  const setAuthData = (data) => persist(data)

  return (
    <AuthContext.Provider value={{ auth, login, register, logout, setAuthData }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
