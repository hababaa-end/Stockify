// src/components/StockMeter.jsx — Sleek Horizontal Capsule Progress Bar ala Reference 3 (HReazec)
import { statusStok } from '../utils'

function StockMeter({ stock, minStock, compact = false }) {
  const status = statusStok({ stock, minStock })
  const target = Math.max(minStock * 2.5, 10)
  const pct = stock === 0 ? 6 : Math.max(12, Math.min(100, Math.round((stock / target) * 100)))

  return (
    <div
      className={`capsule-meter capsule-meter-${status} ${compact ? 'compact' : ''}`}
      title={`Stok ${stock} · Minimum ${minStock}`}
      aria-label={`Level stok ${status}, ${stock} dari minimum ${minStock}`}
    >
      <div className="capsule-track">
        <span className="capsule-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default StockMeter
