// src/components/Categories.jsx — Distinct Category Icons + Clickable Filter Cards
import { useState } from 'react'
import Icon from './Icon'
import { getCategoryIcon } from '../categoryVisuals'
import { PALET } from '../data/seed'
import { rupiah } from '../utils'

function CategoryForm({ category, onSave, onClose }) {
  const [name, setName] = useState(category?.name ?? '')
  const [desc, setDesc] = useState(category?.desc ?? '')
  const [color, setColor] = useState(category?.color ?? PALET[0])
  const [error, setError] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  const previewIcon = getCategoryIcon({ id: category?.id, name, desc })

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
          <span className="cat-ico" style={{ background: color + '1a', color }}>
            <Icon name={previewIcon} size={19} />
          </span>
          <div>
            <p className="cell-name">{name.trim() || 'Pratinjau Kategori'}</p>
            <p className="cell-sub">Ikon otomatis menyesuaikan nama kategori</p>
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
        <label>Warna Identitas</label>
        <div className="swatches">
          {PALET.map((w) => (
            <button
              type="button"
              key={w}
              className={`swatch ${color === w ? 'active' : ''}`}
              style={{ background: w }}
              onClick={() => setColor(w)}
              aria-label={`Warna ${w}`}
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
          <p>{categories.length} kategori · klik kartu untuk melihat produk dalam kategori tersebut</p>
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
          const ico = getCategoryIcon(c)

          return (
            <div
              className="cat-card"
              key={c.id}
              onClick={() => onOpenCategory && onOpenCategory(c.id)}
            >
              <div className="cat-card-top">
                <div className="cat-card-head">
                  <span className="cat-ico" style={{ background: c.color + '18', color: c.color, border: `1px solid ${c.color}30` }}>
                    <Icon name={ico} size={20} />
                  </span>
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
