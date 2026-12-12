// src/components/Sidebar.jsx — Quiet, dense, 4px-aligned navigation
import Icon from './Icon'

function Sidebar({ page, onNavigate, open, onClose, alertCount, isAdmin }) {
  const GRUP = [
    {
      judul: 'Menu utama',
      items: [
        { id: 'dashboard', icon: 'grid', label: 'Dashboard' },
        { id: 'produk', icon: 'package', label: 'Produk' },
        { id: 'kategori', icon: 'layers', label: 'Kategori' },
      ],
    },
    {
      judul: 'Pergerakan stok',
      items: [
        { id: 'masuk', icon: 'in', label: 'Stock In' },
        { id: 'keluar', icon: 'out', label: 'Stock Out' },
        { id: 'riwayat', icon: 'clock', label: 'Riwayat' },
        { id: 'laporan', icon: 'chart', label: 'Laporan' },
        ...(isAdmin ? [{ id: 'pengguna', icon: 'users', label: 'Pengguna' }] : []),
      ],
    },
  ]

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <button type="button" className="brand" onClick={() => onNavigate('dashboard')}>
          <img src="/logo.svg" alt="Stockify" className="brand-logo" />
          <span className="brand-name">Stockify</span>
        </button>
        <button type="button" className="icon-btn sidebar-close" onClick={onClose} aria-label="Tutup menu">
          <Icon name="x" size={16} />
        </button>
      </div>

      <nav className="menu" aria-label="Navigasi utama">
        {GRUP.map((g) => (
          <div className="menu-grup" key={g.judul}>
            <p className="menu-judul">{g.judul}</p>
            {g.items.map((m) => (
              <button
                type="button"
                key={m.id}
                className={`menu-item ${page === m.id ? 'active' : ''}`}
                onClick={() => onNavigate(m.id)}
              >
                <span className="menu-ico"><Icon name={m.icon} size={16} /></span>
                <span className="menu-label">{m.label}</span>
                {m.id === 'produk' && alertCount > 0 && (
                  <span className="menu-count mono">{alertCount}</span>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
