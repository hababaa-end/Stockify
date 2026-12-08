// src/components/Sidebar.jsx
import Icon from './Icon'

function Sidebar({ page, onNavigate, open, alertCount, onReset, isAdmin }) {
  const GRUP = [
    {
      judul: 'Umum',
      items: [
        { id: 'dashboard', icon: 'grid', label: 'Dashboard' },
        { id: 'produk', icon: 'box', label: 'Produk' },
        { id: 'kategori', icon: 'tag', label: 'Kategori' },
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
      judul: 'Analisis',
      items: [{ id: 'laporan', icon: 'chart', label: 'Laporan' }],
    },
    ...(isAdmin ? [{
      judul: 'Administrasi',
      items: [{ id: 'pengguna', icon: 'users', label: 'Pengguna' }],
    }] : []),
    {
      judul: 'Alat Belajar',
      items: [{ id: 'lab', icon: 'palette', label: 'Lab Ikon' }],
    },
  ]

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <nav className="menu">
        {GRUP.map((g) => (
          <div key={g.judul}>
            <p className="menu-judul">{g.judul}</p>
            {g.items.map((m) => (
              <button
                key={m.id}
                className={`menu-item ${page === m.id ? 'active' : ''}`}
                onClick={() => onNavigate(m.id)}
              >
                <Icon name={m.icon} size={18} />
                <span>{m.label}</span>
                {m.id === 'produk' && alertCount > 0 && <span className="menu-badge">{alertCount}</span>}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="side-card">
        <p className="side-card-title">{isAdmin ? 'Mode belajar' : 'Akun staff'}</p>
        <p className="side-card-text">{isAdmin ? 'Data contoh bisa dikembalikan kapan saja.' : 'Akses operasional: lihat, tambah, edit, dan catat stok.'}</p>
        {isAdmin && (
          <button className="btn btn-light btn-sm" onClick={onReset}>
            <Icon name="refresh" size={14} /> Reset data
          </button>
        )}
      </div>
    </aside>
  )
}

export default Sidebar