// src/components/StockForm.jsx — Quiet Chrome, Searchable CustomSelect, Threshold Preview
import { useMemo, useState } from 'react'
import Icon from './Icon'
import StatusPill from './StatusPill'
import StockMeter from './StockMeter'
import CustomSelect from './CustomSelect'
import { getCategoryDotColor } from '../categoryVisuals'
import { tanggalJam } from '../utils'

function StockForm({ mode, products, categories = [], transactions, onSubmit, initialProductId = '' }) {
  const masuk = mode === 'in'
  const [productId, setProductId] = useState(initialProductId)
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [kirim, setKirim] = useState(false)

  const getKategori = (id) => categories.find((c) => c.id === id)
  const produk = products.find((p) => p.id === productId)
  const jumlah = Number(qty) || 0
  const kurang = !masuk && produk && jumlah > produk.stock
  const stokSesudah = produk ? produk.stock + (masuk ? jumlah : -jumlah) : null

  const productOptions = useMemo(
    () =>
      products.map((p) => ({
        value: p.id,
        label: p.name,
        sub: p.sku,
        keywords: `${p.name} ${p.sku} ${getKategori(p.categoryId)?.name || ''}`,
        product: p,
        category: getKategori(p.categoryId),
      })),
    [products, categories]
  )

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
      <div className="sub-head">
        <p className="sub-head-desc">
          {masuk ? 'Catat penerimaan barang masuk dari supplier' : 'Catat pengeluaran barang dari gudang'}
        </p>
      </div>

      <div className="grid-2">
        <form className="card" onSubmit={submit}>
          <div className="card-head">
            <h3>{masuk ? 'Catat barang masuk' : 'Catat barang keluar'}</h3>
          </div>
          <label>
            Pilih produk
            <CustomSelect
              className="cselect-full"
              searchable
              searchPlaceholder="Cari produk atau SKU"
              placeholder="Pilih produk"
              value={productId}
              onChange={(val) => { setProductId(val); setError('') }}
              options={productOptions}
              renderValue={(o) => (
                <>
                  <span className="cat-dot" style={{ background: getCategoryDotColor(o.category) }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{o.label}</span>
                  <span className="mono cell-sub" style={{ marginLeft: 'auto' }}>{o.product.sku}</span>
                </>
              )}
              renderOption={(o) => (
                <div className="cselect-prod">
                  <div className="cselect-prod-info">
                    <span className="cselect-prod-name">{o.product.name}</span>
                    <div className="cselect-prod-meta">
                      <span className="mono">{o.product.sku}</span>
                      {o.category && <span>· {o.category.name}</span>}
                    </div>
                  </div>
                  <span className="cselect-prod-stock">
                    {o.product.stock} {o.product.unit}
                  </span>
                </div>
              )}
            />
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
            Catatan transaksi
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={masuk ? 'PO #1083 dari supplier' : 'Packing pesanan marketplace'}
            />
          </label>

          {kurang && (
            <p className="form-error">
              <Icon name="alert" size={14} /> Stok tidak cukup, {produk.name} tersisa {produk.stock} {produk.unit}
            </p>
          )}
          {error && !kurang && (
            <p className="form-error">
              <Icon name="alert" size={14} /> {error}
            </p>
          )}

          <button
            type="submit"
            className={`btn ${masuk ? 'btn-primary' : 'btn-danger-solid'} btn-block`}
            disabled={!produk || jumlah < 1 || kurang || kirim}
          >
            <Icon name={mode} size={15} /> {kirim ? 'Menyimpan...' : masuk ? 'Simpan barang masuk' : 'Simpan barang keluar'}
          </button>
        </form>

        <div className="card">
          <div className="card-head">
            <h3>Pratinjau perubahan stok</h3>
          </div>
          {!produk ? (
            <p className="empty">Pilih produk untuk melihat simulasi stok sebelum dan sesudah</p>
          ) : (
            <>
              <div className="preview-head">
                <div>
                  <p className="cell-name">{produk.name}</p>
                  <span className="sku-meta">{produk.sku}</span>
                </div>
                <StatusPill product={produk} />
              </div>

              <div className="preview-flow">
                <div>
                  <span>Sekarang</span>
                  <b>{produk.stock}</b>
                </div>
                <span className={`flow-delta ${masuk ? 'in' : 'out'}`}>
                  {masuk ? '+' : '−'}{jumlah}
                </span>
                <div>
                  <span>Sesudah</span>
                  <b className={kurang ? 'text-red' : ''}>{kurang ? '—' : stokSesudah}</b>
                </div>
              </div>

              {!kurang && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, padding: '10px 12px', background: 'var(--surface-raised)', borderRadius: 8 }}>
                  <span className="cell-sub">Proyeksi stok (min {produk.minStock} {produk.unit})</span>
                  <StockMeter stock={stokSesudah} minStock={produk.minStock} />
                </div>
              )}

              <p className="hint">
                {masuk
                  ? 'Barang masuk menambah stok dan langsung tercatat pada halaman Riwayat.'
                  : 'Barang keluar mengurangi stok. Sistem menolak jika melebihi stok tersedia.'}
              </p>
            </>
          )}
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <h3>{masuk ? 'Barang masuk terbaru' : 'Barang keluar terbaru'}</h3>
        </div>
        {riwayat.length === 0 ? (
          <p className="empty">Belum ada transaksi jenis ini</p>
        ) : (
          <ul className="feed-list">
            {riwayat.map((t) => (
              <li className="feed-row" key={t.id}>
                <div className="feed-main">
                  <p className="feed-title">{namaProduk(t.productId)}</p>
                  <p className="feed-meta">{t.note && t.note !== '-' ? t.note : 'Tanpa catatan'} · {tanggalJam(t.date)} · {t.user}</p>
                </div>
                <span className={`feed-qty ${t.type}`}>{masuk ? '+' : '−'}{t.qty}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default StockForm
