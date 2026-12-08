// src/components/Auth.jsx
import { useState } from 'react'
import Icon from './Icon'
import * as api from '../api'
import './Auth.css'

function Auth({ onMasuk }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ username: '', name: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const hasil = mode === 'login'
        ? await api.login({ username: form.username.trim(), password: form.password })
        : await api.register({ username: form.username.trim(), name: form.name.trim(), password: form.password })
      onMasuk(hasil.token, hasil.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth">
      <div className="auth-brand">
        <img src="/logo.svg" alt="Logo Stockify" className="auth-logo" />
        <h1>Stockify</h1>
        <p className="auth-tag">Inventory Management System</p>
        <ul className="auth-points">
          <li><Icon name="box" size={16} /> Kelola produk &amp; kategori</li>
          <li><Icon name="in" size={16} /> Catat barang masuk &amp; keluar</li>
          <li><Icon name="chart" size={16} /> Pantau stok secara real-time</li>
          <li><Icon name="shield" size={16} /> Hak akses admin &amp; staff</li>
        </ul>
        <p className="auth-foot">Proyek belajar full-stack · React + Express + Neon PostgreSQL</p>
      </div>

      <form className="auth-card" onSubmit={submit}>
        <div className="auth-tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError('') }}>Login</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError('') }}>Register</button>
        </div>
        <h2>{mode === 'login' ? 'Selamat datang kembali' : 'Buat akun baru'}</h2>
        <p className="auth-sub">{mode === 'login' ? 'Masuk untuk mengelola persediaan gudang.' : 'Akun baru otomatis berperan sebagai staff.'}</p>

        {mode === 'register' && (
          <label>Nama Lengkap
            <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="cth: Rina Sari" />
          </label>
        )}
        <label>Username
          <input value={form.username} onChange={(e) => set('username', e.target.value)} placeholder="cth: habib" autoComplete="username" />
        </label>
        <label>Password
          <input type="password" value={form.password} onChange={(e) => set('password', e.target.value)}
            placeholder="Minimal 6 karakter" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
        </label>

        {error && <p className="form-error"><Icon name="alert" size={14} /> {error}</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>
          <Icon name="lock" size={15} /> {busy ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar & Masuk'}
        </button>

        <div className="auth-demo">
          <p><b>Akun demo</b></p>
          <p>admin: <code>habib</code> / <code>admin123</code></p>
          <p>staff: <code>rina</code> / <code>staff123</code></p>
        </div>
      </form>
    </div>
  )
}

export default Auth