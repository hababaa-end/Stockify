// src/components/Auth.jsx
import { useState } from 'react'
import Icon from './Icon'
import StockMeter from './StockMeter'
import * as api from '../api'
import './Auth.css'

function Auth({ onMasuk, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ username: '', name: '', password: '' })
  const [showPw, setShowPw] = useState(false)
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

  const fillDemo = (username, password) => {
    setMode('login')
    setForm({ username, name: '', password })
    setError('')
  }

  return (
    <div className="auth">
      <div className="auth-brand">
        <div className="auth-brand-top">
          <img src="/logo.svg" alt="Logo Stockify" className="auth-logo" />
          <span className="auth-brand-name">Stockify</span>
          <span className="auth-brand-badge">Warehouse OS</span>
        </div>

        <div className="auth-hero">
          <h1>
            Kendalikan stok gudang dengan <span>presisi</span>.
          </h1>
          <p className="auth-tag">
            Pantau barang masuk, barang keluar, ambang stok minimum, dan valuasi persediaan secara real-time dalam satu ruang kerja minimalis.
          </p>

          <div className="auth-preview" aria-hidden="true">
            <div className="auth-preview-head">
              <span>LIVE INVENTORY TELEMETRY</span>
              <span className="auth-live-pill"><i /> Sinkron</span>
            </div>
            <div className="auth-preview-rows">
              <div className="auth-preview-row">
                <div className="auth-preview-item">
                  <span className="auth-preview-ico"><Icon name="monitor" size={16} /></span>
                  <div>
                    <b>Mouse Wireless M185</b>
                    <small>ELK-001 · Elektronik</small>
                  </div>
                </div>
                <div className="auth-preview-right">
                  <StockMeter stock={24} minStock={10} segments={8} compact />
                  <span className="auth-preview-qty">24 pcs</span>
                </div>
              </div>
              <div className="auth-preview-row">
                <div className="auth-preview-item">
                  <span className="auth-preview-ico" style={{ background: 'rgba(245, 158, 11, 0.16)', color: '#fbbf24' }}>
                    <Icon name="package" size={16} />
                  </span>
                  <div>
                    <b>Bubble Wrap 50m</b>
                    <small>PKG-003 · Kemasan</small>
                  </div>
                </div>
                <div className="auth-preview-right">
                  <StockMeter stock={8} minStock={6} segments={8} compact />
                  <span className="auth-preview-qty">8 roll</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ul className="auth-points">
          <li><Icon name="package" size={15} /> Katalog &amp; SKU terstruktur</li>
          <li><Icon name="repeat" size={15} /> Audit barang masuk &amp; keluar</li>
          <li><Icon name="shield" size={15} /> Kontrol peran admin &amp; staff</li>
        </ul>
      </div>

      <div className="auth-right">
        <button
          type="button"
          className="topbar-icon-btn auth-theme-btn"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
          aria-label={theme === 'dark' ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
        </button>

        <form className="auth-card" onSubmit={submit}>
          <div className="auth-tabs">
            <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError('') }}>
              Masuk
            </button>
            <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError('') }}>
              Daftar
            </button>
          </div>

          <h2>{mode === 'login' ? 'Selamat datang kembali' : 'Buat akun baru'}</h2>
          <p className="auth-sub">
            {mode === 'login' ? 'Masuk untuk mengakses dashboard gudang Stockify.' : 'Akun baru otomatis terdaftar sebagai staff operasional.'}
          </p>

          {mode === 'register' && (
            <label>
              Nama Lengkap
              <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="cth: Rina Sari" />
            </label>
          )}
          <label>
            Username
            <input value={form.username} onChange={(e) => set('username', e.target.value)} placeholder="cth: habib" autoComplete="username" />
          </label>
          <label>
            Password
            <div className="pw-wrap">
              <input
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                placeholder="Minimal 6 karakter"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                className="pw-toggle"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? 'Sembunyikan password' : 'Lihat password'}
              >
                <Icon name={showPw ? 'eyeOff' : 'eye'} size={16} />
              </button>
            </div>
          </label>

          {error && <p className="form-error"><Icon name="alert" size={14} /> {error}</p>}

          <button className="btn btn-accent btn-block" disabled={busy}>
            <Icon name="lock" size={15} /> {busy ? 'Memproses...' : mode === 'login' ? 'Masuk ke Dashboard' : 'Daftar & Masuk'}
          </button>

          <div className="auth-demo">
            <p className="auth-demo-title">Isi cepat akun demo</p>
            <div className="auth-demo-grid">
              <button type="button" className="demo-btn" onClick={() => fillDemo('habib', 'admin123')}>
                <strong><Icon name="shield" size={13} /> Admin</strong>
                <span>habib / admin123</span>
              </button>
              <button type="button" className="demo-btn" onClick={() => fillDemo('rina', 'staff123')}>
                <strong><Icon name="users" size={13} /> Staff</strong>
                <span>rina / staff123</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Auth
