// src/components/StockMeter.jsx — Quiet 3px threshold bar (signature warehouse stock-limit indicator)
import { statusStok } from '../utils'

function StockMeter({ stock, minStock, compact = false }) {
  const status = statusStok({ stock, minStock })
  const maxRef = Math.max(minStock * 2.5, 10)
  const pct = stock === 0 ? 0 : Math.min(100, Math.round((stock / maxRef) * 100))
  const minMark = Math.min(85, Math.round((minStock / maxRef) * 100))

  return (
    <div
      className={`stock-bar stock-bar-${status} ${compact ? 'compact' : ''}`}
      title={`Stok ${stock} · Minimum ${minStock}`}
      aria-label={`Stok ${stock} dari minimum ${minStock}, status ${status}`}
    >
      <div className="stock-bar-track">
        <span className="stock-bar-fill" style={{ width: `${pct}%` }} />
        {minStock > 0 && <span className="stock-bar-min" style={{ left: `${minMark}%` }} aria-hidden="true" />}
      </div>
    </div>
  )
}

export default StockMeter
