// src/components/Dashboard.jsx
import Icon from './Icon'
import StatusPill from './StatusPill'
import { tanggalJam, statusStok } from '../utils'

function Dashboard({ products, categories, transactions, onNavigate }) {
  const totalStok = products.reduce((s, p) => s + p.stock, 0)
  const perhatian = products.filter((p) => statusStok(p) !== 'aman').sort((a, b) => a.stock - b.stock)
  const hariIni = new Date().toDateString()
  const trxHariIni = transactions.filter((t) => new Date(t.date).toDateString() === hariIni)
  const masukHariIni = trxHariIni.filter((t) => t.type === 'in').reduce((s, t) => s + t.qty, 0)
  const keluarHariIni = trxHariIni.filter((t) => t.type === 'out').reduce((s, t) => s + t.qty, 0)

  const stats = [
    { label: 'Total Produk', value: products.length, sub: 'jenis barang', icon: 'box', color: '#3d7bff' },
    { label: 'Total Stok', value: totalStok.toLocaleString('id-ID'), sub: 'unit tersedia', icon: 'layers', color: '#12d6a4' },
    { label: 'Stok Bermasalah', value: perhatian.length, sub: 'habis / menipis', icon: 'alert', color: '#f2338a', ke: 'produk' },
    { label: 'Transaksi Hari Ini', value: trxHariIni.length, sub: 'masuk & keluar', icon: 'repeat', color: '#a48fff', ke: 'riwayat' },
  ]

  const perKategori = categories.map((c) => ({
    ...c,
    total: products.filter((p) => p.categoryId === c.id).reduce((s, p) => s + p.stock, 0),
  }))
  const terpadat = [...perKategori].sort((a, b) => b.total - a.total)[0]
  const maxKategori = Math.max(1, ...perKategori.map((c) => c.total))

  const aktivitas = [...Array(7)].map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const trx = transactions.filter((t) => new Date(t.date).toDateString() === d.toDateString())
    return {
      label: d.toLocaleDateString('id-ID', { weekday: 'short' }),
      masuk: trx.filter((t) => t.type === 'in').reduce((s, t) => s + t.qty, 0),
      keluar: trx.filter((t) => t.type === 'out').reduce((s, t) => s + t.qty, 0),
    }
  })
  const maxAktivitas = Math.max(1, ...aktivitas.flatMap((a) => [a.masuk, a.keluar]))
  const namaProduk = (id) => products.find((p) => p.id === id)?.name ?? '(produk dihapus)'
  const sekarang = new Date()

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Ringkasan persediaan gudang kamu</p>
        </div>
        <span className="head-chip"><Icon name="calendar" size={14} /> 7 hari terakhir</span>
      </div>

      <div className="stats-grid">
        {stats.map((s) => (
          <div
            key={s.label}
            className={`stat-card ${s.ke ? 'clickable' : ''}`}
            onClick={s.ke ? () => onNavigate(s.ke) : undefined}
          >
            <span className="stat-icon" style={{ background: s.color }}><Icon name={s.icon} size={20} /></span>
            <span>
              <span className="stat-label">{s.label}</span>
              <span className="stat-value">{s.value}</span>
              <span className="stat-sub">{s.sub}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="dash-mid">
        <section className="card">
          <div className="card-head">
            <h3>Aktivitas Stok</h3>
            <span className="legend"><i className="dot dot-in" />Masuk <i className="dot dot-out" />Keluar</span>
          </div>
          <div className="plot">
            <span className="plot-max">{maxAktivitas}</span>
            {aktivitas.map((a) => (
              <div className="day" key={a.label}>
                <div className="day-bars">
                  <span className={`vbar vbar-in ${a.masuk === 0 ? 'zero' : ''}`} title={`Masuk: ${a.masuk}`}
                    style={{ height: `${Math.max(a.masuk ? 6 : 2, (a.masuk / maxAktivitas) * 100)}%` }} />
                  <span className={`vbar vbar-out ${a.keluar === 0 ? 'zero' : ''}`} title={`Keluar: ${a.keluar}`}
                    style={{ height: `${Math.max(a.keluar ? 6 : 2, (a.keluar / maxAktivitas) * 100)}%` }} />
                </div>
                <span className="day-label">{a.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h3>Transaksi Terbaru</h3>
            <button className="link-btn" onClick={() => onNavigate('riwayat')}>Lihat semua</button>
          </div>
          {transactions.slice(0, 4).map((t, i) => (
            <div className={`tile ${i === 0 ? 'filled' : ''}`} key={t.id}>
              <span className="tile-ico" style={i === 0 ? { background: 'rgba(255,255,255,.22)', color: '#fff' } : { background: t.type === 'in' ? '#e6fbf5' : '#fdeef5', color: t.type === 'in' ? '#0eb88a' : '#f2338a' }}>
                <Icon name={t.type} size={16} />
              </span>
              <div className="tile-info">
                <p>{namaProduk(t.productId)}</p>
                <span className="tile-sub">{tanggalJam(t.date)} · {t.user}</span>
              </div>
              <span className={`tile-qty ${t.type}`}>{t.type === 'in' ? '+' : '−'}{t.qty}</span>
            </div>
          ))}
        </section>
      </div>

      <div className="dash-low">
        <section className="card table-card">
          <div className="card-head">
            <h3>Stok Perlu Perhatian</h3>
            <button className="link-btn" onClick={() => onNavigate('produk')}>Kelola produk</button>
          </div>
          {perhatian.length === 0 ? (
            <p className="empty"><Icon name="check" size={16} /> Semua stok aman</p>
          ) : (
            <div className="table-wrap inner">
              <table>
                <thead><tr><th>Produk</th><th>Sisa</th><th>Min</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {perhatian.map((p) => (
                    <tr key={p.id}>
                      <td><p className="cell-name">{p.name}</p><p className="cell-sub">{p.sku}</p></td>
                      <td className="num"><b>{p.stock}</b> {p.unit}</td>
                      <td className="num">{p.minStock}</td>
                      <td><StatusPill product={p} /></td>
                      <td><button className="icon-act" onClick={() => onNavigate('produk')} title="Kelola"><Icon name="chevronRight" size={16} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head"><h3>Hari Ini</h3></div>
          <p className="rail-date">{sekarang.getDate()} {sekarang.toLocaleDateString('id-ID', { month: 'long' })}</p>
          <p className="cell-sub">{sekarang.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric' })}</p>
          <div className="rail-row">
            <span className="tile-ico" style={{ background: '#e6fbf5', color: '#0eb88a' }}><Icon name="in" size={15} /></span>
            <p>Barang masuk</p><b>{masukHariIni}</b>
          </div>
          <div className="rail-row">
            <span className="tile-ico" style={{ background: '#fdeef5', color: '#f2338a' }}><Icon name="out" size={15} /></span>
            <p>Barang keluar</p><b>{keluarHariIni}</b>
          </div>
          {terpadat && (
            <div className="rail-top">
              <p className="cell-sub">Kategori terpadat</p>
              <p className="cell-name">{terpadat.name}</p>
              <div className="rail-bar"><span style={{ width: `${(terpadat.total / maxKategori) * 100}%`, background: terpadat.color }} /></div>
              <p className="cell-sub">{terpadat.total.toLocaleString('id-ID')} unit</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Dashboard