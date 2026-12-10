// src/components/Products.jsx — Table & Grid View + Category Thumbnails + Segmented Stock Meter
import { useMemo, useState } from 'react'
import Icon from './Icon'
import StatusPill from './StatusPill'
import StockMeter from './StockMeter'
import { getCategoryColor, getCategoryIcon } from '../categoryVisuals'
import { rupiah, statusStok, tanggalJam } from '../utils'

function ProductForm({ product, categories, products, onSave, onClose }) {
  const [form, setForm] = useState({
    name: product?.name ?? '',
    sku: product?.sku ?? '',
    categoryId: product?.categoryId ?? categories[0]?.id ?? '',
    stock: product?.stock ?? 0,
    minStock: product?.minStock ?? 5,
    price: product?.price ?? 0,
    unit: product?.unit ?? 'pcs',
  })
  const [error, setError] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    const nama = form.name.trim()
    const sku = form.sku.trim().toUpperCase()
    if (!nama || !sku) return setError('Nama dan SKU wajib diisi.')
    if (products.some((p) => p.sku.toUpperCase() === sku && p.id !== product?.id))
      return setError('SKU sudah dipakai produk lain.')
    if (!form.categoryId) return setError('Pilih kategori dulu.')
    const data = {
      name: nama,
      sku,
      categoryId: form.categoryId,
      minStock: Math.max(0, Number(form.minStock) || 0),
      price: Math.max(0, Number(form.price) || 0),
      unit: form.unit.trim() || 'pcs',
    }
    if (!product) data.stock = Math.max(0, Number(form.stock) || 0)
    setMenyimpan(true)
    try {
      await onSave(data, product?.id)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3><Icon name={product ? 'pencil' : 'plus'} size={17} /> {product ? 'Edit Produk' : 'Tambah Produk'}</h3>
        <label>
          Nama Produk
          <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="cth: Kardus 40x30x30" />
        </label>
        <div className="form-row">
          <label>
            SKU
            <input value={form.sku} onChange={(e) => set('sku', e.target.value)} placeholder="cth: PKG-004" />
          </label>
          <label>
            Satuan
            <input value={form.unit} onChange={(e) => set('unit', e.target.value)} placeholder="pcs / box / roll" />
          </label>
        </div>
        <label>
          Kategori
          <select value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <div className="form-row">
          <label>
            {product ? 'Stok (terkunci)' : 'Stok Awal'}
            <input type="number" min="0" value={form.stock} disabled={!!product} onChange={(e) => set('stock', e.target.value)} />
          </label>
          <label>
            Stok Minimum
            <input type="number" min="0" value={form.minStock} onChange={(e) => set('minStock', e.target.value)} />
          </label>
        </div>
        {product && <p className="hint">Stok hanya bisa diubah lewat Stock In / Stock Out agar seluruh riwayat tetap tercatat rapi.</p>}
        <label>
          Harga Satuan (Rp)
          <input type="number" min="0" value={form.price} onChange={(e) => set('price', e.target.value)} />
        </label>
        {error && <p className="form-error"><Icon name="alert" size={14} /> {error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Batal</button>
          <button type="submit" className="btn btn-primary" disabled={menyimpan}>
            {menyimpan ? 'Menyimpan...' : product ? 'Simpan Perubahan' : 'Tambah Produk'}
          </button>
        </div>
      </form>
    </div>
  )
}

function Products({ products, categories, transactions, onSave, onDelete, isAdmin, preset, onQuickStock }) {
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState(preset?.category ?? 'all')
  const [filterStatus, setFilterStatus] = useState(preset?.status ?? 'all')
  const [sortBy, setSortBy] = useState('name')
  const [viewMode, setViewMode] = useState('table')
  const [selected, setSelected] = useState([])
  const [modal, setModal] = useState(null)
  const [drawerId, setDrawerId] = useState(null)

  const kategori = (id) => categories.find((c) => c.id === id)

  const counts = useMemo(() => {
    const base = products.filter((p) =>
      (p.name + p.sku).toLowerCase().includes(search.toLowerCase()) &&
      (filterCat === 'all' || p.categoryId === filterCat)
    )
    return {
      all: base.length,
      aman: base.filter((p) => statusStok(p) === 'aman').length,
      menipis: base.filter((p) => statusStok(p) === 'menipis').length,
      habis: base.filter((p) => statusStok(p) === 'habis').length,
    }
  }, [products, search, filterCat])

  const hasil = useMemo(() => {
    const arr = products.filter((p) =>
      (p.name + p.sku).toLowerCase().includes(search.toLowerCase()) &&
      (filterCat === 'all' || p.categoryId === filterCat) &&
      (filterStatus === 'all' || statusStok(p) === filterStatus)
    )
    const urut = {
      name: (a, b) => a.name.localeCompare(b.name),
      stockAsc: (a, b) => a.stock - b.stock,
      stockDesc: (a, b) => b.stock - a.stock,
      priceDesc: (a, b) => b.price - a.price,
    }
    return [...arr].sort(urut[sortBy])
  }, [products, search, filterCat, filterStatus, sortBy])

  const semuaTerpilih = hasil.length > 0 && hasil.every((p) => selected.includes(p.id))
  const toggleAll = () => setSelected(semuaTerpilih ? [] : hasil.map((p) => p.id))
  const toggleOne = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const hapus = async (ids) => { await onDelete(ids); setSelected([]); setDrawerId(null) }
  const resetFilter = () => { setSearch(''); setFilterCat('all'); setFilterStatus('all') }

  const drawer = products.find((p) => p.id === drawerId)
  const drawerCat = drawer ? kategori(drawer.categoryId) : null
  const drawerCol = getCategoryColor(drawerCat)
  const trxDrawer = drawer ? transactions.filter((t) => t.productId === drawer.id).slice(0, 5) : []

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Manajemen Produk</h1>
          <p>{products.length} jenis barang terdaftar · klik item untuk detail &amp; aksi cepat</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({})}>
          <Icon name="plus" size={16} /> Tambah Produk
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Icon name="search" size={16} />
          <input placeholder="Cari nama produk atau kode SKU..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
          <option value="all">Semua Kategori</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="name">Urut: Nama A–Z</option>
          <option value="stockAsc">Urut: Stok Terendah</option>
          <option value="stockDesc">Urut: Stok Tertinggi</option>
          <option value="priceDesc">Urut: Harga Tertinggi</option>
        </select>
      </div>

      <div className="filter-bar">
        <div className="chips">
          {[
            ['all', 'Semua', counts.all],
            ['aman', 'Aman', counts.aman],
            ['menipis', 'Menipis', counts.menipis],
            ['habis', 'Habis', counts.habis],
          ].map(([v, l, n]) => (
            <button key={v} className={`chip ${filterStatus === v ? 'active' : ''}`} onClick={() => setFilterStatus(v)}>
              {l} <span className="chip-count">{n}</span>
            </button>
          ))}
        </div>

        <div className="view-toggle" role="group" aria-label="Mode tampilan produk">
          <button className={viewMode === 'table' ? 'active' : ''} onClick={() => setViewMode('table')}>
            <Icon name="list" size={14} /> Tabel
          </button>
          <button className={viewMode === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')}>
            <Icon name="layoutGrid" size={14} /> Kartu
          </button>
        </div>
      </div>

      {isAdmin && selected.length > 0 && (
        <div className="bulk-bar">
          <span>{selected.length} produk dipilih</span>
          <button className="btn btn-danger btn-sm" onClick={() => hapus(selected)}>
            <Icon name="trash" size={14} /> Hapus terpilih
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setSelected([])}>Batal</button>
        </div>
      )}

      {viewMode === 'table' ? (
        <div className="table-wrap">
          <table className="clickable-rows">
            <thead>
              <tr>
                {isAdmin && <th style={{ width: 42 }}><input type="checkbox" checked={semuaTerpilih} onChange={toggleAll} /></th>}
                <th>Produk</th>
                <th>Kategori</th>
                <th className="num">Stok &amp; Level</th>
                <th className="num">Min</th>
                <th className="num">Harga</th>
                <th>Status</th>
                <th className="num">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {hasil.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 8 : 7}>
                    <div className="empty">
                      <Icon name="search" size={16} /> Tidak ada produk yang cocok.
                      <button className="link-btn" onClick={resetFilter}>Reset filter</button>
                    </div>
                  </td>
                </tr>
              )}
              {hasil.map((p) => {
                const c = kategori(p.categoryId)
                const col = getCategoryColor(c)
                const ico = getCategoryIcon(c)
                return (
                  <tr key={p.id} onClick={() => setDrawerId(p.id)}>
                    {isAdmin && (
                      <td onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleOne(p.id)} />
                      </td>
                    )}
                    <td>
                      <div className="prod-cell">
                        <span className="prod-thumb" style={{ background: col + '18', color: col, borderColor: col + '30' }}>
                          <Icon name={ico} size={18} />
                        </span>
                        <div className="prod-meta">
                          <p className="cell-name">{p.name}</p>
                          <span className="sku-code">{p.sku}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      {c && (
                        <span className="cat-badge" style={{ background: col + '16', color: col }}>
                          <Icon name={ico} size={12} /> {c.name}
                        </span>
                      )}
                    </td>
                    <td className="num">
                      <div className="stock-cell">
                        <span className="stock-cell-top"><b>{p.stock}</b> <span className="cell-sub">{p.unit}</span></span>
                        <StockMeter stock={p.stock} minStock={p.minStock} segments={8} compact />
                      </div>
                    </td>
                    <td className="num">{p.minStock}</td>
                    <td className="num">{rupiah(p.price)}</td>
                    <td><StatusPill product={p} /></td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="row-actions">
                        <button className="icon-act" title="Edit" onClick={() => setModal({ product: p })}>
                          <Icon name="pencil" size={15} />
                        </button>
                        {isAdmin && (
                          <button className="icon-act danger" title="Hapus" onClick={() => hapus([p.id])}>
                            <Icon name="trash" size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        hasil.length === 0 ? (
          <div className="card">
            <div className="empty">
              <Icon name="search" size={16} /> Tidak ada produk yang cocok.
              <button className="link-btn" onClick={resetFilter}>Reset filter</button>
            </div>
          </div>
        ) : (
          <div className="prod-grid">
            {hasil.map((p) => {
              const c = kategori(p.categoryId)
              const col = getCategoryColor(c)
              const ico = getCategoryIcon(c)
              return (
                <div className="prod-card" key={p.id} onClick={() => setDrawerId(p.id)}>
                  <div className="prod-card-head">
                    <span className="prod-thumb" style={{ background: col + '18', color: col, borderColor: col + '30' }}>
                      <Icon name={ico} size={18} />
                    </span>
                    <StatusPill product={p} />
                  </div>
                  <div>
                    <p className="prod-card-title">{p.name}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 5, flexWrap: 'wrap' }}>
                      <span className="sku-code" style={{ marginTop: 0 }}>{p.sku}</span>
                      {c && <span className="cell-sub">· {c.name}</span>}
                    </div>
                  </div>
                  <div className="prod-card-mid">
                    <div className="prod-card-stock">
                      <b>{p.stock}</b>
                      <span>{p.unit} (min {p.minStock})</span>
                    </div>
                    <StockMeter stock={p.stock} minStock={p.minStock} segments={8} compact />
                  </div>
                  <div className="prod-card-foot" onClick={(e) => e.stopPropagation()}>
                    <span className="prod-card-price">{rupiah(p.price)}</span>
                    <div className="row-actions">
                      <button className="icon-act" title="Edit" onClick={() => setModal({ product: p })}>
                        <Icon name="pencil" size={15} />
                      </button>
                      {isAdmin && (
                        <button className="icon-act danger" title="Hapus" onClick={() => hapus([p.id])}>
                          <Icon name="trash" size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )
      )}

      <p className="table-count">Menampilkan {hasil.length} dari {products.length} produk</p>

      {drawer && (
        <>
          <div className="scrim" onClick={() => setDrawerId(null)} />
          <aside className="drawer">
            <div className="drawer-head">
              <h3>Detail Produk</h3>
              <button className="icon-btn" onClick={() => setDrawerId(null)} aria-label="Tutup detail">
                <Icon name="x" size={17} />
              </button>
            </div>

            <div className="drawer-body">
              <div className="drawer-hero">
                <span className="prod-thumb" style={{ background: drawerCol + '1a', color: drawerCol, borderColor: drawerCol + '35' }}>
                  <Icon name={getCategoryIcon(drawerCat)} size={22} />
                </span>
                <div>
                  <p className="drawer-sku">{drawer.sku}</p>
                  <h2 className="drawer-name">{drawer.name}</h2>
                </div>
              </div>

              <div className="drawer-badges">
                {drawerCat && (
                  <span className="cat-badge" style={{ background: drawerCol + '18', color: drawerCol }}>
                    <Icon name={getCategoryIcon(drawerCat)} size={12} /> {drawerCat.name}
                  </span>
                )}
                <StatusPill product={drawer} />
              </div>

              <div className="drawer-stock">
                <div>
                  <div className="drawer-stock-num">{drawer.stock}</div>
                  <p>{drawer.unit} tersedia · batas min {drawer.minStock}</p>
                </div>
                <StockMeter stock={drawer.stock} minStock={drawer.minStock} segments={10} />
              </div>

              {onQuickStock && (
                <div className="drawer-quick">
                  <button className="btn btn-accent btn-sm" onClick={() => { setDrawerId(null); onQuickStock('in', drawer.id) }}>
                    <Icon name="in" size={14} /> Stock In
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setDrawerId(null); onQuickStock('out', drawer.id) }}>
                    <Icon name="out" size={14} /> Stock Out
                  </button>
                </div>
              )}

              <div className="drawer-grid">
                <div>
                  <p>Harga satuan</p>
                  <b>{rupiah(drawer.price)}</b>
                </div>
                <div>
                  <p>Nilai persediaan</p>
                  <b>{rupiah(drawer.price * drawer.stock)}</b>
                </div>
              </div>

              <h4>Transaksi terakhir</h4>
              {trxDrawer.length === 0 ? (
                <p className="empty">Belum ada transaksi tercatat.</p>
              ) : (
                <ul className="trx-list">
                  {trxDrawer.map((t) => (
                    <li key={t.id}>
                      <span className={`trx-ico ${t.type}`}>
                        <Icon name={t.type === 'in' ? 'arrowDownLeft' : 'arrowUpRight'} size={14} />
                      </span>
                      <div className="trx-info">
                        <p>{t.note && t.note !== '-' ? t.note : (t.type === 'in' ? 'Barang masuk' : 'Barang keluar')}</p>
                        <span>{tanggalJam(t.date)} · {t.user}</span>
                      </div>
                      <span className={`trx-qty ${t.type}`}>{t.type === 'in' ? '+' : '−'}{t.qty}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="drawer-footer">
              <button className="btn btn-primary" onClick={() => { setModal({ product: drawer }); setDrawerId(null) }}>
                <Icon name="pencil" size={15} /> Edit Produk
              </button>
              {isAdmin && (
                <button className="btn btn-danger" style={{ flex: '0 0 auto' }} onClick={() => hapus([drawer.id])} title="Hapus produk">
                  <Icon name="trash" size={15} />
                </button>
              )}
            </div>
          </aside>
        </>
      )}

      {modal && (
        <ProductForm product={modal.product} categories={categories} products={products} onSave={onSave} onClose={() => setModal(null)} />
      )}
    </div>
  )
}

export default Products
