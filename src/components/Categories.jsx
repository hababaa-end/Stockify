// src/components/Categories.jsx — Bespoke Duotone Emblems + Cohesive Editorial Cards
import { useState } from 'react'
import Icon from './Icon'
import CategoryEmblem from './CategoryEmblem'
import { THEME_PALETTE } from '../categoryVisuals'
import { rupiah } from '../utils'

function CategoryForm({ category, onSave, onClose }) {
  const [name, setName] = useState(category?.name ?? '')
  const [desc, setDesc] = useState(category?.desc ?? '')
  const [color, setColor] = useState(category?.color ?? THEME_PALETTE[0].hex)
  const [error, setError] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  const previewCategory = { id: category?.id, name, desc, color }

  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return setError('Nama kategori wajib diisi.')
    setMenyimpan(true)
    try {
      await onSave({ name: name.trim(), desc: desc.trim(), color }, category?.id)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3><Icon name="layers" size={17} /> {category ? 'Edit Kategori' : 'Tambah Kategori'}</h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 12, marginBottom: 16 }}>
          <CategoryEmblem category={previewCategory} size={44} />
          <div>
            <p className="cell-name">{name.trim() || 'Pratinjau Kategori'}</p>
            <p className="cell-sub">Emblem otomatis menyesuaikan jenis kategori</p>
          </div>
        </div>

        <label>
          Nama Kategori
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="cth: Peralatan Listrik" />
        </label>
        <label>
          Deskripsi
          <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Deskripsi singkat (opsional)" />
        </label>
        <label>Aksen Tonal</label>
        <div className="swatches">
          {THEME_PALETTE.map((w) => (
            <button
              type="button"
              key={w.hex}
              className={`swatch ${color === w.hex ? 'active' : ''}`}
              style={{ background: w.grad }}
              onClick={() => setColor(w.hex)}
              title={w.label}
              aria-label={`Warna ${w.label}`}
            />
          ))}
        </div>
        {error && <p className="form-error"><Icon name="alert" size={14} /> {error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Batal</button>
          <button type="submit" className="btn btn-primary" disabled={menyimpan}>
            {menyimpan ? 'Menyimpan...' : category ? 'Simpan' : 'Tambah'}
          </button>
        </div>
      </form>
    </div>
  )
}

function Categories({ categories, products, onSave, onDelete, isAdmin, onOpenCategory }) {
  const [modal, setModal] = useState(null)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Kategori Barang</h1>
          <p>{categories.length} kategori · klik kartu untuk langsung memfilter produk</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setModal({})}>
            <Icon name="plus" size={16} /> Tambah Kategori
          </button>
        )}
      </div>

      <div className="cat-grid">
        {categories.map((c) => {
          const items = products.filter((p) => p.categoryId === c.id)
          const unit = items.reduce((s, p) => s + p.stock, 0)
          const nilai = items.reduce((s, p) => s + p.stock * p.price, 0)

          return (
            <div
              className="cat-card"
              key={c.id}
              onClick={() => onOpenCategory && onOpenCategory(c.id)}
            >
              <div className="cat-card-top">
                <div className="cat-card-head">
                  <CategoryEmblem category={c} size={44} />
                  <h3>{c.name}</h3>
                </div>
                {isAdmin && (
                  <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                    <button className="icon-act" title="Edit kategori" onClick={() => setModal({ category: c })}>
                      <Icon name="pencil" size={15} />
                    </button>
                    <button
                      className="icon-act danger"
                      title={items.length > 0 ? 'Tidak bisa dihapus selama masih dipakai produk' : 'Hapus kategori'}
                      onClick={() => onDelete(c.id)}
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                )}
              </div>

              <p className="cat-desc">{c.desc || 'Tanpa deskripsi'}</p>

              <div className="cat-metrics">
                <span><b>{items.length}</b> produk · <b>{unit.toLocaleString('id-ID')}</b> unit</span>
                <span><b>{rupiah(nilai)}</b></span>
              </div>

              <div className="cat-card-foot">
                <span>Lihat daftar produk</span>
                <Icon name="arrowRight" size={14} />
              </div>
            </div>
          )
        })}
      </div>

      {modal && <CategoryForm category={modal.category} onSave={onSave} onClose={() => setModal(null)} />}
    </div>
  )
}

export default Categories
