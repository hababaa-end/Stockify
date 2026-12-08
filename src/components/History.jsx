// src/components/History.jsx
import { useState } from 'react'
import Icon from './Icon'
import { tanggalJam } from '../utils'

function History({ transactions, products }) {
  const [jenis, setJenis] = useState('all')
  const [search, setSearch] = useState('')
  const namaProduk = (id) => products.find((p) => p.id === id)?.name ?? '(produk dihapus)'

  const hasil = transactions.filter((t) =>
    (jenis === 'all' || t.type === jenis) &&
    (namaProduk(t.productId) + t.note + t.user).toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Riwayat Stok</h1>
          <p>{transactions.length} transaksi tercatat</p>
        </div>
      </div>
      <div className="toolbar">
        <div className="search-box">
          <Icon name="search" size={16} />
          <input placeholder="Cari produk, catatan, atau user..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="chips">
          {[['all', 'Semua'], ['in', 'Masuk'], ['out', 'Keluar']].map(([v, l]) => (
            <button key={v} className={`chip ${jenis === v ? 'active' : ''}`} onClick={() => setJenis(v)}>
              {v !== 'all' && <Icon name={v} size={13} />} {l}
            </button>
          ))}
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Waktu</th><th>Jenis</th><th>Produk</th><th>Jumlah</th><th>Catatan</th><th>Oleh</th></tr></thead>
          <tbody>
            {hasil.length === 0 && <tr><td colSpan="6"><div className="empty"><Icon name="search" size={16} /> Tidak ada transaksi yang cocok.</div></td></tr>}
            {hasil.map((t) => (
              <tr key={t.id}>
                <td className="cell-sub">{tanggalJam(t.date)}</td>
                <td><span className={`pill ${t.type === 'in' ? 'pill-aman' : 'pill-habis'}`}><Icon name={t.type} size={12} /> {t.type === 'in' ? 'Masuk' : 'Keluar'}</span></td>
                <td className="cell-name">{namaProduk(t.productId)}</td>
                <td className={`num trx-qty ${t.type}`}>{t.type === 'in' ? '+' : '−'}{t.qty}</td>
                <td>{t.note}</td>
                <td>{t.user}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="table-count">{hasil.length} transaksi ditampilkan</p>
    </div>
  )
}

export default History