// src/components/StatusPill.jsx
import { labelStatus, statusStok } from '../utils'

function StatusPill({ product }) {
  const s = statusStok(product)
  return <span className={`pill pill-${s}`}>{labelStatus[s]}</span>
}

export default StatusPill