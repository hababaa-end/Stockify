// src/App.jsx — Quiet Chrome Shell (240px Sidebar + Clean 56px Page Header)
import { useEffect, useRef, useState } from 'react'
import Icon from './components/Icon'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Products from './components/Products'
import Categories from './components/Categories'
import StockForm from './components/StockForm'
import History from './components/History'
import Users from './components/Users'
import Auth from './components/Auth'
import Reports from './components/Reports'
import * as api from './api'
import { statusStok } from './utils'
import './App.css'
import './loading.css'

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  produk: 'Produk',
  kategori: 'Kategori',
  masuk: 'Stock In',
  keluar: 'Stock Out',
  riwayat: 'Riwayat',
  laporan: 'Laporan',
  pengguna: 'Pengguna',
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('stockify_theme')
    if (saved === 'dark' || saved === 'light') return saved
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark'
  } catch {
    // ignore storage errors
  }
  return 'light'
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme)
  const [page, setPage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [status, setStatus] = useState('loading')
  const [errorMsg, setErrorMsg] = useState('')
  const [reload, setReload] = useState(0)
  const [session, setSession] = useState(null)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [transactions, setTransactions] = useState([])
  const [toast, setToast] = useState(null)

  const [productFilterPreset, setProductFilterPreset] = useState(null)
  const [stockPresetProductId, setStockPresetProductId] = useState('')
  const userMenuRef = useRef(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try { localStorage.setItem('stockify_theme', theme) } catch { /* ignore */ }
  }, [theme])

  useEffect(() => {
    if (!userMenuOpen) return
    const onOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false)
    }
    const onEsc = (e) => { if (e.key === 'Escape') setUserMenuOpen(false) }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('keydown', onEsc)
    }
  }, [userMenuOpen])

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  useEffect(() => {
    let hidup = true
    if (!api.getToken()) {
      setStatus('auth')
      return
    }
    setStatus('loading')
    setErrorMsg('')
    ;(async () => {
      try {
        const [user, p, c, t] = await Promise.all([api.me(), api.getProducts(), api.getCategories(), api.getTransactions()])
        if (!hidup) return
        setSession({ user })
        setProducts(p)
        setCategories(c)
        setTransactions(t)
        setStatus('ready')
      } catch (e) {
        if (!hidup) return
        if (e.status === 401) {
          api.setToken(null)
          setSession(null)
          setStatus('auth')
        } else {
          setErrorMsg(e.message)
          setStatus('error')
        }
      }
    })()
    return () => { hidup = false }
  }, [reload])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(t)
  }, [toast])

  const showToast = (msg, type = 'success', undo = null) => setToast({ id: Date.now(), msg, type, undo })
  const navigate = (p, opts = null) => {
    if (p === 'produk' && opts) {
      setProductFilterPreset({ key: Date.now(), ...opts })
    } else if (p === 'produk') {
      setProductFilterPreset(null)
    }
    if ((p === 'masuk' || p === 'keluar') && opts?.productId) {
      setStockPresetProductId(opts.productId)
    } else if (p === 'masuk' || p === 'keluar') {
      setStockPresetProductId('')
    }
    setPage(p)
    setSidebarOpen(false)
    setUserMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const muatUlang = () => setReload((n) => n + 1)

  const masuk = (token, user) => {
    api.setToken(token)
    setSession({ user })
    setPage('dashboard')
    muatUlang()
    showToast(`Masuk sebagai ${user.name}`)
  }

  const keluar = () => {
    setUserMenuOpen(false)
    api.setToken(null)
    setSession(null)
    setProducts([])
    setCategories([])
    setTransactions([])
    setStatus('auth')
    setPage('dashboard')
  }

  const simpanProduk = async (data, id) => {
    if (id) {
      const p = await api.updateProduct(id, data)
      setProducts((prev) => prev.map((x) => (x.id === id ? p : x)))
      showToast('Produk diperbarui')
    } else {
      const p = await api.createProduct(data)
      setProducts((prev) => [p, ...prev])
      showToast('Produk ditambahkan')
    }
  }

  const hapusProduk = async (ids) => {
    try {
      const removed = products.filter((p) => ids.includes(p.id))
      for (const id of ids) await api.deleteProduct(id)
      setProducts((prev) => prev.filter((p) => !ids.includes(p.id)))
      showToast(`${removed.length} produk dihapus`, 'info', async () => {
        for (const p of removed) await api.createProduct(p)
        setProducts((prev) => [...removed, ...prev])
        showToast('Produk dikembalikan')
      })
    } catch (e) {
      showToast(e.message, 'error')
    }
  }

  const simpanKategori = async (data, id) => {
    if (id) {
      const c = await api.updateCategory(id, data)
      setCategories((prev) => prev.map((x) => (x.id === id ? c : x)))
      showToast('Kategori diperbarui')
    } else {
      const c = await api.createCategory(data)
      setCategories((prev) => [...prev, c])
      showToast('Kategori ditambahkan')
    }
  }

  const hapusKategori = async (id) => {
    try {
      await api.deleteCategory(id)
      setCategories((prev) => prev.filter((c) => c.id !== id))
      showToast('Kategori dihapus')
    } catch (e) {
      showToast(e.message, 'error')
    }
  }

  const catatTransaksi = async ({ type, productId, qty, note }) => {
    try {
      const hasil = await api.createTransaction({ type, productId, qty, note })
      setProducts((prev) => prev.map((x) => (x.id === productId ? hasil.produk : x)))
      setTransactions((prev) => [hasil.transaksi, ...prev])
      showToast(type === 'in' ? `+${qty} ${hasil.produk.name} masuk` : `−${qty} ${hasil.produk.name} keluar`)
      return null
    } catch (e) {
      return e.message
    }
  }

  const resetDemo = async () => {
    setUserMenuOpen(false)
    if (!window.confirm('Reset semua data di database ke contoh awal? Data yang kamu buat akan hilang.')) return
    try {
      await api.resetDemo()
      muatUlang()
      showToast('Data contoh dikembalikan', 'info')
    } catch (e) {
      showToast(e.message, 'error')
    }
  }

  if (status === 'auth') return <Auth onMasuk={masuk} theme={theme} onToggleTheme={toggleTheme} />

  const isAdmin = session?.user?.role === 'admin'
  const alertCount = products.filter((p) => statusStok(p) !== 'aman').length
  const inisial = (session?.user?.name || '?').charAt(0).toUpperCase()
  const pageTitle = PAGE_TITLES[page] || 'Dashboard'

  return (
    <div className="app">
      <Sidebar
        page={page}
        onNavigate={navigate}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        alertCount={alertCount}
        isAdmin={isAdmin}
      />
      {sidebarOpen && <div className="scrim scrim-nav" onClick={() => setSidebarOpen(false)} />}

      <div className="main">
        <header className="page-header">
          <div className="header-left">
            <button type="button" className="hamburger" onClick={() => setSidebarOpen(true)} aria-label="Buka menu">
              <Icon name="menu" size={18} />
            </button>
            <h1 className="page-title">{pageTitle}</h1>
          </div>

          <div className="header-right">
            <button
              type="button"
              className="ctrl-icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
              aria-label={theme === 'dark' ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
            </button>

            <button
              type="button"
              className="ctrl-icon-btn bell"
              onClick={() => navigate('produk', { status: 'menipis' })}
              title="Stok perlu perhatian"
              aria-label="Stok perlu perhatian"
            >
              <Icon name="bell" size={16} />
              {alertCount > 0 && <span className="bell-count mono">{alertCount}</span>}
            </button>

            <div className="user-menu-wrap" ref={userMenuRef}>
              <button
                type="button"
                className={`user-btn ${userMenuOpen ? 'open' : ''}`}
                onClick={() => setUserMenuOpen((o) => !o)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
              >
                <span className="avatar">{inisial}</span>
                <span className="user-btn-name">{session?.user?.name}</span>
                <Icon name="chevronRight" size={14} className="user-btn-chev" />
              </button>

              {userMenuOpen && (
                <div className="user-popover" role="menu">
                  <div className="user-popover-head">
                    <b>{session?.user?.name}</b>
                    <span>@{session?.user?.username} · {session?.user?.role}</span>
                  </div>
                  {isAdmin && (
                    <button type="button" className="user-popover-item" onClick={resetDemo}>
                      <Icon name="refresh" size={15} /> Reset data contoh
                    </button>
                  )}
                  <button type="button" className="user-popover-item danger" onClick={keluar}>
                    <Icon name="logout" size={15} /> Keluar
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="content" key={page}>
          {status === 'loading' && (
            <div className="card state-card">
              <span className="spinner" aria-hidden="true" />
              <div>
                <b>Memuat data gudang</b>
                <p>Mengambil produk, kategori, dan transaksi terbaru</p>
              </div>
            </div>
          )}
          {status === 'error' && (
            <div className="card state-card">
              <span className="state-ico"><Icon name="alert" size={18} /></span>
              <div>
                <b>Gagal memuat data</b>
                <p>{errorMsg}</p>
              </div>
              <button type="button" className="btn btn-primary" onClick={muatUlang}>
                <Icon name="refresh" size={15} /> Coba lagi
              </button>
            </div>
          )}
          {status === 'ready' && (
            <>
              {page === 'dashboard' && (
                <Dashboard products={products} categories={categories} transactions={transactions} onNavigate={navigate} />
              )}
              {page === 'produk' && (
                <Products
                  key={productFilterPreset?.key || 'all'}
                  products={products}
                  categories={categories}
                  transactions={transactions}
                  onSave={simpanProduk}
                  onDelete={hapusProduk}
                  isAdmin={isAdmin}
                  preset={productFilterPreset}
                  onQuickStock={(mode, productId) => navigate(mode === 'in' ? 'masuk' : 'keluar', { productId })}
                />
              )}
              {page === 'kategori' && (
                <Categories
                  categories={categories}
                  products={products}
                  onSave={simpanKategori}
                  onDelete={hapusKategori}
                  isAdmin={isAdmin}
                  onOpenCategory={(categoryId) => navigate('produk', { category: categoryId })}
                />
              )}
              {page === 'masuk' && (
                <StockForm
                  key={`in-${stockPresetProductId}`}
                  mode="in"
                  products={products}
                  categories={categories}
                  transactions={transactions}
                  onSubmit={catatTransaksi}
                  initialProductId={stockPresetProductId}
                />
              )}
              {page === 'keluar' && (
                <StockForm
                  key={`out-${stockPresetProductId}`}
                  mode="out"
                  products={products}
                  categories={categories}
                  transactions={transactions}
                  onSubmit={catatTransaksi}
                  initialProductId={stockPresetProductId}
                />
              )}
              {page === 'riwayat' && <History transactions={transactions} products={products} categories={categories} />}
              {page === 'laporan' && <Reports products={products} categories={categories} transactions={transactions} />}
              {page === 'pengguna' && isAdmin && <Users session={session} />}
            </>
          )}
        </main>
      </div>

      {toast && (
        <div className={`toast toast-${toast.type}`} key={toast.id}>
          <span className="toast-ico">
            <Icon name={toast.type === 'success' ? 'check' : toast.type === 'error' ? 'alert' : 'info'} size={15} />
          </span>
          <span>{toast.msg}</span>
          {toast.undo && (
            <button type="button" onClick={async () => { try { await toast.undo() } catch (e) { showToast(e.message, 'error') } setToast(null) }}>
              <Icon name="undo" size={14} /> Kembalikan
            </button>
          )}
          <button type="button" className="toast-close" onClick={() => setToast(null)} aria-label="Tutup notifikasi">
            <Icon name="x" size={14} />
          </button>
        </div>
      )}
    </div>
  )
}

export default App
