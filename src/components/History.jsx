// src/components/History.jsx
import { useState } from 'react'
import Icon from './Icon'
import { getCategoryColor, getCategoryIcon } from '../categoryVisuals'
import { tanggalJam } from '../utils'

function History({ transactions, products, categories = [] }) {
  const [jenis, setJenis] = useState('all')
  const [search, setSearch] = useState('')

  const getProduk = (id) => products.find((p) => p.id === id)
  const getKategori = (catId) => categories.find((c) => c.id === catId)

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
      <div className="page-head">
        <div>
          <h1>Riwayat Transaksi</h1>
          <p>{transactions.length} catatan audit pergerakan barang masuk &amp; keluar</p>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Icon name="search" size={16} />
          <input placeholder="Cari nama produk, catatan, atau pengguna..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="chips">
          {[
            ['all', 'Semua', transactions.length],
            ['in', 'Masuk', countIn],
            ['out', 'Keluar', countOut],
          ].map(([v, l, n]) => (
            <button key={v} className={`chip ${jenis === v ? 'active' : ''}`} onClick={() => setJenis(v)}>
              {v !== 'all' && <Icon name={v === 'in' ? 'arrowDownLeft' : 'arrowUpRight'} size={13} />}
              {l} <span className="chip-count">{n}</span>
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
                  <div className="empty"><Icon name="search" size={16} /> Tidak ada transaksi yang cocok.</div>
                </td>
              </tr>
            )}
            {hasil.map((t) => {
              const p = getProduk(t.productId)
              const c = p ? getKategori(p.categoryId) : null
              const col = getCategoryColor(c)
              return (
                <tr key={t.id}>
                  <td className="cell-sub" style={{ whiteSpace: 'nowrap' }}>{tanggalJam(t.date)}</td>
                  <td>
                    <span className={`pill ${t.type === 'in' ? 'pill-aman' : 'pill-habis'}`}>
                      <Icon name={t.type === 'in' ? 'arrowDownLeft' : 'arrowUpRight'} size={12} />
                      {t.type === 'in' ? 'Masuk' : 'Keluar'}
                    </span>
                  </td>
                  <td>
                    <div className="prod-cell">
                      <span className="prod-thumb" style={{ width: 32, height: 32, borderRadius: 8, background: col + '18', color: col, borderColor: col + '30' }}>
                        <Icon name={getCategoryIcon(c)} size={15} />
                      </span>
                      <div className="prod-meta">
                        <p className="cell-name">{p?.name ?? '(produk dihapus)'}</p>
                        {p?.sku && <span className="sku-code">{p.sku}</span>}
                      </div>
                    </div>
                  </td>
                  <td className={`num trx-qty ${t.type}`}>{t.type === 'in' ? '+' : '−'}{t.qty}</td>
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
