// src/components/History.jsx — Clean Audit Trail Table
import { useState } from 'react'
import Icon from './Icon'
import { tanggalJam } from '../utils'

function History({ transactions, products }) {
  const [jenis, setJenis] = useState('all')
  const [search, setSearch] = useState('')

  const getProduk = (id) => products.find((p) => p.id === id)
  const countIn = transactions.filter((t) => t.type === 'in').length
  const countOut = transactions.filter((t) => t.type === 'out').length

  const hasil = transactions.filter((t) => {
    const nama = getProduk(t.productId)?.name ?? '(produk dihapus)'
    return (
      (jenis === 'all' || t.type === jenis) &&
      (nama + t.note + t.user).toLowerCase().includes(search.toLowerCase())
    )
  })

  return (
    <div className="page">
      <div className="sub-head">
        <p className="sub-head-desc">{transactions.length} catatan audit pergerakan barang masuk dan keluar</p>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Icon name="search" size={16} />
          <input placeholder="Cari produk, catatan, atau pengguna" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="seg-tabs" role="tablist" aria-label="Filter jenis transaksi">
          {[
            ['all', 'Semua', transactions.length],
            ['in', 'Masuk', countIn],
            ['out', 'Keluar', countOut],
          ].map(([v, l, n]) => (
            <button type="button" key={v} className={jenis === v ? 'active' : ''} onClick={() => setJenis(v)}>
              {l} <span className="seg-count">{n}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Waktu</th>
              <th>Jenis</th>
              <th>Produk</th>
              <th className="num">Jumlah</th>
              <th>Catatan</th>
              <th>Oleh</th>
            </tr>
          </thead>
          <tbody>
            {hasil.length === 0 && (
              <tr>
                <td colSpan="6">
                  <div className="empty"><Icon name="search" size={16} /> Tidak ada transaksi yang cocok</div>
                </td>
              </tr>
            )}
            {hasil.map((t) => {
              const p = getProduk(t.productId)
              return (
                <tr key={t.id}>
                  <td className="cell-sub" style={{ whiteSpace: 'nowrap' }}>{tanggalJam(t.date)}</td>
                  <td>
                    <span className={`status-tag ${t.type === 'in' ? 'status-aman' : 'status-habis'}`}>
                      <span className="status-dot" />
                      <span>{t.type === 'in' ? 'Masuk' : 'Keluar'}</span>
                    </span>
                  </td>
                  <td>
                    <p className="cell-name">{p?.name ?? '(produk dihapus)'}</p>
                    {p?.sku && <span className="sku-meta">{p.sku}</span>}
                  </td>
                  <td className={`num feed-qty ${t.type}`}>{t.type === 'in' ? '+' : '−'}{t.qty}</td>
                  <td>{t.note && t.note !== '-' ? t.note : <span className="cell-sub">Tanpa catatan</span>}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{t.user}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="table-count">Menampilkan {hasil.length} dari {transactions.length} transaksi</p>
    </div>
  )
}

export default History
