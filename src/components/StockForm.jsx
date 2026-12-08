// src/components/StockForm.jsx
import { useState } from 'react'
import Icon from './Icon'
import StatusPill from './StatusPill'
import { tanggalJam } from '../utils'

function StockForm({ mode, products, transactions, onSubmit }) {
  const masuk = mode === 'in'
  const [productId, setProductId] = useState('')
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [kirim, setKirim] = useState(false)

  const produk = products.find((p) => p.id === productId)
  const jumlah = Number(qty) || 0
  const kurang = !masuk && produk && jumlah > produk.stock
  const stokSesudah = produk ? produk.stock + (masuk ? jumlah : -jumlah) : null

  const submit = async (e) => {
    e.preventDefault()
    setKirim(true)
    const err = await onSubmit({ type: mode, productId, qty: jumlah, note: note.trim() })
    setKirim(false)
    if (err) return setError(err)
    setError(''); setQty(1); setNote('')
  }

  const riwayat = transactions.filter((t) => t.type === mode).slice(0, 6)
  const namaProduk = (id) => products.find((p) => p.id === id)?.name ?? '(produk dihapus)'

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{masuk ? 'Stock In' : 'Stock Out'}</h1>
          <p>{masuk ? 'Catat barang masuk dari supplier' : 'Catat barang keluar dari gudang'}</p>
        </div>
        <span className="head-chip"><Icon name={mode} size={14} /> {masuk ? 'Barang masuk' : 'Barang keluar'}</span>
      </div>

      <div className="grid-2">
        <form className="card" onSubmit={submit}>
          <div className="card-head"><h3>{masuk ? 'Catat Barang Masuk' : 'Catat Barang Keluar'}</h3></div>
          <label>Produk
            <select value={productId} onChange={(e) => { setProductId(e.target.value); setError('') }}>
              <option value="">— Pilih produk —</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name} (stok: {p.stock})</option>)}
            </select>
          </label>
          <label>Jumlah
            <div className="stepper">
              <button type="button" onClick={() => setQty((q) => Math.max(1, (Number(q) || 1) - 1))}><Icon name="minus" size={15} /></button>
              <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} />
              <button type="button" onClick={() => setQty((q) => (Number(q) || 0) + 1)}><Icon name="plus" size={15} /></button>
              {!masuk && produk && <button type="button" className="max-btn" onClick={() => setQty(produk.stock)}>Maks {produk.stock}</button>}
            </div>
          </label>
          <label>Catatan
            <input value={note} onChange={(e) => setNote(e.target.value)}
              placeholder={masuk ? 'cth: PO #1083 dari supplier' : 'cth: packing pesanan marketplace'} />
          </label>
          {kurang && <p className="form-error"><Icon name="alert" size={14} /> Stok tidak cukup! {produk.name} cuma tersisa {produk.stock} {produk.unit}.</p>}
          {error && !kurang && <p className="form-error"><Icon name="alert" size={14} /> {error}</p>}
          <button className={`btn ${masuk ? 'btn-primary' : 'btn-danger-solid'} btn-block`} disabled={!produk || jumlah < 1 || kurang || kirim}>
            <Icon name={mode} size={16} /> {kirim ? 'Menyimpan...' : masuk ? 'Simpan Barang Masuk' : 'Simpan Barang Keluar'}
          </button>
        </form>

        <div className="card">
          <div className="card-head"><h3>Pratinjau</h3></div>
          {!produk ? <p className="empty">Pilih produk dulu untuk melihat pratinjau perubahan stok.</p> : (
            <>
              <div className="preview-head">
                <div><p className="cell-name">{produk.name}</p><p className="cell-sub">{produk.sku}</p></div>
                <StatusPill product={produk} />
              </div>
              <div className="preview-flow">
                <div><span>Stok sekarang</span><b>{produk.stock}</b></div>
                <span className={`flow-arrow ${masuk ? 'in' : 'out'}`}>{masuk ? '→ +' : '→ −'}{jumlah}</span>
                <div><span>Stok sesudah</span><b className={kurang ? 'text-red' : ''}>{kurang ? '⛔' : stokSesudah}</b></div>
              </div>
              <p className="hint">{masuk
                ? 'Barang masuk menambah stok dan tercatat di riwayat.'
                : 'Barang keluar mengurangi stok. Sistem menolak kalau melebihi stok yang ada.'}</p>
            </>
          )}
        </div>
      </div>

      <section className="card">
        <div className="card-head"><h3>{masuk ? 'Barang Masuk Terbaru' : 'Barang Keluar Terbaru'}</h3></div>
        {riwayat.length === 0 ? <p className="empty">Belum ada transaksi jenis ini.</p> : (
          <ul className="trx-list">
            {riwayat.map((t) => (
              <li key={t.id}>
                <span className={`trx-ico ${t.type}`}><Icon name={t.type} size={14} /></span>
                <div className="trx-info"><p>{namaProduk(t.productId)}</p><span>{t.note} · {tanggalJam(t.date)} · {t.user}</span></div>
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