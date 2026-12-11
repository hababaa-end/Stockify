// src/components/CategoryEmblem.jsx — Bespoke Minimalist Duotone-Gradient Isometric SVG Emblems
import { getCategoryKind } from '../categoryVisuals'

// Custom crafted layered vector marks (Obsidian + Warm Orange metallic duotone)
function CategoryEmblem({ category, size = 38, variant = 'tile' }) {
  const kind = getCategoryKind(category)
  const uid = `em-${kind}-${size}`

  const renderGlyph = () => {
    switch (kind) {
      case 'electronics':
        return (
          <g>
            {/* Sleek dark monitor/chip monolith with glowing orange core */}
            <rect x="4" y="6" width="24" height="16" rx="4" fill={`url(#${uid}-dark)`} />
            <rect x="6.5" y="8.5" width="19" height="11" rx="2" fill="#0B0D12" />
            <rect x="9" y="11" width="7" height="2.4" rx="1.2" fill={`url(#${uid}-orange)`} />
            <rect x="9" y="15" width="12" height="1.8" rx="0.9" fill="#FFFFFF" opacity="0.28" />
            <path d="M12.5 22h7l1.2 3.2a.8.8 0 0 1-.75 1.08h-7.9a.8.8 0 0 1-.75-1.08L12.5 22Z" fill={`url(#${uid}-dark)`} />
          </g>
        )
      case 'packaging':
        return (
          <g>
            {/* Minimalist isometric parcel box with vibrant orange sealing tape */}
            <path d="M16 4.5 27 10.2v11.6L16 27.5 5 21.8V10.2L16 4.5Z" fill={`url(#${uid}-dark)`} />
            <path d="M16 4.5 27 10.2 16 15.8 5 10.2 16 4.5Z" fill="#FFFFFF" opacity="0.14" />
            <path d="M16 15.8v11.7L27 21.8V10.2L16 15.8Z" fill="#000000" opacity="0.25" />
            <path d="M11 7.1 21.5 12.6v4.6l-3.2 1.7v-4.6L7.8 8.8 11 7.1Z" fill={`url(#${uid}-orange)`} />
          </g>
        )
      case 'stationery':
        return (
          <g>
            {/* Architectural paper sheet + precision fountain pen nib */}
            <rect x="6" y="4.5" width="15" height="20" rx="3.2" fill={`url(#${uid}-dark)`} />
            <rect x="9.5" y="9" width="8" height="1.8" rx="0.9" fill="#FFFFFF" opacity="0.4" />
            <rect x="9.5" y="13" width="6" height="1.8" rx="0.9" fill="#FFFFFF" opacity="0.24" />
            <path d="M23.8 11.2 26.8 14.2 18.6 22.4 14.5 23.5 15.6 19.4 23.8 11.2Z" fill={`url(#${uid}-orange)`} />
            <circle cx="24" cy="14" r="1.2" fill="#FFFFFF" opacity="0.7" />
          </g>
        )
      case 'cleaning':
        return (
          <g>
            {/* Sculpted teardrop + precision sparkle */}
            <path d="M15.2 5.2c.4-.6 1.2-.6 1.6 0 2.6 3.9 7.2 9.4 7.2 13.4a8 8 0 1 1-16 0c0-4 4.6-9.5 7.2-13.4Z" fill={`url(#${uid}-dark)`} />
            <path d="M13 19.2c0 2.2 1.5 3.6 3.5 3.6" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.4" fill="none" />
            <path d="M23.5 6.5 24.4 9l2.5.9-2.5.9-.9 2.5-.9-2.5-2.5-.9 2.5-.9.9-2.5Z" fill={`url(#${uid}-orange)`} />
          </g>
        )
      case 'warehouse':
        return (
          <g>
            {/* Industrial safety hard-hat / logistics badge */}
            <path d="M6.5 19.5a9.5 9.5 0 0 1 19 0v1.5h-19v-1.5Z" fill={`url(#${uid}-dark)`} />
            <rect x="14.2" y="8.5" width="3.6" height="11" rx="1.8" fill={`url(#${uid}-orange)`} />
            <rect x="4.5" y="20.2" width="23" height="3.6" rx="1.8" fill={`url(#${uid}-orange)`} />
            <path d="M10 13.5c-.9 1.2-1.4 2.8-1.5 4.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.32" fill="none" />
          </g>
        )
      case 'pantry':
      default:
        return (
          <g>
            {/* Minimalist architectural coffee vessel with warm orange steam */}
            <path d="M6.5 13h15v7.5a5.5 5.5 0 0 1-5.5 5.5H12a5.5 5.5 0 0 1-5.5-5.5V13Z" fill={`url(#${uid}-dark)`} />
            <path d="M21.5 14.8h2.2a2.6 2.6 0 0 1 0 5.2h-2.2" stroke={`url(#${uid}-dark)`} strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M11 9.8c0-1.4 1.3-1.6 1.3-3" stroke={`url(#${uid}-orange)`} strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M15.8 9.8c0-1.4 1.3-1.6 1.3-3" stroke={`url(#${uid}-orange)`} strokeWidth="2" strokeLinecap="round" fill="none" />
            <rect x="9.5" y="16" width="9" height="2" rx="1" fill="#FFFFFF" opacity="0.22" />
          </g>
        )
    }
  }

  const svgSize = Math.round(size * 0.68)

  if (variant === 'inline') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
        <defs>
          <linearGradient id={`${uid}-dark`} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--emblem-dark-1)" />
            <stop offset="100%" stopColor="var(--emblem-dark-2)" />
          </linearGradient>
          <linearGradient id={`${uid}-orange`} x1="6" y1="6" x2="26" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EAA880" />
            <stop offset="100%" stopColor="#BD6239" />
          </linearGradient>
        </defs>
        {renderGlyph()}
      </svg>
    )
  }

  return (
    <span className="emblem-tile" style={{ width: size, height: size }}>
      <svg width={svgSize} height={svgSize} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-dark`} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--emblem-dark-1)" />
            <stop offset="100%" stopColor="var(--emblem-dark-2)" />
          </linearGradient>
          <linearGradient id={`${uid}-orange`} x1="6" y1="6" x2="26" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EAA880" />
            <stop offset="100%" stopColor="#BD6239" />
          </linearGradient>
        </defs>
        {renderGlyph()}
      </svg>
    </span>
  )
}

export default CategoryEmblem
