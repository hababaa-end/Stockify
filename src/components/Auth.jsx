// src/components/Auth.jsx — Plain Copy, Theme-Adaptive Split, Real Stock Ledger Preview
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
      <div className="auth-left">
        <div className="auth-brand-top">
          <img src="/logo.svg" alt="Stockify" className="auth-logo" />
          <span className="auth-brand-name">Stockify</span>
        </div>

        <div className="auth-hero">
          <h1>Catat stok masuk, keluar, dan batas minimum gudang</h1>
          <p className="auth-tag">
            Satu ruang kerja untuk melacak ketersediaan barang, pergerakan harian, dan nilai persediaan bersama tim gudang.
          </p>

          <div className="auth-ledger" aria-hidden="true">
            <div className="auth-ledger-head">
              <span>Contoh posisi stok</span>
              <span>Stok / batas min</span>
            </div>
            <div className="auth-ledger-row">
              <div>
                <b>Mouse Wireless Logitech M185</b>
                <small>ELK-001 · Elektronik</small>
              </div>
              <StockMeter stock={24} minStock={10} compact />
              <span className="auth-ledger-qty">24 pcs</span>
            </div>
            <div className="auth-ledger-row">
              <div>
                <b>Spidol Whiteboard Snowman</b>
                <small>ATK-004 · Alat Tulis Kantor</small>
              </div>
              <StockMeter stock={6} minStock={12} compact />
              <span className="auth-ledger-qty">6 pcs</span>
            </div>
            <div className="auth-ledger-row">
              <div>
                <b>Kardus 40×30×30 cm</b>
                <small>PKG-001 · Kemasan</small>
              </div>
              <StockMeter stock={120} minStock={40} compact />
              <span className="auth-ledger-qty">120 pcs</span>
            </div>
          </div>
        </div>

        <p className="auth-foot">Stockify · Sistem persediaan dan audit stok</p>
      </div>

      <div className="auth-right">
        <button
          type="button"
          className="ctrl-icon-btn auth-theme-btn"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
          aria-label={theme === 'dark' ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
        </button>

        <form className="auth-card" onSubmit={submit}>
          <div className="auth-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError('') }}>
              Masuk
            </button>
            <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError('') }}>
              Daftar
            </button>
          </div>

          <h2>{mode === 'login' ? 'Masuk ke Stockify' : 'Buat akun baru'}</h2>
          <p className="auth-sub">
            {mode === 'login' ? 'Gunakan akun admin atau staff untuk membuka persediaan' : 'Akun baru otomatis terdaftar sebagai staff'}
          </p>

          {mode === 'register' && (
            <label>
              Nama lengkap
              <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Rina Sari" />
            </label>
          )}
          <label>
            Username
            <input value={form.username} onChange={(e) => set('username', e.target.value)} placeholder="habib" autoComplete="username" />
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

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar dan masuk'}
          </button>

          <div className="auth-demo">
            <p className="auth-demo-title">Akun contoh (klik untuk isi otomatis)</p>
            <div className="auth-demo-grid">
              <button type="button" className="demo-btn" onClick={() => fillDemo('habib', 'admin123')}>
                <strong>Admin</strong>
                <span>habib / admin123</span>
              </button>
              <button type="button" className="demo-btn" onClick={() => fillDemo('rina', 'staff123')}>
                <strong>Staff</strong>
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
