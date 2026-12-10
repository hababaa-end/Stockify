// src/components/Dashboard.jsx — Cohesive Obsidian + Warm Orange Bento + Gradient SVG Chart
import { useState } from 'react'
import Icon from './Icon'
import StatusPill from './StatusPill'
import StockMeter from './StockMeter'
import CategoryEmblem from './CategoryEmblem'
import { rupiah, statusStok, tanggalJam } from '../utils'

function ActivitySvgChart({ data }) {
  const [hovered, setHovered] = useState(null)
  const W = 560
  const H = 200
  const padL = 36
  const padR = 14
  const padT = 18
  const padB = 28
  const chartW = W - padL - padR
  const chartH = H - padT - padB

  const maxVal = Math.max(10, ...data.flatMap((d) => [d.masuk, d.keluar]))
  const stepX = chartW / data.length
  const yFor = (v) => padT + chartH - (v / maxVal) * chartH

  // Smooth curve through net movement / incoming volume (ala Ref 2 Delivery Breakdown)
  const pts = data.map((d, i) => ({
    x: padL + stepX * i + stepX / 2,
    yIn: yFor(d.masuk),
    yOut: yFor(d.keluar),
    yTotal: yFor(Math.max(d.masuk, d.keluar)),
  }))

  const smoothPath = (points, key) => {
    if (points.length < 2) return ''
    let d = `M ${points[0].x} ${points[0][key]}`
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i]
      const p1 = points[i + 1]
      const cx = (p0.x + p1.x) / 2
      d += ` C ${cx} ${p0[key]}, ${cx} ${p1[key]}, ${p1.x} ${p1[key]}`
    }
    return d
  }

  const lineD = smoothPath(pts, 'yIn')
  const areaD = lineD
    ? `${lineD} L ${pts[pts.length - 1].x} ${padT + chartH} L ${pts[0].x} ${padT + chartH} Z`
    : ''

  const activeDay = hovered !== null ? data[hovered] : null

  return (
    <div className="svg-chart-shell">
      <div className="chart-summary" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
          <div className="chart-kpi">
            <b>+{data.reduce((s, d) => s + d.masuk, 0).toLocaleString('id-ID')}</b>
            <span>masuk (7h)</span>
          </div>
          <div className="chart-kpi">
            <b>−{data.reduce((s, d) => s + d.keluar, 0).toLocaleString('id-ID')}</b>
            <span>keluar (7h)</span>
          </div>
        </div>
        {activeDay && (
          <span className="chart-pill-tip">
            <span>{activeDay.label}</span>
            <span className="tip-in">+{activeDay.masuk}</span>
            <span className="tip-out">−{activeDay.keluar}</span>
          </span>
        )}
      </div>

      <svg className="svg-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Grafik aktivitas stok 7 hari terakhir">
        <defs>
          <linearGradient id="area-orange" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF5A1F" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#FF5A1F" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="bar-orange" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF7A45" />
            <stop offset="100%" stopColor="#E5480E" />
          </linearGradient>
          <linearGradient id="bar-charcoal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--emblem-dark-1)" />
            <stop offset="100%" stopColor="var(--emblem-dark-2)" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines + Y ticks */}
        {[0, 0.5, 1].map((t) => {
          const y = padT + chartH * (1 - t)
          const label = Math.round(maxVal * t)
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} className="chart-grid-line" />
              <text x={padL - 8} y={y + 3.5} textAnchor="end" className="chart-axis-text">
                {label}
              </text>
            </g>
          )
        })}

        {/* Ambient area glow + smooth trend curve */}
        <path d={areaD} fill="url(#area-orange)" />
        <path d={lineD} fill="none" stroke="#FF5A1F" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />

        {/* Bars + interactive hover zones */}
        {data.map((d, i) => {
          const cx = pts[i].x
          const hIn = Math.max(d.masuk ? 6 : 3, (d.masuk / maxVal) * chartH)
          const hOut = Math.max(d.keluar ? 6 : 3, (d.keluar / maxVal) * chartH)
          const isHov = hovered === i
          return (
            <g
              key={d.label}
              className="chart-hover-col"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x={padL + stepX * i + 4}
                y={padT}
                width={stepX - 8}
                height={chartH}
                rx="8"
                fill="var(--accent)"
                opacity={isHov ? 0.06 : 0}
              />
              {/* Masuk bar */}
              <rect
                x={cx - 14}
                y={padT + chartH - hIn}
                width="12"
                height={hIn}
                rx="4"
                fill="url(#bar-orange)"
                opacity={d.masuk === 0 ? 0.2 : 1}
              />
              {/* Keluar bar */}
              <rect
                x={cx + 2}
                y={padT + chartH - hOut}
                width="12"
                height={hOut}
                rx="4"
                fill="url(#bar-charcoal)"
                opacity={d.keluar === 0 ? 0.2 : 0.85}
              />
              {/* Trend point */}
              {d.masuk > 0 && (
                <circle
                  cx={cx}
                  cy={pts[i].yIn}
                  r={isHov ? 4.5 : 3}
                  fill="#FF5A1F"
                  stroke="var(--surface)"
                  strokeWidth="2"
                />
              )}
              <text
                x={cx}
                y={H - 8}
                textAnchor="middle"
                className={`chart-day-text ${d.isToday ? 'today' : ''}`}
              >
                {d.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function Dashboard({ products, categories, transactions, onNavigate }) {
  const totalStok = products.reduce((s, p) => s + p.stock, 0)
  const totalNilai = products.reduce((s, p) => s + p.stock * p.price, 0)
  const perhatian = products.filter((p) => statusStok(p) !== 'aman').sort((a, b) => a.stock - b.stock)
  const hariIni = new Date().toDateString()
  const trxHariIni = transactions.filter((t) => new Date(t.date).toDateString() === hariIni)
  const masukHariIni = trxHariIni.filter((t) => t.type === 'in').reduce((s, t) => s + t.qty, 0)
  const keluarHariIni = trxHariIni.filter((t) => t.type === 'out').reduce((s, t) => s + t.qty, 0)

  const stats = [
    { label: 'Total Nilai Stok', value: rupiah(totalNilai), sub: `${totalStok.toLocaleString('id-ID')} unit tersedia`, icon: 'layers', hero: true, money: true, ke: 'laporan' },
    { label: 'Katalog Produk', value: products.length, sub: `${categories.length} kategori aktif`, icon: 'package', tone: 'dark', ke: 'produk' },
    { label: 'Perlu Perhatian', value: perhatian.length, sub: perhatian.length > 0 ? 'segera restok' : 'semua stok aman', icon: 'alert', tone: perhatian.length > 0 ? 'accent' : 'neutral', ke: 'produk', opts: { status: 'menipis' } },
    { label: 'Aktivitas Hari Ini', value: trxHariIni.length, sub: `+${masukHariIni} / −${keluarHariIni} unit`, icon: 'repeat', tone: 'neutral', ke: 'riwayat' },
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

  const getProduk = (id) => products.find((p) => p.id === id)
  const getKategori = (id) => categories.find((c) => c.id === id)
  const sekarang = new Date()

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Ringkasan Gudang</h1>
          <p>Pantau valuasi, pergerakan stok, dan kesehatan persediaan secara real-time</p>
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
            className={`stat-card ${s.hero ? 'stat-card-hero' : ''} ${s.ke ? 'clickable' : ''}`}
            onClick={s.ke ? () => onNavigate(s.ke, s.opts) : undefined}
          >
            <div className="stat-top">
              <span className="stat-label">{s.label}</span>
              <span className={`stat-icon ${s.tone ? `tone-${s.tone}` : ''}`}><Icon name={s.icon} size={17} /></span>
            </div>
            <div className="stat-bottom">
              <span className={`stat-value ${s.money ? 'stat-money' : ''}`}>{s.value}</span>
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
              <p className="card-head-sub">Arahkan kursor pada hari untuk melihat rincian masuk &amp; keluar</p>
            </div>
            <span className="legend">
              <span className="legend-item"><i className="dot dot-in" />Masuk</span>
              <span className="legend-item"><i className="dot dot-out" />Keluar</span>
            </span>
          </div>

          <ActivitySvgChart data={aktivitas} />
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
                            <CategoryEmblem category={cat} size={36} />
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
