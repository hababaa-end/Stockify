// src/App.jsx
import { useEffect, useState } from 'react'
import Icon from './components/Icon'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import Products from './components/Products'
import Categories from './components/Categories'
import StockForm from './components/StockForm'
import History from './components/History'
import IconLab from './components/IconLab'
import Users from './components/Users'
import Auth from './components/Auth'
import Reports from './components/Reports'
import * as api from './api'
import { statusStok } from './utils'
import './App.css'
import './loading.css'

function App() {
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
  const navigate = (p) => { setPage(p); setSidebarOpen(false) }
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

  if (status === 'auth') return <Auth onMasuk={masuk} />

  const isAdmin = session?.user?.role === 'admin'
  const alertCount = products.filter((p) => statusStok(p) !== 'aman').length
  const tanggal = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  const inisial = (session?.user?.name || '?').charAt(0).toUpperCase()

  return (
    <div className="app">
      <Sidebar page={page} onNavigate={navigate} open={sidebarOpen} alertCount={alertCount} onReset={resetDemo} isAdmin={isAdmin} />
      {sidebarOpen && <div className="scrim scrim-nav" onClick={() => setSidebarOpen(false)} />}
      <div className="main">
        <header className="topbar">
          <button className="hamburger" onClick={() => setSidebarOpen(true)} aria-label="Buka menu"><Icon name="menu" size={19} /></button>
          <button className="brand" onClick={() => navigate('dashboard')}>
            <img src="/logo.svg" alt="Logo Stockify" className="brand-logo" />
            <span className="brand-name">Stockify</span>
          </button>
          <div className="topbar-right">
            <span className="date-chip"><Icon name="calendar" size={14} /> {tanggal}</span>
            <button className="bell" onClick={() => navigate('produk')} title="Lihat stok bermasalah">
              <Icon name="bell" size={18} />
              {alertCount > 0 && <span className="bell-badge">{alertCount}</span>}
            </button>
            <div className="user-chip">
              <span className="avatar">{inisial}</span>
              <span className="user-meta"><b>{session?.user?.name}</b><small>{session?.user?.role}</small></span>
            </div>
            <button className="icon-btn" onClick={keluar} title="Logout"><Icon name="logout" size={18} /></button>
          </div>
        </header>
        <main className="content" key={page}>
          {status === 'loading' && (
            <div className="card state-card">
              <span className="spinner" aria-hidden="true" />
              <div><b>Memuat data dari server...</b><p>Mengambil produk, kategori, dan riwayat dari Neon.</p></div>
            </div>
          )}
          {status === 'error' && (
            <div className="card state-card">
              <span className="state-ico"><Icon name="alert" size={20} /></span>
              <div><b>Gagal memuat data</b><p>{errorMsg}</p></div>
              <button className="btn btn-primary" onClick={muatUlang}><Icon name="refresh" size={15} /> Coba lagi</button>
            </div>
          )}
          {status === 'ready' && (
            <>
              {page === 'dashboard' && <Dashboard products={products} categories={categories} transactions={transactions} onNavigate={navigate} />}
              {page === 'produk' && <Products products={products} categories={categories} transactions={transactions} onSave={simpanProduk} onDelete={hapusProduk} isAdmin={isAdmin} />}
              {page === 'kategori' && <Categories categories={categories} products={products} onSave={simpanKategori} onDelete={hapusKategori} isAdmin={isAdmin} />}
              {page === 'masuk' && <StockForm mode="in" products={products} transactions={transactions} onSubmit={catatTransaksi} />}
              {page === 'keluar' && <StockForm mode="out" products={products} transactions={transactions} onSubmit={catatTransaksi} />}
              {page === 'riwayat' && <History transactions={transactions} products={products} />}
              {page === 'laporan' && <Reports products={products} categories={categories} transactions={transactions} />}
              {page === 'pengguna' && isAdmin && <Users session={session} />}
              {page === 'lab' && <IconLab />}
            </>
          )}
        </main>
      </div>
      {toast && (
        <div className={`toast toast-${toast.type}`} key={toast.id}>
          <span className="toast-ico"><Icon name={toast.type === 'success' ? 'check' : toast.type === 'error' ? 'alert' : 'info'} size={15} /></span>
          <span>{toast.msg}</span>
          {toast.undo && (
            <button onClick={async () => { try { await toast.undo() } catch (e) { showToast(e.message, 'error') } setToast(null) }}>
              <Icon name="undo" size={14} /> Undo
            </button>
          )}
          <button className="toast-close" onClick={() => setToast(null)}><Icon name="x" size={13} /></button>
        </div>
      )}
    </div>
  )
}

export default App