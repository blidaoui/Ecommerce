import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import './App.css'
import Menu from './components/NavBar/Menu'
import AdminRoute from './components/PrivateRoute/AdminRoute'
import { AuthProvider } from './context/AuthContext'
import AdminDashboard from './pages/admin/AdminDashboard'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import OAuthCallback from './pages/auth/OAuthCallback'
import VerifyEmail from './pages/auth/VerifyEmail'
import Profile from './pages/Profile'
import ChatWidget from './components/Chat/ChatWidget'
import ListArticleClient from './components/ArticleClient/ListArticleClient'

const AUTH_PATHS = ['/login', '/register', '/oauth', '/verify-email']

function Layout() {
  const { pathname } = useLocation()
  const isAuth = AUTH_PATHS.includes(pathname)

  return (
    <div className="app">
      <Menu />
      {isAuth ? (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/oauth" element={<OAuthCallback />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
        </Routes>
      ) : (
        <main className="page-content">
          <Routes>
            <Route path="/" element={<ListArticleClient />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      )}
      <ChatWidget />
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <Layout />
    </AuthProvider>
  )
}

export default App
