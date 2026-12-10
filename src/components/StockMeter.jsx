// src/components/StockMeter.jsx — Segmented Stock Level Bar ala Modern Logistics Bento
import { statusStok } from '../utils'

function StockMeter({ stock, minStock, segments = 10, compact = false }) {
  const status = statusStok({ stock, minStock })
  const target = Math.max(minStock * 2.5, 10)
  const ratio = stock === 0 ? 0 : Math.min(1, stock / target)
  const filled = stock === 0 ? 0 : Math.max(1, Math.round(ratio * segments))
  const pct = Math.min(100, Math.round((stock / Math.max(1, minStock * 2)) * 100))

  return (
    <div
      className={`stock-meter stock-meter-${status} ${compact ? 'compact' : ''}`}
      title={`Stok ${stock} · Min ${minStock} (${pct}% kapasitas aman)`}
      aria-label={`Level stok ${status}, ${stock} dari minimum ${minStock}`}
    >
      <div className="meter-bars" aria-hidden="true">
        {Array.from({ length: segments }, (_, i) => (
          <span key={i} className={`meter-tick ${i < filled ? 'on' : ''}`} />
        ))}
      </div>
    </div>
  )
}

export default StockMeter
