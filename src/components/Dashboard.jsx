// src/components/Dashboard.jsx — Quiet Chrome + Crisp Baseline SVG Chart + Side-by-Side 1280px Fit
import { useState } from 'react'
import Icon from './Icon'
import StatusPill from './StatusPill'
import StockMeter from './StockMeter'
import { getCategoryDotColor } from '../categoryVisuals'
import { rupiah, statusStok, tanggalJam } from '../utils'

function ActivityChart({ data }) {
  const [hovered, setHovered] = useState(null)
  const W = 560
  const H = 224
  const padL = 36
  const padR = 12
  const padT = 12
  const padB = 28
  const chartW = W - padL - padR
  const chartH = H - padT - padB

  const maxVal = Math.max(10, ...data.flatMap((d) => [d.masuk, d.keluar]))
  const stepX = chartW / data.length
  const totalMasuk = data.reduce((s, d) => s + d.masuk, 0)
  const totalKeluar = data.reduce((s, d) => s + d.keluar, 0)
  const active = hovered !== null ? data[hovered] : null

  return (
    <div>
      <div className="chart-readout">
        <div className="chart-total">
          <strong>{(totalMasuk + totalKeluar).toLocaleString('id-ID')}</strong>
          <span>+{totalMasuk.toLocaleString('id-ID')} masuk, −{totalKeluar.toLocaleString('id-ID')} keluar dalam 7 hari</span>
        </div>
        <span className="chart-hover-val">
          {active ? `${active.label}: +${active.masuk} / −${active.keluar}` : ''}
        </span>
      </div>

      <svg className="svg-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Grafik aktivitas stok 7 hari terakhir">
        {[0, 0.5, 1].map((t) => {
          const y = padT + chartH * (1 - t)
          const label = Math.round(maxVal * t)
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} className="chart-grid-line" />
              <text x={padL - 8} y={y + 4} textAnchor="end" className="chart-axis-text">
                {label}
              </text>
            </g>
          )
        })}

        {data.map((d, i) => {
          const cx = padL + stepX * i + stepX / 2
          const hIn = d.masuk > 0 ? Math.max(4, (d.masuk / maxVal) * chartH) : 0
          const hOut = d.keluar > 0 ? Math.max(4, (d.keluar / maxVal) * chartH) : 0
          const isHov = hovered === i
          return (
            <g
              key={d.label}
              className="chart-col-hit"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <rect
                x={padL + stepX * i + 4}
                y={padT}
                width={stepX - 8}
                height={chartH}
                rx="4"
                fill="var(--ink)"
                opacity={isHov ? 0.04 : 0}
              />
              {hIn > 0 && (
                <rect
                  x={cx - 14}
                  y={padT + chartH - hIn}
                  width="12"
                  height={hIn}
                  rx="2"
                  fill="var(--accent)"
                />
              )}
              {hOut > 0 && (
                <rect
                  x={cx + 2}
                  y={padT + chartH - hOut}
                  width="12"
                  height={hOut}
                  rx="2"
                  fill="var(--muted)"
                  opacity="0.45"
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
  const habisCount = perhatian.filter((p) => p.stock === 0).length

  const perKategori = categories
    .map((c) => ({
      ...c,
      total: products.filter((p) => p.categoryId === c.id).reduce((s, p) => s + p.stock, 0),
    }))
    .sort((a, b) => b.total - a.total)
  const maxKategori = Math.max(1, ...perKategori.map((c) => c.total))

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

  return (
    <div className="page">
      <div className="stats-row">
        <button type="button" className="stat-card clickable" onClick={() => onNavigate('produk')}>
          <span className="stat-label">Total produk</span>
          <span className="stat-figure">{products.length}</span>
          <span className="stat-delta">{categories.length} kategori aktif</span>
        </button>

        <button type="button" className="stat-card clickable" onClick={() => onNavigate('kategori')}>
          <span className="stat-label">Total unit stok</span>
          <span className="stat-figure">{totalStok.toLocaleString('id-ID')}</span>
          <span className="stat-delta">Tersedia di gudang</span>
        </button>

        <button type="button" className="stat-card clickable" onClick={() => onNavigate('laporan')}>
          <span className="stat-label">Nilai persediaan</span>
          <span className="stat-figure money">{rupiah(totalNilai)}</span>
          <span className="stat-delta">Stok × harga satuan</span>
        </button>

        <button
          type="button"
          className="stat-card clickable"
          onClick={() => onNavigate('produk', { status: perhatian.length > 0 ? 'menipis' : 'all' })}
        >
          <span className="stat-label">Perlu perhatian</span>
          <span className={`stat-figure ${perhatian.length > 0 ? 'accent' : ''}`}>{perhatian.length}</span>
          <span className="stat-delta">
            {perhatian.length === 0 ? 'Semua di atas batas min' : `${habisCount} habis, ${perhatian.length - habisCount} menipis`}
          </span>
        </button>
      </div>

      <div className="dash-split">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Aktivitas stok</h2>
              <p className="card-head-sub">Pergerakan barang 7 hari terakhir</p>
            </div>
            <div className="chart-legend">
              <span className="legend-item"><i className="legend-swatch in" />Masuk</span>
              <span className="legend-item"><i className="legend-swatch out" />Keluar</span>
            </div>
          </div>
          <ActivityChart data={aktivitas} />
        </section>

        <section className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="card-head">
            <div>
              <h2>Transaksi terbaru</h2>
              <p className="card-head-sub">Catatan masuk dan keluar terakhir</p>
            </div>
            <button type="button" className="link-btn" onClick={() => onNavigate('riwayat')}>
              Semua <Icon name="chevronRight" size={14} />
            </button>
          </div>

          <div style={{ flex: 1 }}>
            {transactions.length === 0 ? (
              <p className="empty">Belum ada transaksi tercatat</p>
            ) : (
              <ul className="feed-list">
                {transactions.slice(0, 5).map((t) => {
                  const p = getProduk(t.productId)
                  return (
                    <li className="feed-row" key={t.id}>
                      <div className="feed-main">
                        <p className="feed-title">{p?.name ?? '(produk dihapus)'}</p>
                        <p className="feed-meta">{tanggalJam(t.date)} · {t.user}</p>
                      </div>
                      <span className={`feed-qty ${t.type}`}>
                        {t.type === 'in' ? '+' : '−'}{t.qty}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div className="feed-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('masuk')}>
              <Icon name="in" size={15} /> Stock In
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('keluar')}>
              <Icon name="out" size={15} /> Stock Out
            </button>
          </div>
        </section>
      </div>

      <div className="dash-split-even">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Stok perlu perhatian</h2>
              <p className="card-head-sub">Barang di bawah atau menyentuh batas minimum</p>
            </div>
            <button type="button" className="link-btn" onClick={() => onNavigate('produk')}>
              Kelola produk <Icon name="chevronRight" size={14} />
            </button>
          </div>

          {perhatian.length === 0 ? (
            <p className="empty"><Icon name="check" size={16} /> Semua stok berada di atas batas minimum</p>
          ) : (
            <div className="table-wrap inner">
              <table className="clickable-rows">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th className="num">Sisa / Min</th>
                    <th>Status</th>
                    <th className="num">Restok</th>
                  </tr>
                </thead>
                <tbody>
                  {perhatian.map((p) => {
                    const cat = getKategori(p.categoryId)
                    return (
                      <tr key={p.id} onClick={() => onNavigate('masuk', { productId: p.id })}>
                        <td>
                          <p className="cell-name">{p.name}</p>
                          <span className="sku-meta">{p.sku}{cat ? ` · ${cat.name}` : ''}</span>
                        </td>
                        <td className="num">
                          <div className="stock-cell">
                            <span className="stock-cell-top">
                              <strong>{p.stock}</strong>
                              <span className="cell-sub">/ {p.minStock} {p.unit}</span>
                            </span>
                            <StockMeter stock={p.stock} minStock={p.minStock} compact />
                          </div>
                        </td>
                        <td><StatusPill product={p} /></td>
                        <td className="num">
                          <button
                            type="button"
                            className="icon-act"
                            style={{ marginLeft: 'auto' }}
                            onClick={(e) => { e.stopPropagation(); onNavigate('masuk', { productId: p.id }) }}
                            title="Catat stok masuk"
                            aria-label={`Restok ${p.name}`}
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

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Distribusi kategori</h2>
              <p className="card-head-sub">Porsi unit stok per kategori</p>
            </div>
            <button type="button" className="link-btn" onClick={() => onNavigate('kategori')}>
              Kategori <Icon name="chevronRight" size={14} />
            </button>
          </div>

          <div className="rank-list">
            {perKategori.map((c, idx) => {
              const pct = totalStok > 0 ? ((c.total / totalStok) * 100).toFixed(1) : '0.0'
              return (
                <button
                  type="button"
                  key={c.id}
                  className="rank-item clickable"
                  onClick={() => onNavigate('produk', { category: c.id })}
                >
                  <div className="rank-top">
                    <span className="rank-name">
                      <span className="cat-dot" style={{ background: getCategoryDotColor(c) }} />
                      <span>{c.name}</span>
                    </span>
                    <span className="rank-val">
                      {c.total.toLocaleString('id-ID')}
                      <small>{pct}%</small>
                    </span>
                  </div>
                  <div className="rank-track">
                    <span
                      className={`rank-fill ${idx === 0 ? 'lead' : ''}`}
                      style={{ width: `${Math.max(2, (c.total / maxKategori) * 100)}%` }}
                    />
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
