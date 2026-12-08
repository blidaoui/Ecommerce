import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import ListArticle from '../../components/Article/ListArticle'
import ListCategorie from '../../components/Categorie/ListCategorie'
import ListScategorie from '../../components/Scategorie/ListScategorie'

const TABS = [
  { key: 'articles', label: '📦 Articles', Component: ListArticle },
  { key: 'categories', label: '🗂 Catégories', Component: ListCategorie },
  { key: 'scategories', label: '📁 Sous-catégories', Component: ListScategorie },
]

export default function AdminDashboard() {
  const { auth, logout } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('articles')

  const handleLogout = () => { logout(); navigate('/login') }
  const Active = TABS.find((t) => t.key === tab).Component

  return (
    <div className="admin-wrapper">
      <div className="admin-header">
        <div>
          <h4>Admin Dashboard</h4>
          <p>Welcome back, {auth?.user?.name}</p>
        </div>
        <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', borderRadius: 8, border: 'none', fontWeight: 600 }} onClick={handleLogout}>
          Logout
        </button>
      </div>

      <ul className="nav admin-tabs">
        {TABS.map(({ key, label }) => (
          <li className="nav-item" key={key}>
            <button className={`nav-link ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
              {label}
            </button>
          </li>
        ))}
      </ul>

      <Active />
    </div>
  )
}
