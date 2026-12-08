import Container from 'react-bootstrap/Container'
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001'

const getAvatarSrc = (user) => {
  if (!user?.avatar) return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6c63ff&color=fff&size=32`
  if (user.avatar.startsWith('https://lh3.googleusercontent.com'))
    return `${API_BASE}/api/auth/avatar-proxy?url=${encodeURIComponent(user.avatar)}`
  if (user.avatar.startsWith('http')) return user.avatar
  return `${API_BASE}${user.avatar}`
}

function Menu() {
  const { auth, logout } = useAuth()
  const navigate = useNavigate()
  const user = auth?.user

  const handleLogout = () => { logout(); navigate('/login') }
  const fallbackAvatar = (e) => {
    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6c63ff&color=fff&size=32`
  }

  return (
    <Navbar expand="lg" className="site-navbar">
      <Container fluid>
        <Navbar.Brand as={Link} to="/" className="site-brand">
          Shop<span>Zone</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="site-navigation" />
        <Navbar.Collapse id="site-navigation">
          <Nav className="ms-auto align-items-center gap-1">
            <Nav.Link as={NavLink} to="/">Boutique</Nav.Link>
            {user?.role === 'admin' && (
              <Nav.Link as={NavLink} to="/admin">Dashboard</Nav.Link>
            )}
            {user ? (
              <>
                <Nav.Link as={NavLink} to="/profile" className="d-flex align-items-center gap-2">
                  <img
                    src={getAvatarSrc(user)}
                    alt={user.name}
                    onError={fallbackAvatar}
                    className="rounded-circle"
                    style={{ width: 30, height: 30, objectFit: 'cover', border: '2px solid rgba(108,99,255,0.5)' }}
                  />
                  <span style={{ fontSize: '0.875rem' }}>{user.name}</span>
                </Nav.Link>
                <button
                  className="btn btn-sm ms-1"
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, fontWeight: 600, fontSize: '0.85rem' }}
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">Login</Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/register"
                  style={{ background: '#6c63ff', color: '#fff !important', borderRadius: 8, padding: '0.35rem 1rem !important', fontWeight: 600 }}
                >
                  Register
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

export default Menu
