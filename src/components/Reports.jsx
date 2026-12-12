// src/components/Reports.jsx — Quiet Chrome, Unified Segmented Controls, Full 1280px Table Fit
import { useEffect, useMemo, useState } from 'react'
import Icon from './Icon'
import StatusPill from './StatusPill'
import CustomSelect from './CustomSelect'
import { getCategoryDotColor } from '../categoryVisuals'
import { rupiah, statusStok, tanggalJam } from '../utils'
import './Reports.css'

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const hariLaluIso = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d) }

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
<Style ss:ID="head"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#1F1B16" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>
<Style ss:ID="num"><NumberFormat ss:Format="#,##0"/></Style>
<Style ss:ID="judul"><Font ss:Bold="1" ss:Size="14" ss:Color="#1F1B16"/></Style>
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
    { value: 'all', label: 'Semua kategori' },
    ...categories.map((c) => ({ value: c.id, label: c.name, category: c })),
  ], [categories])

  const statusOptions = [
    { value: 'all', label: 'Semua status' },
    { value: 'aman', label: 'Aman' },
    { value: 'menipis', label: 'Menipis' },
    { value: 'habis', label: 'Habis' },
  ]

  const sortOptions = [
    { value: 'nilaiDesc', label: 'Nilai tertinggi' },
    { value: 'nama', label: 'Nama A–Z' },
    { value: 'stokAsc', label: 'Stok terendah' },
    { value: 'stokDesc', label: 'Stok tertinggi' },
  ]

  const viewOptions = useMemo(() => [
    { value: '', label: 'Tampilan tersimpan' },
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
      <div className="sub-head">
        <p className="sub-head-desc">Valuasi persediaan dan audit pergerakan barang, siap ekspor ke Excel dan CSV</p>
        <div className="seg-tabs" role="tablist" aria-label="Jenis laporan">
          <button type="button" className={tab === 'persediaan' ? 'active' : ''} onClick={() => setTab('persediaan')}>
            Persediaan
          </button>
          <button type="button" className={tab === 'transaksi' ? 'active' : ''} onClick={() => setTab('transaksi')}>
            Transaksi
          </button>
        </div>
      </div>

      <div className="rep-views">
        <CustomSelect
          value={pilihView}
          onChange={(v) => { setPilihView(v); pakaiView(v) }}
          options={viewOptions}
          placeholder="Tampilan tersimpan"
        />
        {bukaSimpan ? (
          <span className="rep-saveform">
            <input value={namaView} onChange={(e) => setNamaView(e.target.value)} placeholder="Nama tampilan, mis. Stok ATK" />
            <button type="button" className="btn btn-primary btn-sm" onClick={simpanView}>Simpan</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setBukaSimpan(false)}>Batal</button>
          </span>
        ) : (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setBukaSimpan(true)}>
            <Icon name="plus" size={14} /> Simpan filter
          </button>
        )}
        {views.map((v) => (
          <span className="rep-viewchip" key={v.id}>
            {v.nama}
            <button type="button" title="Hapus tampilan" onClick={() => setViews((x) => x.filter((y) => y.id !== v.id))}>
              <Icon name="x" size={12} />
            </button>
          </span>
        ))}
      </div>

      {tab === 'persediaan' ? (
        <>
          <div className="stats-row">
            <div className="stat-card">
              <span className="stat-label">Nilai persediaan</span>
              <span className="stat-figure money">{rupiah(totalNilai)}</span>
              <span className="stat-delta">Stok × harga satuan</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Jenis barang</span>
              <span className="stat-figure">{persediaan.length}</span>
              <span className="stat-delta">Sesuai filter aktif</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Total unit</span>
              <span className="stat-figure">{totalUnit.toLocaleString('id-ID')}</span>
              <span className="stat-delta">Unit tersedia</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Bermasalah</span>
              <span className={`stat-figure ${bermasalah > 0 ? 'accent' : ''}`}>{bermasalah}</span>
              <span className="stat-delta">Habis atau menipis</span>
            </div>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Icon name="search" size={16} />
              <input placeholder="Cari produk atau SKU" value={pSearch} onChange={(e) => setPSearch(e.target.value)} />
            </div>
            <CustomSelect
              value={pCat}
              onChange={setPCat}
              options={catOptions}
              renderOption={(o) => (
                <span className="cat-inline">
                  {o.category && <span className="cat-dot" style={{ background: getCategoryDotColor(o.category) }} />}
                  <span className="cselect-opt-label">{o.label}</span>
                </span>
              )}
            />
            <CustomSelect value={pStatus} onChange={setPStatus} options={statusOptions} />
            <CustomSelect value={pSort} onChange={setPSort} options={sortOptions} />
            <span className="rep-actions">
              <button type="button" className="btn btn-primary" onClick={exportExcelPersediaan}>
                <Icon name="download" size={15} /> Export Excel
              </button>
              <button type="button" className="btn btn-ghost" onClick={exportCSVPersediaan}>CSV</button>
            </span>
          </div>

          <section className="card">
            <div className="card-head">
              <div>
                <h3>Nilai per kategori</h3>
                <p className="card-head-sub">Urutan valuasi tertinggi ke terendah berdasarkan filter aktif</p>
              </div>
              <span className="mono cell-sub">{rupiah(totalNilai)}</span>
            </div>
            {nilaiPerKategori.length === 0 ? (
              <p className="empty">Belum ada nilai untuk filter ini</p>
            ) : (
              <div className="rep-bars-grid">
                {nilaiPerKategori.map((c, idx) => (
                  <div className="rank-item" key={c.id}>
                    <div className="rank-top">
                      <span className="rank-name">
                        <span className="cat-dot" style={{ background: getCategoryDotColor(c) }} />
                        <span>{c.name}</span>
                      </span>
                      <span className="rank-val">
                        {rupiah(c.nilai)}
                        <small>{((c.nilai / Math.max(1, totalNilai)) * 100).toFixed(1)}%</small>
                      </span>
                    </div>
                    <div className="rank-track">
                      <span
                        className={`rank-fill ${idx === 0 ? 'lead' : ''}`}
                        style={{ width: `${(c.nilai / maxNilai) * 100}%` }}
                      />
                    </div>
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
                  <th className="num">Nilai</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {persediaan.length === 0 && (
                  <tr><td colSpan="6"><div className="empty"><Icon name="search" size={16} /> Tidak ada data yang cocok</div></td></tr>
                )}
                {persediaan.map((p) => {
                  const c = kategori(p.categoryId)
                  return (
                    <tr key={p.id}>
                      <td>
                        <p className="cell-name">{p.name}</p>
                        <span className="sku-meta">{p.sku}</span>
                      </td>
                      <td>
                        {c && (
                          <span className="cat-inline">
                            <span className="cat-dot" style={{ background: getCategoryDotColor(c) }} />
                            <span>{c.name}</span>
                          </span>
                        )}
                      </td>
                      <td className="num"><strong>{p.stock}</strong> <span className="cell-sub">{p.unit}</span></td>
                      <td className="num">{rupiah(p.price)}</td>
                      <td className="num"><strong>{rupiah(p.stock * p.price)}</strong></td>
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
          <div className="stats-row">
            <div className="stat-card">
              <span className="stat-label">Total transaksi</span>
              <span className="stat-figure">{transaksi.length}</span>
              <span className="stat-delta">Dalam rentang terpilih</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Barang masuk</span>
              <span className="stat-figure">+{totalMasuk.toLocaleString('id-ID')}</span>
              <span className="stat-delta">Unit diterima</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Barang keluar</span>
              <span className="stat-figure">−{totalKeluar.toLocaleString('id-ID')}</span>
              <span className="stat-delta">Unit dikeluarkan</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Selisih bersih</span>
              <span className="stat-figure">{(totalMasuk - totalKeluar).toLocaleString('id-ID')}</span>
              <span className="stat-delta">Masuk dikurangi keluar</span>
            </div>
          </div>

          <div className="toolbar">
            <div className="rep-dates">
              <input type="date" value={tFrom} onChange={(e) => setTFrom(e.target.value)} aria-label="Tanggal mulai" />
              <span>s/d</span>
              <input type="date" value={tTo} onChange={(e) => setTTo(e.target.value)} aria-label="Tanggal akhir" />
            </div>

            <div className="seg-tabs" role="group" aria-label="Rentang waktu">
              <button type="button" className={rangeActive === '7' ? 'active' : ''} onClick={() => { setTFrom(hariLaluIso(6)); setTTo(iso(new Date())) }}>7 hari</button>
              <button type="button" className={rangeActive === '30' ? 'active' : ''} onClick={() => { setTFrom(hariLaluIso(29)); setTTo(iso(new Date())) }}>30 hari</button>
              <button type="button" className={rangeActive === 'all' ? 'active' : ''} onClick={() => { setTFrom(''); setTTo('') }}>Semua waktu</button>
            </div>

            <div className="seg-tabs" role="group" aria-label="Jenis pergerakan">
              {[['all', 'Semua'], ['in', 'Masuk'], ['out', 'Keluar']].map(([v, l]) => (
                <button type="button" key={v} className={tType === v ? 'active' : ''} onClick={() => setTType(v)}>{l}</button>
              ))}
            </div>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Icon name="search" size={16} />
              <input placeholder="Cari produk, catatan, atau pengguna" value={tSearch} onChange={(e) => setTSearch(e.target.value)} />
            </div>
            <span className="rep-actions">
              <button type="button" className="btn btn-primary" onClick={exportExcelTransaksi}>
                <Icon name="download" size={15} /> Export Excel
              </button>
              <button type="button" className="btn btn-ghost" onClick={exportCSVTransaksi}>CSV</button>
            </span>
          </div>

          <section className="card">
            <div className="card-head">
              <div>
                <h3>Produk paling banyak keluar</h3>
                <p className="card-head-sub">Urutan volume barang keluar dalam rentang terpilih</p>
              </div>
              <span className="mono cell-sub">−{totalKeluar.toLocaleString('id-ID')} unit</span>
            </div>
            {topKeluar.length === 0 ? (
              <p className="empty">Belum ada barang keluar pada rentang ini</p>
            ) : (
              <div className="rep-bars-grid">
                {topKeluar.map((t, idx) => (
                  <div className="rank-item" key={t.nama}>
                    <div className="rank-top">
                      <span className="rank-name">
                        <span>{t.nama}</span>
                      </span>
                      <span className="rank-val">−{t.qty} <small>unit</small></span>
                    </div>
                    <div className="rank-track">
                      <span
                        className={`rank-fill ${idx === 0 ? 'lead' : ''}`}
                        style={{ width: `${(t.qty / maxKeluar) * 100}%` }}
                      />
                    </div>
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
                  <tr><td colSpan="6"><div className="empty"><Icon name="search" size={16} /> Tidak ada transaksi pada rentang ini</div></td></tr>
                )}
                {transaksi.map((t) => (
                  <tr key={t.id}>
                    <td className="cell-sub" style={{ whiteSpace: 'nowrap' }}>{tanggalJam(t.date)}</td>
                    <td>
                      <span className={`status-tag ${t.type === 'in' ? 'status-aman' : 'status-habis'}`}>
                        <span className="status-dot" />
                        <span>{t.type === 'in' ? 'Masuk' : 'Keluar'}</span>
                      </span>
                    </td>
                    <td className="cell-name">{produk(t.productId)?.name ?? '(produk dihapus)'}</td>
                    <td className={`num feed-qty ${t.type}`}>{t.type === 'in' ? '+' : '−'}{t.qty}</td>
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
