// src/components/StockForm.jsx
import { useState } from 'react'
import Icon from './Icon'
import StatusPill from './StatusPill'
import StockMeter from './StockMeter'
import { getCategoryColor, getCategoryIcon } from '../categoryVisuals'
import { tanggalJam } from '../utils'

function StockForm({ mode, products, categories = [], transactions, onSubmit, initialProductId = '' }) {
  const masuk = mode === 'in'
  const [productId, setProductId] = useState(initialProductId)
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [kirim, setKirim] = useState(false)

  const produk = products.find((p) => p.id === productId)
  const kategori = produk ? categories.find((c) => c.id === produk.categoryId) : null
  const col = getCategoryColor(kategori)
  const jumlah = Number(qty) || 0
  const kurang = !masuk && produk && jumlah > produk.stock
  const stokSesudah = produk ? produk.stock + (masuk ? jumlah : -jumlah) : null

  const submit = async (e) => {
    e.preventDefault()
    setKirim(true)
    const err = await onSubmit({ type: mode, productId, qty: jumlah, note: note.trim() })
    setKirim(false)
    if (err) return setError(err)
    setError('')
    setQty(1)
    setNote('')
  }

  const riwayat = transactions.filter((t) => t.type === mode).slice(0, 6)
  const namaProduk = (id) => products.find((p) => p.id === id)?.name ?? '(produk dihapus)'

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{masuk ? 'Stock In' : 'Stock Out'}</h1>
          <p>{masuk ? 'Catat penerimaan barang masuk dari supplier' : 'Catat pengeluaran barang keluar dari gudang'}</p>
        </div>
        <span className="head-chip">
          <Icon name={mode} size={14} /> {masuk ? 'Penerimaan barang' : 'Pengeluaran barang'}
        </span>
      </div>

      <div className="grid-2">
        <form className="card" onSubmit={submit}>
          <div className="card-head">
            <h3>{masuk ? 'Form Barang Masuk' : 'Form Barang Keluar'}</h3>
          </div>
          <label>
            Pilih Produk
            <select value={productId} onChange={(e) => { setProductId(e.target.value); setError('') }}>
              <option value="">— Pilih produk —</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} [{p.sku}] · stok {p.stock} {p.unit}
                </option>
              ))}
            </select>
          </label>
          <label>
            Jumlah ({produk?.unit || 'unit'})
            <div className="stepper">
              <button type="button" onClick={() => setQty((q) => Math.max(1, (Number(q) || 1) - 1))} aria-label="Kurangi jumlah">
                <Icon name="minus" size={15} />
              </button>
              <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} />
              <button type="button" onClick={() => setQty((q) => (Number(q) || 0) + 1)} aria-label="Tambah jumlah">
                <Icon name="plus" size={15} />
              </button>
              {!masuk && produk && (
                <button type="button" className="max-btn" onClick={() => setQty(produk.stock)}>
                  Maks {produk.stock}
                </button>
              )}
            </div>
          </label>
          <label>
            Catatan Transaksi
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={masuk ? 'cth: PO #1083 dari supplier' : 'cth: packing pesanan marketplace'}
            />
          </label>

          {kurang && (
            <p className="form-error">
              <Icon name="alert" size={14} /> Stok tidak cukup! {produk.name} hanya tersisa {produk.stock} {produk.unit}.
            </p>
          )}
          {error && !kurang && (
            <p className="form-error">
              <Icon name="alert" size={14} /> {error}
            </p>
          )}

          <button
            className={`btn ${masuk ? 'btn-accent' : 'btn-danger-solid'} btn-block`}
            disabled={!produk || jumlah < 1 || kurang || kirim}
          >
            <Icon name={mode} size={16} /> {kirim ? 'Menyimpan...' : masuk ? 'Simpan Barang Masuk' : 'Simpan Barang Keluar'}
          </button>
        </form>

        <div className="card">
          <div className="card-head">
            <h3>Pratinjau Perubahan Stok</h3>
          </div>
          {!produk ? (
            <p className="empty">Pilih produk di sebelah kiri untuk melihat simulasi stok sebelum &amp; sesudah.</p>
          ) : (
            <>
              <div className="preview-head">
                <div className="prod-cell">
                  <span className="prod-thumb" style={{ background: col + '18', color: col, borderColor: col + '30' }}>
                    <Icon name={getCategoryIcon(kategori)} size={18} />
                  </span>
                  <div className="prod-meta">
                    <p className="cell-name">{produk.name}</p>
                    <span className="sku-code">{produk.sku}</span>
                  </div>
                </div>
                <StatusPill product={produk} />
              </div>

              <div className="preview-flow">
                <div>
                  <span>Sekarang</span>
                  <b>{produk.stock}</b>
                </div>
                <span className={`flow-arrow ${masuk ? 'in' : 'out'}`}>
                  {masuk ? '+' : '−'}{jumlah}
                </span>
                <div>
                  <span>Sesudah</span>
                  <b className={kurang ? 'text-red' : ''}>{kurang ? '—' : stokSesudah}</b>
                </div>
              </div>

              {!kurang && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, padding: '10px 12px', background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 10 }}>
                  <span className="cell-sub">Proyeksi level stok (min {produk.minStock} {produk.unit})</span>
                  <StockMeter stock={stokSesudah} minStock={produk.minStock} segments={10} compact />
                </div>
              )}

              <p className="hint">
                {masuk
                  ? 'Barang masuk akan menambah stok secara atomik dan tercatat otomatis di Riwayat.'
                  : 'Barang keluar mengurangi stok. Sistem menolak jika jumlah melebihi stok tersedia.'}
              </p>
            </>
          )}
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <h3>{masuk ? 'Barang Masuk Terbaru' : 'Barang Keluar Terbaru'}</h3>
        </div>
        {riwayat.length === 0 ? (
          <p className="empty">Belum ada transaksi jenis ini.</p>
        ) : (
          <ul className="trx-list">
            {riwayat.map((t) => (
              <li key={t.id}>
                <span className={`trx-ico ${t.type}`}>
                  <Icon name={t.type === 'in' ? 'arrowDownLeft' : 'arrowUpRight'} size={14} />
                </span>
                <div className="trx-info">
                  <p>{namaProduk(t.productId)}</p>
                  <span>{t.note && t.note !== '-' ? t.note : 'Tanpa catatan'} · {tanggalJam(t.date)} · {t.user}</span>
                </div>
                <span className={`trx-qty ${t.type}`}>{masuk ? '+' : '−'}{t.qty}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default StockForm
