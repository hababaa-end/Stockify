// src/components/IconLab.jsx
import { useEffect, useMemo, useState } from 'react'
import Icon, { PATHS, ICON_NAMES } from './Icon'
import './IconLab.css'

const AWAL = { nama: 'box', size: 56, stroke: 1.8, warna: '#0e9de0', latar: '#e8f7fe', chip: true, radius: 16 }

function IconLab() {
  const [cfg, setCfg] = useState(AWAL)
  const [cari, setCari] = useState('')
  const [salin, setSalin] = useState('')
  const set = (k, v) => setCfg((c) => ({ ...c, [k]: v }))

  useEffect(() => {
    if (!salin) return
    const t = setTimeout(() => setSalin(''), 1600)
    return () => clearTimeout(t)
  }, [salin])

  const daftar = useMemo(() => ICON_NAMES.filter((n) => n.toLowerCase().includes(cari.toLowerCase())), [cari])
  const markup = PATHS[cfg.nama] ?? ''
  const barisSumber = `${cfg.nama}: '${markup}',`
  const kodePakai = `<Icon name="${cfg.nama}" size={${cfg.size}} strokeWidth={${cfg.stroke}} />`
  const svgUtuh = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${cfg.stroke}" stroke-linecap="round" stroke-linejoin="round">${markup}</svg>`

  const salinTeks = async (teks, label) => {
    try {
      await navigator.clipboard.writeText(teks)
      setSalin(label)
    } catch {
      setSalin('gagal')
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Lab Ikon</h1>
          <p>Lihat semua ikon, utak-atik tampilannya, dan salin format untuk mengganti sendiri</p>
        </div>
        <span className="head-chip"><Icon name="palette" size={14} /> {ICON_NAMES.length} ikon tersedia</span>
      </div>

      <div className="lab">
        <section className="card">
          <div className="card-head"><h3>Panel Kontrol</h3></div>

          <div className="lab-ctrl">
            <label className="lab-label">Ikon terpilih</label>
            <select value={cfg.nama} onChange={(e) => set('nama', e.target.value)}>
              {ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="lab-ctrl">
            <label className="lab-label">Ukuran <b>{cfg.size}px</b></label>
            <input type="range" min="16" max="96" value={cfg.size} onChange={(e) => set('size', Number(e.target.value))} />
          </div>
          <div className="lab-ctrl">
            <label className="lab-label">Ketebalan garis <b>{cfg.stroke}</b></label>
            <input type="range" min="1" max="3" step="0.25" value={cfg.stroke} onChange={(e) => set('stroke', Number(e.target.value))} />
          </div>
          <div className="lab-ctrl">
            <label className="lab-label">Warna ikon</label>
            <input type="color" value={cfg.warna} onChange={(e) => set('warna', e.target.value)} />
          </div>
          <div className="lab-switchrow">
            <span>Pakai kotak warna (chip)</span>
            <button className={`switch ${cfg.chip ? 'on' : ''}`} onClick={() => set('chip', !cfg.chip)} aria-label="Toggle chip" />
          </div>
          <div className="lab-ctrl">
            <label className="lab-label">Warna chip</label>
            <input type="color" value={cfg.latar} disabled={!cfg.chip} onChange={(e) => set('latar', e.target.value)} />
          </div>
          <div className="lab-ctrl">
            <label className="lab-label">Sudut chip <b>{cfg.radius}px</b></label>
            <input type="range" min="0" max="28" value={cfg.radius} disabled={!cfg.chip} onChange={(e) => set('radius', Number(e.target.value))} />
          </div>

          <div className="lab-actions">
            <button className="btn btn-primary btn-sm" onClick={() => salinTeks(kodePakai, 'pakai')}>
              <Icon name="check" size={14} /> {salin === 'pakai' ? 'Tersalin!' : 'Salin kode pemakaian'}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => salinTeks(barisSumber, 'sumber')}>
              <Icon name="pencil" size={14} /> {salin === 'sumber' ? 'Tersalin!' : 'Salin baris PATHS'}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => salinTeks(svgUtuh, 'svg')}>
              <Icon name="arrowRight" size={14} /> {salin === 'svg' ? 'Tersalin!' : 'Salin SVG utuh'}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setCfg(AWAL)}>
              <Icon name="refresh" size={14} /> Reset
            </button>
          </div>
        </section>

        <div className="page" style={{ gap: 16 }}>
          <section className="card">
            <div className="card-head"><h3>Pratinjau Hidup</h3></div>
            <div className="lab-preview">
              {cfg.chip ? (
                <span className="lab-chip" style={{ background: cfg.latar, color: cfg.warna, borderRadius: cfg.radius, width: cfg.size + 32, height: cfg.size + 32 }}>
                  <Icon name={cfg.nama} size={cfg.size} strokeWidth={cfg.stroke} />
                </span>
              ) : (
                <span style={{ color: cfg.warna }}>
                  <Icon name={cfg.nama} size={cfg.size} strokeWidth={cfg.stroke} />
                </span>
              )}
            </div>
            <p className="lab-caption"><b>{cfg.nama}</b> · {cfg.size}px · garis {cfg.stroke} · warna {cfg.warna}</p>
          </section>

          <section className="card">
            <div className="card-head"><h3>Baris yang Harus Kamu Ganti di Icon.jsx</h3></div>
            <pre className="lab-code">{barisSumber}</pre>
            <p className="cell-sub">Inilah format satu ikon: nama diikuti teks bentuk di antara kutip. Untuk mengganti bentuk, timpa teks di antara kutip dengan isi dalam SVG dari website ikon (buang tag svg pembungkusnya).</p>
          </section>

          <section className="card">
            <div className="lab-head">
              <h3>Semua Ikon ({daftar.length})</h3>
              <div className="search-box">
                <Icon name="search" size={15} />
                <input placeholder="Cari nama ikon..." value={cari} onChange={(e) => setCari(e.target.value)} />
              </div>
            </div>
            <div className="lab-grid">
              {daftar.map((n) => (
                <button key={n} className={`lab-tile ${cfg.nama === n ? 'active' : ''}`} onClick={() => set('nama', n)}>
                  <Icon name={n} size={22} />
                  <span>{n}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-head"><h3>Cara Mengganti Ikon Sendiri</h3></div>
            <ol className="lab-steps">
              <li>Buka salah satu website sumber di bawah, cari bentuk yang kamu mau, lalu klik <b>Copy SVG</b>.</li>
              <li>Buka <b>src/components/Icon.jsx</b>, cari baris dengan nama ikon yang mau diganti (lihat kotak kode di atas untuk contoh formatnya).</li>
              <li>Ganti teks di antara kutip dengan <b>isi di dalam</b> tag svg yang kamu copy — yaitu path, circle, dan rect-nya saja.</li>
              <li>Simpan file. Semua halaman yang memakai nama itu langsung berubah otomatis.</li>
              <li>Untuk ikon baru: tambahkan baris <b>namabaru: '...',</b> lalu pakai <b>&lt;Icon name="namabaru" /&gt;</b> di komponen mana pun.</li>
            </ol>
            <div className="lab-sources">
              <a href="https://lucide.dev" target="_blank" rel="noreferrer">lucide.dev</a>
              <a href="https://heroicons.com" target="_blank" rel="noreferrer">heroicons.com</a>
              <a href="https://tabler-icons.io" target="_blank" rel="noreferrer">tabler-icons.io</a>
              <a href="https://phosphoricons.com" target="_blank" rel="noreferrer">phosphoricons.com</a>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default IconLab