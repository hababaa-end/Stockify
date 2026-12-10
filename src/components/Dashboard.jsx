// src/components/Dashboard.jsx — Modern Logistics Bento Dashboard
import Icon from './Icon'
import StatusPill from './StatusPill'
import StockMeter from './StockMeter'
import { getCategoryColor, getCategoryIcon } from '../categoryVisuals'
import { rupiah, statusStok, tanggalJam } from '../utils'

function Dashboard({ products, categories, transactions, onNavigate }) {
  const totalStok = products.reduce((s, p) => s + p.stock, 0)
  const totalNilai = products.reduce((s, p) => s + p.stock * p.price, 0)
  const perhatian = products.filter((p) => statusStok(p) !== 'aman').sort((a, b) => a.stock - b.stock)
  const hariIni = new Date().toDateString()
  const trxHariIni = transactions.filter((t) => new Date(t.date).toDateString() === hariIni)
  const masukHariIni = trxHariIni.filter((t) => t.type === 'in').reduce((s, t) => s + t.qty, 0)
  const keluarHariIni = trxHariIni.filter((t) => t.type === 'out').reduce((s, t) => s + t.qty, 0)

  const stats = [
    { label: 'Total Produk', value: products.length, sub: `${categories.length} kategori`, icon: 'package', tone: 'neutral', ke: 'produk' },
    { label: 'Total Unit Stok', value: totalStok.toLocaleString('id-ID'), sub: rupiah(totalNilai), icon: 'layers', tone: 'green', ke: 'laporan' },
    { label: 'Perlu Perhatian', value: perhatian.length, sub: 'habis / menipis', icon: 'alert', tone: perhatian.length > 0 ? 'red' : 'green', ke: 'produk', opts: { status: 'menipis' } },
    { label: 'Transaksi Hari Ini', value: trxHariIni.length, sub: `+${masukHariIni} / −${keluarHariIni} unit`, icon: 'repeat', tone: 'accent', ke: 'riwayat' },
  ]

  const perKategori = categories.map((c) => ({
    ...c,
    total: products.filter((p) => p.categoryId === c.id).reduce((s, p) => s + p.stock, 0),
  }))
  const terpadat = [...perKategori].sort((a, b) => b.total - a.total)[0]
  const pctTerpadat = terpadat && totalStok > 0 ? Math.round((terpadat.total / totalStok) * 100) : 0

  const aktivitas = [...Array(7)].map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const trx = transactions.filter((t) => new Date(t.date).toDateString() === d.toDateString())
    return {
      label: d.toLocaleDateString('id-ID', { weekday: 'short' }),
      isToday: i === 6,
      masuk: trx.filter((t) => t.type === 'in').reduce((s, t) => s + t.qty, 0),
      keluar: trx.filter((t) => t.type === 'out').reduce((s, t) => s + t.qty, 0),
    }
  })
  const totalMasuk7 = aktivitas.reduce((s, a) => s + a.masuk, 0)
  const totalKeluar7 = aktivitas.reduce((s, a) => s + a.keluar, 0)
  const maxAktivitas = Math.max(10, ...aktivitas.flatMap((a) => [a.masuk, a.keluar]))
  const midAktivitas = Math.round(maxAktivitas / 2)

  const getProduk = (id) => products.find((p) => p.id === id)
  const getKategori = (id) => categories.find((c) => c.id === id)
  const sekarang = new Date()

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Ringkasan Gudang</h1>
          <p>Pantau pergerakan stok, barang kritis, dan distribusi kategori</p>
        </div>
        <div className="page-head-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('keluar')}>
            <Icon name="out" size={15} /> Stock Out
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => onNavigate('masuk')}>
            <Icon name="in" size={15} /> Stock In
          </button>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((s) => (
          <div
            key={s.label}
            className={`stat-card ${s.ke ? 'clickable' : ''}`}
            onClick={s.ke ? () => onNavigate(s.ke, s.opts) : undefined}
          >
            <div className="stat-top">
              <span className="stat-label">{s.label}</span>
              <span className={`stat-icon tone-${s.tone}`}><Icon name={s.icon} size={17} /></span>
            </div>
            <div className="stat-bottom">
              <span className="stat-value">{s.value}</span>
              <span className="stat-sub">{s.sub}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-mid">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Aktivitas Stok (7 Hari)</h3>
              <p className="card-head-sub">Volume barang masuk dan keluar per hari</p>
            </div>
            <span className="legend">
              <span className="legend-item"><i className="dot dot-in" />Masuk</span>
              <span className="legend-item"><i className="dot dot-out" />Keluar</span>
            </span>
          </div>

          <div className="chart-summary">
            <div className="chart-kpi">
              <b>+{totalMasuk7.toLocaleString('id-ID')}</b>
              <span>unit masuk</span>
            </div>
            <div className="chart-kpi">
              <b>−{totalKeluar7.toLocaleString('id-ID')}</b>
              <span>unit keluar</span>
            </div>
          </div>

          <div className="plot-shell">
            <div className="plot-yaxis" aria-hidden="true">
              <span>{maxAktivitas}</span>
              <span>{midAktivitas}</span>
              <span>0</span>
            </div>
            <div className="plot">
              {aktivitas.map((a) => (
                <div className={`day ${a.isToday ? 'today' : ''}`} key={a.label}>
                  <span className="day-tooltip">+{a.masuk} masuk · −{a.keluar} keluar</span>
                  <div className="day-bars">
                    <span
                      className={`vbar vbar-in ${a.masuk === 0 ? 'zero' : ''}`}
                      style={{ height: `${Math.max(a.masuk ? 7 : 3, (a.masuk / maxAktivitas) * 100)}%` }}
                    />
                    <span
                      className={`vbar vbar-out ${a.keluar === 0 ? 'zero' : ''}`}
                      style={{ height: `${Math.max(a.keluar ? 7 : 3, (a.keluar / maxAktivitas) * 100)}%` }}
                    />
                  </div>
                  <span className="day-label">{a.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Transaksi Terbaru</h3>
              <p className="card-head-sub">Pergerakan stok terakhir</p>
            </div>
            <button className="link-btn" onClick={() => onNavigate('riwayat')}>
              Lihat semua <Icon name="chevronRight" size={14} />
            </button>
          </div>
          {transactions.length === 0 ? (
            <p className="empty">Belum ada transaksi tercatat.</p>
          ) : (
            transactions.slice(0, 5).map((t) => {
              const p = getProduk(t.productId)
              return (
                <div className="tile" key={t.id}>
                  <span className={`tile-ico ${t.type}`}>
                    <Icon name={t.type === 'in' ? 'arrowDownLeft' : 'arrowUpRight'} size={16} />
                  </span>
                  <div className="tile-info">
                    <p>{p?.name ?? '(produk dihapus)'}</p>
                    <span className="tile-sub">{tanggalJam(t.date)} · {t.user}</span>
                  </div>
                  <span className={`tile-qty ${t.type}`}>{t.type === 'in' ? '+' : '−'}{t.qty}</span>
                </div>
              )
            })
          )}
        </section>
      </div>

      <div className="dash-low">
        <section className="card table-card">
          <div className="card-head">
            <div>
              <h3>Stok Perlu Perhatian</h3>
              <p className="card-head-sub">Barang di bawah atau menyentuh batas minimum</p>
            </div>
            <button className="link-btn" onClick={() => onNavigate('produk')}>
              Kelola produk <Icon name="chevronRight" size={14} />
            </button>
          </div>
          {perhatian.length === 0 ? (
            <p className="empty"><Icon name="check" size={16} /> Semua stok dalam kondisi aman</p>
          ) : (
            <div className="table-wrap inner">
              <table>
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th className="num">Level Stok</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {perhatian.map((p) => {
                    const cat = getKategori(p.categoryId)
                    const col = getCategoryColor(cat)
                    return (
                      <tr key={p.id} style={{ cursor: 'pointer' }} onClick={() => onNavigate('masuk', { productId: p.id })}>
                        <td>
                          <div className="prod-cell">
                            <span className="prod-thumb" style={{ background: col + '18', color: col, borderColor: col + '30' }}>
                              <Icon name={getCategoryIcon(cat)} size={17} />
                            </span>
                            <div className="prod-meta">
                              <p className="cell-name">{p.name}</p>
                              <span className="sku-code">{p.sku}</span>
                            </div>
                          </div>
                        </td>
                        <td className="num">
                          <div className="stock-cell">
                            <span className="stock-cell-top"><b>{p.stock}</b><span className="cell-sub">/ min {p.minStock} {p.unit}</span></span>
                            <StockMeter stock={p.stock} minStock={p.minStock} segments={8} compact />
                          </div>
                        </td>
                        <td><StatusPill product={p} /></td>
                        <td className="num">
                          <button
                            className="icon-act"
                            onClick={(e) => { e.stopPropagation(); onNavigate('masuk', { productId: p.id }) }}
                            title="Restok barang ini"
                          >
                            <Icon name="plus" size={15} />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card card-dark">
          <div className="card-head">
            <h3>Ringkasan Hari Ini</h3>
            <span className="pill" style={{ background: 'rgba(255, 107, 53, 0.18)', color: '#ff8a5c' }}>
              <Icon name="zap" size={12} /> Live
            </span>
          </div>

          <p className="rail-date">
            {sekarang.getDate()} {sekarang.toLocaleDateString('id-ID', { month: 'long' })}
          </p>
          <p className="cell-sub">{sekarang.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric' })}</p>

          <div className="rail-stats">
            <div className="rail-stat-box">
              <div className="rail-stat-head">
                <span>Masuk</span>
                <Icon name="arrowDownLeft" size={14} />
              </div>
              <b>+{masukHariIni}</b>
            </div>
            <div className="rail-stat-box">
              <div className="rail-stat-head">
                <span>Keluar</span>
                <Icon name="arrowUpRight" size={14} />
              </div>
              <b>−{keluarHariIni}</b>
            </div>
          </div>

          {terpadat && (
            <div className="rail-top">
              <p className="cell-sub">Kategori terpadat</p>
              <div className="rail-top-row">
                <span className="rail-top-name">{terpadat.name}</span>
                <span className="rail-top-pct">{pctTerpadat}%</span>
              </div>
              <div className="rail-bar">
                <span style={{ width: `${Math.max(4, pctTerpadat)}%` }} />
              </div>
              <p className="cell-sub">
                {terpadat.total.toLocaleString('id-ID')} dari {totalStok.toLocaleString('id-ID')} total unit gudang
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Dashboard
