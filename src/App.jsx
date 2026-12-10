// src/App.jsx
import { useEffect, useState } from 'react'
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

const PAGE_META = {
  dashboard: { title: 'Dashboard', sub: 'Ringkasan operasional gudang' },
  produk: { title: 'Manajemen Produk', sub: 'Katalog barang & kesehatan stok' },
  kategori: { title: 'Kategori Barang', sub: 'Klasifikasi & identitas visual' },
  masuk: { title: 'Stock In', sub: 'Pencatatan penerimaan barang' },
  keluar: { title: 'Stock Out', sub: 'Pencatatan pengeluaran barang' },
  riwayat: { title: 'Riwayat Transaksi', sub: 'Jejak audit pergerakan stok' },
  laporan: { title: 'Laporan & Analitik', sub: 'Valuasi persediaan & ekspor' },
  pengguna: { title: 'Manajemen Pengguna', sub: 'Kontrol akses admin & staff' },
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
  const [status, setStatus] = useState('loading')
  const [errorMsg, setErrorMsg] = useState('')
  const [reload, setReload] = useState(0)
  const [session, setSession] = useState(null)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [transactions, setTransactions] = useState([])
  const [toast, setToast] = useState(null)

  // Cross-page smart shortcuts (kategori -> produk filter, drawer -> stock in/out)
  const [productFilterPreset, setProductFilterPreset] = useState(null)
  const [stockPresetProductId, setStockPresetProductId] = useState('')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try { localStorage.setItem('stockify_theme', theme) } catch { /* ignore */ }
  }, [theme])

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
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const muatUlang = () => setReload((n) => n + 1)

  const masuk = (token, user) => {
    api.setToken(token)
    setSession({ user })
    setPage('dashboard')
    muatUlang()
    showToast(`Selamat datang, ${user.name}!`)
  }

  const keluar = () => {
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
      showToast('Produk berhasil diperbarui')
    } else {
      const p = await api.createProduct(data)
      setProducts((prev) => [p, ...prev])
      showToast('Produk baru ditambahkan')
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
        showToast('Produk dikembalikan ke database')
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
      showToast('Kategori baru ditambahkan')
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
      showToast(type === 'in' ? `+${qty} ${hasil.produk.name} tercatat masuk` : `−${qty} ${hasil.produk.name} tercatat keluar`)
      return null
    } catch (e) {
      return e.message
    }
  }

  const resetDemo = async () => {
    if (!window.confirm('Reset semua data di database ke contoh awal? Data yang kamu buat akan hilang.')) return
    try {
      await api.resetDemo()
      muatUlang()
      showToast('Data demo berhasil direset', 'info')
    } catch (e) {
      showToast(e.message, 'error')
    }
  }

  if (status === 'auth') return <Auth onMasuk={masuk} theme={theme} onToggleTheme={toggleTheme} />

  const isAdmin = session?.user?.role === 'admin'
  const alertCount = products.filter((p) => statusStok(p) !== 'aman').length
  const tanggal = new Date().toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  const inisial = (session?.user?.name || '?').charAt(0).toUpperCase()
  const meta = PAGE_META[page] || PAGE_META.dashboard

  return (
    <div className="app">
      <Sidebar
        page={page}
        onNavigate={navigate}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        alertCount={alertCount}
        onReset={resetDemo}
        isAdmin={isAdmin}
        user={session?.user}
      />
      {sidebarOpen && <div className="scrim scrim-nav" onClick={() => setSidebarOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="hamburger" onClick={() => setSidebarOpen(true)} aria-label="Buka menu">
              <Icon name="menu" size={19} />
            </button>
            <div className="topbar-crumb">
              <span className="topbar-title">{meta.title}</span>
              <span className="topbar-sep" aria-hidden="true">/</span>
              <span className="topbar-sub">{meta.sub}</span>
            </div>
          </div>

          <div className="topbar-right">
            <span className="date-chip">
              <Icon name="calendar" size={14} /> {tanggal}
            </span>

            <button
              className="topbar-icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
              aria-label={theme === 'dark' ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
            </button>

            <button
              className="topbar-icon-btn bell"
              onClick={() => navigate('produk', { status: 'menipis' })}
              title="Lihat stok perlu perhatian"
              aria-label="Notifikasi stok perlu perhatian"
            >
              <Icon name="bell" size={17} />
              {alertCount > 0 && <span className="bell-badge">{alertCount}</span>}
            </button>

            <div className="topbar-divider" aria-hidden="true" />

            <div className="user-chip">
              <span className="avatar">{inisial}</span>
              <span className="user-meta">
                <b>{session?.user?.name}</b>
                <small>{session?.user?.role}</small>
              </span>
            </div>

            <button className="topbar-icon-btn logout-btn" onClick={keluar} title="Keluar" aria-label="Keluar">
              <Icon name="logout" size={17} />
            </button>
          </div>
        </header>

        <main className="content" key={page}>
          {status === 'loading' && (
            <div className="card state-card">
              <span className="spinner" aria-hidden="true" />
              <div>
                <b>Memuat data gudang...</b>
                <p>Mengambil produk, kategori, dan transaksi terbaru dari database.</p>
              </div>
            </div>
          )}
          {status === 'error' && (
            <div className="card state-card">
              <span className="state-ico"><Icon name="alert" size={20} /></span>
              <div>
                <b>Gagal memuat data</b>
                <p>{errorMsg}</p>
              </div>
              <button className="btn btn-primary" onClick={muatUlang}>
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
            <button onClick={async () => { try { await toast.undo() } catch (e) { showToast(e.message, 'error') } setToast(null) }}>
              <Icon name="undo" size={14} /> Undo
            </button>
          )}
          <button className="toast-close" onClick={() => setToast(null)} aria-label="Tutup notifikasi">
            <Icon name="x" size={14} />
          </button>
        </div>
      )}
    </div>
  )
}

export default App
