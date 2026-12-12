// src/components/StatusPill.jsx — Quiet semantic status dot + sentence-case label
import { labelStatus, statusStok } from '../utils'

function StatusPill({ product }) {
  const s = statusStok(product)
  return (
    <span className={`status-tag status-${s}`}>
      <span className="status-dot" aria-hidden="true" />
      <span>{labelStatus[s]}</span>
    </span>
  )
}

export default StatusPill
