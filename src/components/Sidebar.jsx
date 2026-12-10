// src/components/Sidebar.jsx — Full-height Modern Sidebar
import Icon from './Icon'

function Sidebar({ page, onNavigate, open, onClose, alertCount, onReset, isAdmin, user }) {
  const GRUP = [
    {
      judul: 'Utama',
      items: [
        { id: 'dashboard', icon: 'grid', label: 'Dashboard' },
        { id: 'produk', icon: 'package', label: 'Produk' },
        { id: 'kategori', icon: 'layers', label: 'Kategori' },
      ],
    },
    {
      judul: 'Pergerakan Stok',
      items: [
        { id: 'masuk', icon: 'in', label: 'Stock In' },
        { id: 'keluar', icon: 'out', label: 'Stock Out' },
        { id: 'riwayat', icon: 'clock', label: 'Riwayat' },
      ],
    },
    {
      judul: 'Analitik',
      items: [{ id: 'laporan', icon: 'chart', label: 'Laporan' }],
    },
    ...(isAdmin ? [{
      judul: 'Administrasi',
      items: [{ id: 'pengguna', icon: 'users', label: 'Pengguna' }],
    }] : []),
  ]

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <button className="brand" onClick={() => onNavigate('dashboard')}>
          <img src="/logo.svg" alt="Logo Stockify" className="brand-logo" />
          <div className="brand-text">
            <span className="brand-name">Stockify</span>
            <span className="brand-sub">Warehouse OS</span>
          </div>
        </button>
        <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Tutup menu">
          <Icon name="x" size={18} />
        </button>
      </div>

      <nav className="menu">
        {GRUP.map((g) => (
          <div className="menu-grup" key={g.judul}>
            <p className="menu-judul">{g.judul}</p>
            {g.items.map((m) => (
              <button
                key={m.id}
                className={`menu-item ${page === m.id ? 'active' : ''}`}
                onClick={() => onNavigate(m.id)}
              >
                <Icon name={m.icon} size={17} />
                <span>{m.label}</span>
                {m.id === 'produk' && alertCount > 0 && (
                  <span className="menu-badge">{alertCount}</span>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="role-box">
          <div className="role-box-head">
            <span className="role-dot" />
            <span className="role-label">{isAdmin ? 'Administrator' : 'Staff Operasional'}</span>
          </div>
          <p className="role-desc">
            {isAdmin
              ? `Masuk sebagai @${user?.username || 'admin'} · akses penuh.`
              : `Masuk sebagai @${user?.username || 'staff'} · kelola stok & produk.`}
          </p>
          {isAdmin && (
            <button className="btn-reset-subtle" onClick={onReset}>
              <Icon name="refresh" size={13} /> Reset data demo
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
