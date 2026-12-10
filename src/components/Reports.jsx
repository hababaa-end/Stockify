// src/components/Reports.jsx — Cohesive Obsidian+Orange Analytics, CustomSelect, Full-Width Tables
import { useEffect, useMemo, useState } from 'react'
import Icon from './Icon'
import StatusPill from './StatusPill'
import CategoryEmblem from './CategoryEmblem'
import CustomSelect from './CustomSelect'
import { rupiah, statusStok, tanggalJam } from '../utils'
import './Reports.css'

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const hariLaluIso = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d) }

// Unified warm-orange -> charcoal gradient ladder for ranked bars (no rainbow clutter!)
const RANK_BAR_GRADS = [
  'linear-gradient(90deg, #FF7A45 0%, #E5480E 100%)',
  'linear-gradient(90deg, #FB923C 0%, #EA580C 100%)',
  'linear-gradient(90deg, #F59E0B 0%, #D97706 100%)',
  'linear-gradient(90deg, #4B5563 0%, #1F2937 100%)',
  'linear-gradient(90deg, #6B7280 0%, #374151 100%)',
  'linear-gradient(90deg, #9CA3AF 0%, #4B5563 100%)',
]

// ===== PENULIS EXCEL (SpreadsheetML 2003) =====
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const sel = (v, style) => {
  const isi = typeof v === 'number' && Number.isFinite(v)
    ? `<Data ss:Type="Number">${v}</Data>`
    : `<Data ss:Type="String">${esc(v)}</Data>`
  return `<Cell${style ? ` ss:StyleID="${style}"` : ''}>${isi}</Cell>`
}

const barisKeSel = (arr, gaya) =>
  `<Row>${arr.map((v, i) => sel(v, gaya ? gaya(i, v) : (typeof v === 'number' ? 'num' : ''))).join('')}</Row>`

const lembar = (nama, lebar, daftarBaris) => `
<Worksheet ss:Name="${esc(nama)}">
<Table>${lebar.map((w) => `<Column ss:Width="${w}"/>`).join('')}
${daftarBaris.join('\n')}
</Table>
<WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><FreezePanes/><FrozenNoSplit/><SplitHorizontal>1</SplitHorizontal><TopRowBottomPane>1</TopRowBottomPane></WorksheetOptions>
</Worksheet>`

function unduhExcel(namaFile, worksheets) {
  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles>
<Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Center"/><Font ss:FontName="Calibri" ss:Size="11"/></Style>
<Style ss:ID="head"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#14161B" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>
<Style ss:ID="num"><NumberFormat ss:Format="#,##0"/></Style>
<Style ss:ID="judul"><Font ss:Bold="1" ss:Size="14" ss:Color="#14161B"/></Style>
<Style ss:ID="tebal"><Font ss:Bold="1"/></Style>
</Styles>
${worksheets.join('\n')}
</Workbook>`
  const blob = new Blob([xml], { type: 'application/vnd.ms-excel' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = namaFile
  a.click()
  URL.revokeObjectURL(url)
}

function unduhCSV(namaFile, baris) {
  const isi = 'sep=;\r\n' + baris.map((r) => r.map((s) => `"${String(s ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n')
  const blob = new Blob(['\uFEFF' + isi], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = namaFile
  a.click()
  URL.revokeObjectURL(url)
}

function Reports({ products, categories, transactions }) {
  const [tab, setTab] = useState('persediaan')

  const [pSearch, setPSearch] = useState('')
  const [pCat, setPCat] = useState('all')
  const [pStatus, setPStatus] = useState('all')
  const [pSort, setPSort] = useState('nilaiDesc')

  const [tFrom, setTFrom] = useState(hariLaluIso(6))
  const [tTo, setTTo] = useState(iso(new Date()))
  const [tType, setTType] = useState('all')
  const [tSearch, setTSearch] = useState('')

  const [views, setViews] = useState(() => {
    try { return JSON.parse(localStorage.getItem('stockify_report_views')) || [] } catch { return [] }
  })
  const [namaView, setNamaView] = useState('')
  const [bukaSimpan, setBukaSimpan] = useState(false)
  const [pilihView, setPilihView] = useState('')

  useEffect(() => {
    localStorage.setItem('stockify_report_views', JSON.stringify(views))
  }, [views])

  const kategori = (id) => categories.find((c) => c.id === id)
  const produk = (id) => products.find((p) => p.id === id)

  const catOptions = useMemo(() => [
    { value: 'all', label: 'Semua Kategori' },
    ...categories.map((c) => ({ value: c.id, label: c.name, category: c })),
  ], [categories])

  const statusOptions = [
    { value: 'all', label: 'Semua Status' },
    { value: 'aman', label: 'Aman' },
    { value: 'menipis', label: 'Menipis' },
    { value: 'habis', label: 'Habis' },
  ]

  const sortOptions = [
    { value: 'nilaiDesc', label: 'Urut: Nilai Tertinggi' },
    { value: 'nama', label: 'Urut: Nama A–Z' },
    { value: 'stokAsc', label: 'Urut: Stok Terendah' },
    { value: 'stokDesc', label: 'Urut: Stok Tertinggi' },
  ]

  const viewOptions = useMemo(() => [
    { value: '', label: 'Muat tampilan tersimpan...' },
    ...views.map((v) => ({ value: String(v.id), label: v.nama })),
  ], [views])

  const persediaan = useMemo(() => {
    const arr = products.filter((p) =>
      (p.name + p.sku).toLowerCase().includes(pSearch.toLowerCase()) &&
      (pCat === 'all' || p.categoryId === pCat) &&
      (pStatus === 'all' || statusStok(p) === pStatus)
    )
    const urut = {
      nama: (a, b) => a.name.localeCompare(b.name),
      stokAsc: (a, b) => a.stock - b.stock,
      stokDesc: (a, b) => b.stock - a.stock,
      nilaiDesc: (a, b) => b.stock * b.price - a.stock * a.price,
    }
    return [...arr].sort(urut[pSort])
  }, [products, pSearch, pCat, pStatus, pSort])

  const totalUnit = persediaan.reduce((s, p) => s + p.stock, 0)
  const totalNilai = persediaan.reduce((s, p) => s + p.stock * p.price, 0)
  const bermasalah = persediaan.filter((p) => statusStok(p) !== 'aman').length

  const nilaiPerKategori = categories.map((c) => ({
    ...c,
    nilai: persediaan.filter((p) => p.categoryId === c.id).reduce((s, p) => s + p.stock * p.price, 0),
  })).filter((c) => c.nilai > 0).sort((a, b) => b.nilai - a.nilai)
  const maxNilai = Math.max(1, ...nilaiPerKategori.map((c) => c.nilai))

  const transaksi = useMemo(() => {
    const awal = tFrom ? new Date(tFrom + 'T00:00:00') : null
    const akhir = tTo ? new Date(tTo + 'T23:59:59') : null
    return transactions.filter((t) => {
      const d = new Date(t.date)
      const nama = products.find((p) => p.id === t.productId)?.name ?? '(produk dihapus)'
      return (!awal || d >= awal) && (!akhir || d <= akhir) &&
        (tType === 'all' || t.type === tType) &&
        (nama + t.note + t.user).toLowerCase().includes(tSearch.toLowerCase())
    })
  }, [transactions, products, tFrom, tTo, tType, tSearch])

  const totalMasuk = transaksi.filter((t) => t.type === 'in').reduce((s, t) => s + t.qty, 0)
  const totalKeluar = transaksi.filter((t) => t.type === 'out').reduce((s, t) => s + t.qty, 0)

  const topKeluar = useMemo(() => {
    const peta = {}
    for (const t of transaksi) {
      if (t.type !== 'out') continue
      peta[t.productId] = (peta[t.productId] || 0) + t.qty
    }
    return Object.entries(peta)
      .map(([id, qty]) => ({ nama: products.find((p) => p.id === id)?.name ?? '(produk dihapus)', qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6)
  }, [transaksi, products])
  const maxKeluar = Math.max(1, ...topKeluar.map((t) => t.qty))

  const configSekarang = { tab, pSearch, pCat, pStatus, pSort, tFrom, tTo, tType, tSearch }
  const simpanView = () => {
    if (!namaView.trim()) return
    setViews((v) => [...v, { id: Date.now(), nama: namaView.trim(), config: configSekarang }])
    setNamaView('')
    setBukaSimpan(false)
  }
  const pakaiView = (id) => {
    const v = views.find((x) => String(x.id) === id)
    if (!v) return
    const c = v.config
    setTab(c.tab); setPSearch(c.pSearch); setPCat(c.pCat); setPStatus(c.pStatus); setPSort(c.pSort)
    setTFrom(c.tFrom); setTTo(c.tTo); setTType(c.tType); setTSearch(c.tSearch)
    setPilihView('')
  }

  const barisPersediaan = () => persediaan.map((p) => [
    p.sku, p.name, kategori(p.categoryId)?.name ?? '-', p.stock, p.unit, p.minStock, statusStok(p), p.price, p.stock * p.price,
  ])

  const exportExcelPersediaan = () => {
    const header = ['SKU', 'Nama Produk', 'Kategori', 'Stok', 'Satuan', 'Minimum', 'Status', 'Harga Satuan (Rp)', 'Nilai Persediaan (Rp)']
    const data = lembar('Persediaan', [70, 230, 150, 50, 60, 60, 70, 120, 140], [
      barisKeSel(header, () => 'head'),
      ...barisPersediaan().map((r) => barisKeSel(r)),
    ])
    const ringkas = lembar('Ringkasan', [170, 230], [
      barisKeSel(['Stockify — Laporan Persediaan', ''], () => 'judul'),
      barisKeSel(['Dibuat', new Date().toLocaleString('id-ID')], (i) => (i === 0 ? 'tebal' : '')),
      barisKeSel([]),
      barisKeSel(['Jenis Barang', persediaan.length]),
      barisKeSel(['Total Unit', totalUnit]),
      barisKeSel(['Total Nilai (Rp)', totalNilai]),
      barisKeSel(['Bermasalah', bermasalah]),
      barisKeSel([]),
      barisKeSel(['Filter kategori', pCat === 'all' ? 'Semua' : kategori(pCat)?.name ?? '-'], (i) => (i === 0 ? 'tebal' : '')),
      barisKeSel(['Filter status', pStatus === 'all' ? 'Semua' : pStatus], (i) => (i === 0 ? 'tebal' : '')),
      barisKeSel(['Pencarian', pSearch || '-'], (i) => (i === 0 ? 'tebal' : '')),
    ])
    unduhExcel(`stockify-persediaan-${iso(new Date())}.xls`, [data, ringkas])
  }

  const exportCSVPersediaan = () => {
    const baris = [['SKU', 'Nama Produk', 'Kategori', 'Stok', 'Satuan', 'Minimum', 'Status', 'Harga Satuan', 'Nilai Persediaan'], ...barisPersediaan()]
    baris.push([])
    baris.push(['TOTAL', '', '', totalUnit, '', '', '', '', totalNilai])
    unduhCSV(`stockify-persediaan-${iso(new Date())}.csv`, baris)
  }

  const barisTransaksi = () => transaksi.map((t) => [
    tanggalJam(t.date), t.type === 'in' ? 'Masuk' : 'Keluar', produk(t.productId)?.name ?? '(produk dihapus)', t.qty, produk(t.productId)?.unit ?? '-', t.note, t.user,
  ])

  const exportExcelTransaksi = () => {
    const header = ['Tanggal', 'Jenis', 'Produk', 'Jumlah', 'Satuan', 'Catatan', 'Oleh']
    const data = lembar('Transaksi', [110, 60, 230, 60, 60, 260, 100], [
      barisKeSel(header, () => 'head'),
      ...barisTransaksi().map((r) => barisKeSel(r)),
    ])
    const ringkas = lembar('Ringkasan', [190, 230], [
      barisKeSel(['Stockify — Laporan Transaksi', ''], () => 'judul'),
      barisKeSel(['Dibuat', new Date().toLocaleString('id-ID')], (i) => (i === 0 ? 'tebal' : '')),
      barisKeSel([]),
      barisKeSel(['Rentang', `${tFrom || 'awal'} s/d ${tTo || 'akhir'}`]),
      barisKeSel(['Jumlah Transaksi', transaksi.length]),
      barisKeSel(['Total Masuk (unit)', totalMasuk]),
      barisKeSel(['Total Keluar (unit)', totalKeluar]),
      barisKeSel(['Selisih', totalMasuk - totalKeluar]),
      barisKeSel([]),
      barisKeSel(['Paling banyak keluar', ''], () => 'tebal'),
      ...topKeluar.map((t) => barisKeSel([t.nama, t.qty])),
    ])
    unduhExcel(`stockify-transaksi-${tFrom || 'awal'}-sd-${tTo || 'akhir'}.xls`, [data, ringkas])
  }

  const exportCSVTransaksi = () => {
    const baris = [['Tanggal', 'Jenis', 'Produk', 'Jumlah', 'Satuan', 'Catatan', 'Oleh'], ...barisTransaksi()]
    baris.push([])
    baris.push(['TOTAL MASUK', totalMasuk, '', '', '', '', ''])
    baris.push(['TOTAL KELUAR', totalKeluar, '', '', '', '', ''])
    unduhCSV(`stockify-transaksi-${tFrom || 'awal'}-sd-${tTo || 'akhir'}.csv`, baris)
  }

  const rangeActive = !tFrom && !tTo ? 'all' : tFrom === hariLaluIso(6) && tTo === iso(new Date()) ? '7' : tFrom === hariLaluIso(29) && tTo === iso(new Date()) ? '30' : 'custom'

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Laporan &amp; Analitik</h1>
          <p>Valuasi persediaan dan audit pergerakan barang siap ekspor ke Excel / CSV</p>
        </div>
        <div className="rep-tabs">
          <button className={tab === 'persediaan' ? 'active' : ''} onClick={() => setTab('persediaan')}>
            <Icon name="package" size={15} /> Persediaan
          </button>
          <button className={tab === 'transaksi' ? 'active' : ''} onClick={() => setTab('transaksi')}>
            <Icon name="repeat" size={15} /> Transaksi
          </button>
        </div>
      </div>

      <div className="rep-views">
        <CustomSelect
          value={pilihView}
          onChange={(v) => { setPilihView(v); pakaiView(v) }}
          options={viewOptions}
          placeholder="Muat tampilan tersimpan..."
        />
        {bukaSimpan ? (
          <span className="rep-saveform">
            <input value={namaView} onChange={(e) => setNamaView(e.target.value)} placeholder="Nama tampilan, cth: Stok menipis ATK" />
            <button className="btn btn-primary btn-sm" onClick={simpanView}><Icon name="check" size={14} /> Simpan</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setBukaSimpan(false)}>Batal</button>
          </span>
        ) : (
          <button className="btn btn-ghost btn-sm" onClick={() => setBukaSimpan(true)}>
            <Icon name="plus" size={14} /> Simpan filter saat ini
          </button>
        )}
        {views.map((v) => (
          <span className="rep-viewchip" key={v.id}>
            {v.nama}
            <button title="Hapus tampilan" onClick={() => setViews((x) => x.filter((y) => y.id !== v.id))}>
              <Icon name="x" size={12} />
            </button>
          </span>
        ))}
      </div>

      {tab === 'persediaan' ? (
        <>
          <div className="stats-grid">
            <div className="stat-card stat-card-hero">
              <div className="stat-top"><span className="stat-label">Nilai Persediaan</span><span className="stat-icon"><Icon name="chart" size={17} /></span></div>
              <div className="stat-bottom"><span className="stat-value stat-money">{rupiah(totalNilai)}</span><span className="stat-sub">stok × harga</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span className="stat-label">Jenis Barang</span><span className="stat-icon tone-dark"><Icon name="package" size={17} /></span></div>
              <div className="stat-bottom"><span className="stat-value">{persediaan.length}</span><span className="stat-sub">sesuai filter</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span className="stat-label">Total Unit</span><span className="stat-icon tone-neutral"><Icon name="layers" size={17} /></span></div>
              <div className="stat-bottom"><span className="stat-value">{totalUnit.toLocaleString('id-ID')}</span><span className="stat-sub">unit tersedia</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span className="stat-label">Bermasalah</span><span className="stat-icon tone-accent"><Icon name="alert" size={17} /></span></div>
              <div className="stat-bottom"><span className="stat-value">{bermasalah}</span><span className="stat-sub">habis / menipis</span></div>
            </div>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Icon name="search" size={16} />
              <input placeholder="Cari nama produk atau SKU..." value={pSearch} onChange={(e) => setPSearch(e.target.value)} />
            </div>
            <CustomSelect
              value={pCat}
              onChange={setPCat}
              options={catOptions}
              renderOption={(o) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {o.category && <CategoryEmblem category={o.category} size={18} variant="inline" />}
                  <span className="cselect-opt-label">{o.label}</span>
                </div>
              )}
            />
            <CustomSelect value={pStatus} onChange={setPStatus} options={statusOptions} />
            <CustomSelect value={pSort} onChange={setPSort} options={sortOptions} />
            <span className="rep-actions">
              <button className="btn btn-primary" onClick={exportExcelPersediaan}><Icon name="download" size={15} /> Export Excel</button>
              <button className="btn btn-ghost" onClick={exportCSVPersediaan}>CSV</button>
            </span>
          </div>

          <section className="card card-dark">
            <div className="card-head">
              <div>
                <h3>Distribusi Nilai per Kategori</h3>
                <p className="card-head-sub" style={{ color: 'var(--dark-card-muted)' }}>Valuasi tertinggi ke terendah · stok × harga satuan</p>
              </div>
              <span className="pill" style={{ background: 'rgba(255, 107, 53, 0.18)', color: '#ff8a5c', fontFamily: "'JetBrains Mono', monospace" }}>
                {rupiah(totalNilai)}
              </span>
            </div>
            {nilaiPerKategori.length === 0 ? (
              <p className="empty" style={{ color: 'var(--dark-card-muted)' }}>Belum ada nilai untuk filter ini.</p>
            ) : (
              <div className="rep-bars-grid">
                {nilaiPerKategori.map((c, idx) => (
                  <div className="rep-bar-row rep-bar-dark" key={c.id} title={`${c.name}: ${rupiah(c.nilai)}`}>
                    <span className="rep-bar-name">
                      <CategoryEmblem category={c} size={18} variant="inline" />
                      <span>{c.name}</span>
                    </span>
                    <span className="rep-bar-track">
                      <span
                        className="rep-bar-fill"
                        style={{
                          width: `${(c.nilai / maxNilai) * 100}%`,
                          background: RANK_BAR_GRADS[idx % RANK_BAR_GRADS.length],
                        }}
                      />
                    </span>
                    <span className="rep-bar-value">
                      {rupiah(c.nilai)}
                      <small>{((c.nilai / Math.max(1, totalNilai)) * 100).toFixed(1)}%</small>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Kategori</th>
                  <th className="num">Stok</th>
                  <th className="num">Harga</th>
                  <th className="num">Nilai Persediaan</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {persediaan.length === 0 && (
                  <tr><td colSpan="6"><div className="empty"><Icon name="search" size={16} /> Tidak ada data yang cocok.</div></td></tr>
                )}
                {persediaan.map((p) => {
                  const c = kategori(p.categoryId)
                  return (
                    <tr key={p.id}>
                      <td>
                        <div className="prod-cell">
                          <CategoryEmblem category={c} size={34} />
                          <div className="prod-meta">
                            <p className="cell-name">{p.name}</p>
                            <span className="sku-code">{p.sku}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        {c && (
                          <span className="cat-badge">
                            <CategoryEmblem category={c} size={15} variant="inline" />
                            {c.name}
                          </span>
                        )}
                      </td>
                      <td className="num"><b>{p.stock}</b> <span className="cell-sub">{p.unit}</span></td>
                      <td className="num">{rupiah(p.price)}</td>
                      <td className="num"><b>{rupiah(p.stock * p.price)}</b></td>
                      <td><StatusPill product={p} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card stat-card-hero">
              <div className="stat-top"><span className="stat-label">Total Transaksi</span><span className="stat-icon"><Icon name="repeat" size={17} /></span></div>
              <div className="stat-bottom"><span className="stat-value">{transaksi.length}</span><span className="stat-sub">dalam rentang</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span className="stat-label">Barang Masuk</span><span className="stat-icon tone-neutral"><Icon name="arrowDownLeft" size={17} /></span></div>
              <div className="stat-bottom"><span className="stat-value">+{totalMasuk.toLocaleString('id-ID')}</span><span className="stat-sub">unit</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span className="stat-label">Barang Keluar</span><span className="stat-icon tone-accent"><Icon name="arrowUpRight" size={17} /></span></div>
              <div className="stat-bottom"><span className="stat-value">−{totalKeluar.toLocaleString('id-ID')}</span><span className="stat-sub">unit</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span className="stat-label">Selisih Bersih</span><span className="stat-icon tone-dark"><Icon name="chart" size={17} /></span></div>
              <div className="stat-bottom"><span className="stat-value">{(totalMasuk - totalKeluar).toLocaleString('id-ID')}</span><span className="stat-sub">masuk − keluar</span></div>
            </div>
          </div>

          <div className="toolbar">
            <div className="rep-filter-group">
              <span className="rep-filter-label">Periode</span>
              <div className="rep-dates">
                <input type="date" value={tFrom} onChange={(e) => setTFrom(e.target.value)} />
                <span>s/d</span>
                <input type="date" value={tTo} onChange={(e) => setTTo(e.target.value)} />
              </div>
              <button className={`chip ${rangeActive === '7' ? 'active' : ''}`} onClick={() => { setTFrom(hariLaluIso(6)); setTTo(iso(new Date())) }}>7 hari</button>
              <button className={`chip ${rangeActive === '30' ? 'active' : ''}`} onClick={() => { setTFrom(hariLaluIso(29)); setTTo(iso(new Date())) }}>30 hari</button>
              <button className={`chip ${rangeActive === 'all' ? 'active' : ''}`} onClick={() => { setTFrom(''); setTTo('') }}>Semua waktu</button>
            </div>

            <div className="rep-filter-group">
              <span className="rep-filter-label">Jenis</span>
              {[['all', 'Semua'], ['in', 'Masuk'], ['out', 'Keluar']].map(([v, l]) => (
                <button key={v} className={`chip ${tType === v ? 'active' : ''}`} onClick={() => setTType(v)}>
                  {v !== 'all' && <Icon name={v === 'in' ? 'arrowDownLeft' : 'arrowUpRight'} size={13} />} {l}
                </button>
              ))}
            </div>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Icon name="search" size={16} />
              <input placeholder="Cari produk, catatan, atau pengguna..." value={tSearch} onChange={(e) => setTSearch(e.target.value)} />
            </div>
            <span className="rep-actions">
              <button className="btn btn-primary" onClick={exportExcelTransaksi}><Icon name="download" size={15} /> Export Excel</button>
              <button className="btn btn-ghost" onClick={exportCSVTransaksi}>CSV</button>
            </span>
          </div>

          <section className="card card-dark">
            <div className="card-head">
              <div>
                <h3>Produk Paling Banyak Keluar</h3>
                <p className="card-head-sub" style={{ color: 'var(--dark-card-muted)' }}>Prioritas barang yang paling cepat bergerak dalam rentang terpilih</p>
              </div>
              <span className="pill" style={{ background: 'rgba(255, 107, 53, 0.18)', color: '#ff8a5c', fontFamily: "'JetBrains Mono', monospace" }}>
                −{totalKeluar.toLocaleString('id-ID')} unit
              </span>
            </div>
            {topKeluar.length === 0 ? (
              <p className="empty" style={{ color: 'var(--dark-card-muted)' }}>Belum ada barang keluar pada rentang ini.</p>
            ) : (
              <div className="rep-bars-grid">
                {topKeluar.map((t, idx) => (
                  <div className="rep-bar-row rep-bar-dark" key={t.nama} title={`${t.nama}: ${t.qty} unit keluar`}>
                    <span className="rep-bar-name">
                      <span className="rank-num">{String(idx + 1).padStart(2, '0')}</span>
                      <span>{t.nama}</span>
                    </span>
                    <span className="rep-bar-track">
                      <span
                        className="rep-bar-fill"
                        style={{
                          width: `${(t.qty / maxKeluar) * 100}%`,
                          background: RANK_BAR_GRADS[idx % RANK_BAR_GRADS.length],
                        }}
                      />
                    </span>
                    <span className="rep-bar-value">−{t.qty}<small>unit keluar</small></span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Jenis</th>
                  <th>Produk</th>
                  <th className="num">Jumlah</th>
                  <th>Catatan</th>
                  <th>Oleh</th>
                </tr>
              </thead>
              <tbody>
                {transaksi.length === 0 && (
                  <tr><td colSpan="6"><div className="empty"><Icon name="search" size={16} /> Tidak ada transaksi pada rentang ini.</div></td></tr>
                )}
                {transaksi.map((t) => (
                  <tr key={t.id}>
                    <td className="cell-sub" style={{ whiteSpace: 'nowrap' }}>{tanggalJam(t.date)}</td>
                    <td>
                      <span className={`pill ${t.type === 'in' ? 'pill-aman' : 'pill-habis'}`}>
                        <Icon name={t.type === 'in' ? 'arrowDownLeft' : 'arrowUpRight'} size={12} />
                        {t.type === 'in' ? 'Masuk' : 'Keluar'}
                      </span>
                    </td>
                    <td className="cell-name">{produk(t.productId)?.name ?? '(produk dihapus)'}</td>
                    <td className={`num trx-qty ${t.type}`}>{t.type === 'in' ? '+' : '−'}{t.qty}</td>
                    <td>{t.note && t.note !== '-' ? t.note : <span className="cell-sub">Tanpa catatan</span>}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{t.user}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

export default Reports
