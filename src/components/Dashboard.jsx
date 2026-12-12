// src/components/Dashboard.jsx — Asymmetric Reference 3 (HReazec) Layout
import Icon from './Icon'
import StatusPill from './StatusPill'
import StockMeter from './StockMeter'
import CategoryEmblem from './CategoryEmblem'
import { rupiah, statusStok, tanggalJam } from '../utils'

function Dashboard({ products, categories, transactions, onNavigate }) {
  const totalStok = products.reduce((s, p) => s + p.stock, 0)
  const totalNilai = products.reduce((s, p) => s + p.stock * p.price, 0)
  const perhatian = products.filter((p) => statusStok(p) !== 'aman').sort((a, b) => a.stock - b.stock)
  const topStok = [...products].sort((a, b) => b.stock - a.stock).slice(0, 4)

  const perKategori = categories
    .map((c) => ({
      ...c,
      total: products.filter((p) => p.categoryId === c.id).reduce((s, p) => s + p.stock, 0),
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 4)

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
  const maxAktivitas = Math.max(10, ...aktivitas.map((a) => a.masuk + a.keluar))
  const midAktivitas = Math.round(maxAktivitas / 2)

  const getProduk = (id) => products.find((p) => p.id === id)
  const getKategori = (id) => categories.find((c) => c.id === id)

  return (
    <div className="page">
      <div className="dash-hreazec">
        {/* ===== LEFT MAIN COLUMN ===== */}
        <div className="dash-left">
          {/* Unified Glass KPI Strip (ala Total Employees / Project / Applicant) */}
          <div className="kpi-strip">
            <button type="button" className="kpi-item clickable" onClick={() => onNavigate('produk')}>
              <span className="kpi-medallion"><Icon name="package" size={18} /></span>
              <span className="kpi-copy">
                <span className="kpi-label">Total Produk</span>
                <span className="kpi-val">{products.length}</span>
              </span>
            </button>

            <button type="button" className="kpi-item clickable" onClick={() => onNavigate('kategori')}>
              <span className="kpi-medallion"><Icon name="layers" size={18} /></span>
              <span className="kpi-copy">
                <span className="kpi-label">Total Unit Stok</span>
                <span className="kpi-val">{totalStok.toLocaleString('id-ID')}</span>
              </span>
            </button>

            <button type="button" className="kpi-item clickable" onClick={() => onNavigate('laporan')}>
              <span className="kpi-medallion"><Icon name="chart" size={18} /></span>
              <span className="kpi-copy">
                <span className="kpi-label">Nilai Persediaan</span>
                <span className="kpi-val money">{rupiah(totalNilai)}</span>
              </span>
            </button>
          </div>

          {/* Hero Analytics Card (Capsule Bar Chart + Nested Top Sub-Card) */}
          <section className="card hero-analytics">
            <div className="hero-chart-pane">
              <div className="hero-chart-top">
                <h3>Aktivitas Stok</h3>
                <span className="hero-pill-tag">7 hari terakhir</span>
              </div>

              <div className="hero-big-num">{(totalMasuk7 + totalKeluar7).toLocaleString('id-ID')}</div>
              <p className="hero-big-sub">
                <b>+{totalMasuk7.toLocaleString('id-ID')} masuk</b>
                <span>·</span>
                <span>−{totalKeluar7.toLocaleString('id-ID')} keluar</span>
              </p>

              <div className="capsule-chart">
                <div className="capsule-yaxis" aria-hidden="true">
                  <span>{maxAktivitas}</span>
                  <span>{Math.round(maxAktivitas * 0.75)}</span>
                  <span>{midAktivitas}</span>
                  <span>{Math.round(maxAktivitas * 0.25)}</span>
                  <span>0</span>
                </div>
                <div className="capsule-cols">
                  {aktivitas.map((a) => {
                    const total = a.masuk + a.keluar
                    const pct = total === 0 ? 6 : Math.max(10, Math.round((total / maxAktivitas) * 100))
                    return (
                      <div className={`capsule-col ${a.isToday ? 'today' : ''}`} key={a.label}>
                        <span className="capsule-tip">+{a.masuk} · −{a.keluar}</span>
                        <div className="capsule-vtrack">
                          <span className="capsule-vfill" style={{ height: `${pct}%` }} />
                        </div>
                        <span className="capsule-day">{a.label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="top-subcard">
              <h4>Stok Terbesar</h4>
              <div className="top-list">
                {topStok.map((p, idx) => {
                  const cat = getKategori(p.categoryId)
                  return (
                    <div
                      key={p.id}
                      className="top-row"
                      onClick={() => onNavigate('produk', { category: p.categoryId })}
                    >
                      <div className="top-emblem-wrap">
                        <CategoryEmblem category={cat} size={36} />
                        <span className="top-rank-dot">{idx + 1}</span>
                      </div>
                      <div className="top-info">
                        <b>{p.name}</b>
                        <span>{p.stock.toLocaleString('id-ID')} {p.unit} · {p.sku}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Frosted Glass Low-Stock Table (ala Employees -> Performance) */}
          <section className="card table-card">
            <div className="card-head">
              <div>
                <h3>Stok Perlu Perhatian</h3>
                <p className="card-head-sub">Klik baris untuk langsung menambah stok barang kritis</p>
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
                      <th>Kategori</th>
                      <th className="num">Level Stok</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {perhatian.map((p) => {
                      const cat = getKategori(p.categoryId)
                      return (
                        <tr key={p.id} style={{ cursor: 'pointer' }} onClick={() => onNavigate('masuk', { productId: p.id })}>
                          <td>
                            <div className="prod-cell">
                              <CategoryEmblem category={cat} size={34} />
                              <div className="prod-meta">
                                <p className="cell-name">{p.name}</p>
                                <span className="sku-code">{p.sku}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            {cat && (
                              <span className="cat-badge">
                                <CategoryEmblem category={cat} size={14} variant="inline" />
                                {cat.name}
                              </span>
                            )}
                          </td>
                          <td className="num">
                            <div className="stock-cell">
                              <span className="stock-cell-top"><b>{p.stock}</b> <span className="cell-sub">/ {p.minStock} {p.unit}</span></span>
                              <StockMeter stock={p.stock} minStock={p.minStock} compact />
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
        </div>

        {/* ===== RIGHT RAIL COLUMN ===== */}
        <div className="dash-right">
          {/* Signature Obsidian Dark Timeline Card (ala Upcoming Meeting) */}
          <section className="obsidian-rail-card">
            <div className="obsidian-head">
              <h3>Transaksi Terbaru</h3>
              <button type="button" className="obsidian-link" onClick={() => onNavigate('riwayat')}>
                Semua <Icon name="chevronRight" size={13} />
              </button>
            </div>

            {transactions.length === 0 ? (
              <p className="empty" style={{ color: 'var(--dark-card-muted)', padding: '16px 0' }}>
                Belum ada transaksi tercatat.
              </p>
            ) : (
              <ul className="timeline-list">
                {transactions.slice(0, 4).map((t) => {
                  const p = getProduk(t.productId)
                  return (
                    <li className={`timeline-item ${t.type}`} key={t.id}>
                      <div className="timeline-copy">
                        <b>{p?.name ?? '(produk dihapus)'}</b>
                        <span>{tanggalJam(t.date)} · {t.user}</span>
                      </div>
                      <span className={`timeline-qty ${t.type}`}>
                        {t.type === 'in' ? '+' : '−'}{t.qty}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}

            <div className="obsidian-actions">
              <button type="button" className="obsidian-btn primary" onClick={() => onNavigate('masuk')}>
                <Icon name="in" size={14} /> Stock In
              </button>
              <button type="button" className="obsidian-btn" onClick={() => onNavigate('keluar')}>
                <Icon name="out" size={14} /> Stock Out
              </button>
            </div>
          </section>

          {/* Category Distribution Gradient Blocks (ala Working Format) */}
          <section className="dist-card">
            <h3>Distribusi Kategori</h3>
            <div className="dist-list">
              {perKategori.map((c) => {
                const pct = totalStok > 0 ? ((c.total / totalStok) * 100).toFixed(1) : '0.0'
                return (
                  <button
                    type="button"
                    className="dist-row"
                    key={c.id}
                    onClick={() => onNavigate('produk', { category: c.id })}
                  >
                    <div className="dist-left">
                      <span>{c.name}</span>
                      <b>{c.total.toLocaleString('id-ID')}</b>
                    </div>
                    <div className="dist-bar-box">
                      <span className="dist-bar-fill" style={{ width: `${Math.min(100, Number(pct) * 2)}%` }} />
                      <span className="dist-pct">{pct}%</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
