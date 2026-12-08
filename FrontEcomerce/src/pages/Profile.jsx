import { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001'

const getAvatarSrc = (user, size = 100) => {
  if (!user?.avatar) return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6c63ff&color=fff&size=${size}`
  if (user.avatar.startsWith('https://lh3.googleusercontent.com'))
    return `${API_BASE}/api/auth/avatar-proxy?url=${encodeURIComponent(user.avatar)}`
  if (user.avatar.startsWith('http')) return user.avatar
  return `${API_BASE}${user.avatar}`
}

export default function Profile() {
  const { auth, setAuthData } = useAuth()
  const user = auth?.user
  const fileRef = useRef()

  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', password: '', newPassword: '' })
  const [msg, setMsg] = useState({ text: '', type: '' })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submitProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMsg({ text: '', type: '' })
    try {
      const payload = { name: form.name, email: form.email }
      if (form.newPassword) { payload.password = form.password; payload.newPassword = form.newPassword }
      const { data } = await api.put('/auth/profile', payload)
      setAuthData(data)
      setMsg({ text: 'Profile updated successfully!', type: 'success' })
      setForm((f) => ({ ...f, password: '', newPassword: '' }))
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Update failed', type: 'danger' })
    } finally {
      setSaving(false)
    }
  }

  const uploadAvatar = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    setMsg({ text: '', type: '' })
    try {
      const fd = new FormData()
      fd.append('avatar', file)
      const { data } = await api.post('/auth/avatar', fd)
      setAuthData(data)
      setMsg({ text: 'Photo updated!', type: 'success' })
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Upload failed', type: 'danger' })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="profile-wrapper">
      <div className="page-heading">
        <p className="eyebrow">Account</p>
        <h1>My Profile</h1>
        <p>Manage your personal information and password.</p>
      </div>

      <div className="profile-card">
        {msg.text && (
          <div className={`alert alert-${msg.type} py-2 px-3 mb-4`} style={{ borderRadius: 10, fontSize: '0.875rem' }}>
            {msg.text}
          </div>
        )}

        {/* Avatar */}
        <div className="text-center mb-4">
          <div className="profile-avatar-wrap" onClick={() => fileRef.current.click()}>
            <img
              src={getAvatarSrc(user)}
              alt={user?.name}
              onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6c63ff&color=fff&size=100` }}
            />
            <div className="profile-avatar-overlay">
              {uploading ? '…' : '📷 Change'}
            </div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="d-none" onChange={uploadAvatar} />
          <p className="text-muted mt-2 mb-0" style={{ fontSize: '0.8rem' }}>Click to change photo</p>
        </div>

        <form onSubmit={submitProfile}>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold" style={{ fontSize: '0.875rem' }}>Full name</label>
              <input name="name" className="form-control" value={form.name} onChange={handle} required style={{ borderRadius: 10 }} />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold" style={{ fontSize: '0.875rem' }}>Email</label>
              <input name="email" type="email" className="form-control" value={form.email} onChange={handle} required style={{ borderRadius: 10 }} />
            </div>
          </div>

          <hr className="my-4" />
          <p className="fw-semibold mb-3" style={{ fontSize: '0.9rem', color: '#374151' }}>Change Password</p>
          <p className="text-muted mb-3" style={{ fontSize: '0.8rem' }}>Leave blank to keep your current password</p>

          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label className="form-label fw-semibold" style={{ fontSize: '0.875rem' }}>Current password</label>
              <input name="password" type="password" className="form-control" value={form.password} onChange={handle} style={{ borderRadius: 10 }} />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold" style={{ fontSize: '0.875rem' }}>New password</label>
              <input name="newPassword" type="password" className="form-control" value={form.newPassword} onChange={handle} minLength={6} style={{ borderRadius: 10 }} />
            </div>
          </div>

          <button className="btn-auth" disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  )
}
