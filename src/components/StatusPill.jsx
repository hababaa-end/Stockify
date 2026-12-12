// src/components/StatusPill.jsx
import { labelStatus, statusStok } from '../utils'

function StatusPill({ product }) {
  const s = statusStok(product)
  return (
    <span className={`pill pill-${s}`}>
      <span className="pill-dot" aria-hidden="true" />
      {labelStatus[s]}
    </span>
  )
}

export default StatusPill
