// src/components/Categories.jsx
import { useState } from 'react'
import Icon from './Icon'
import { PALET } from '../data/seed'

function CategoryForm({ category, onSave, onClose }) {
  const [name, setName] = useState(category?.name ?? '')
  const [desc, setDesc] = useState(category?.desc ?? '')
  const [color, setColor] = useState(category?.color ?? PALET[0])
  const [error, setError] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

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
        <h3><Icon name="tag" size={17} /> {category ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
        <label>Nama Kategori<input value={name} onChange={(e) => setName(e.target.value)} placeholder="cth: Peralatan Listrik" /></label>
        <label>Deskripsi<input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Deskripsi singkat (opsional)" /></label>
        <label>Warna Label</label>
        <div className="swatches">
          {PALET.map((w) => (
            <button type="button" key={w} className={`swatch ${color === w ? 'active' : ''}`}
              style={{ background: w }} onClick={() => setColor(w)} aria-label={`Warna ${w}`} />
          ))}
        </div>
        {error && <p className="form-error"><Icon name="alert" size={14} /> {error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Batal</button>
          <button type="submit" className="btn btn-primary" disabled={menyimpan}>{menyimpan ? 'Menyimpan...' : category ? 'Simpan' : 'Tambah'}</button>
        </div>
      </form>
    </div>
  )
}

function Categories({ categories, products, onSave, onDelete, isAdmin }) {
  const [modal, setModal] = useState(null)
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Manajemen Kategori</h1>
          <p>{categories.length} kategori · warna dipakai di badge &amp; grafik</p>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={() => setModal({})}><Icon name="plus" size={16} /> Tambah Kategori</button>}
      </div>
      <div className="cat-grid">
        {categories.map((c) => {
          const items = products.filter((p) => p.categoryId === c.id)
          const unit = items.reduce((s, p) => s + p.stock, 0)
          return (
            <div className="cat-card" key={c.id}>
              <div className="cat-card-head">
                <span className="cat-ico" style={{ background: c.color + '1a', color: c.color }}><Icon name="tag" size={17} /></span>
                <h3>{c.name}</h3>
              </div>
              <p className="cat-desc">{c.desc || 'Tanpa deskripsi'}</p>
              <p className="cat-stats"><b>{items.length}</b> produk · <b>{unit.toLocaleString('id-ID')}</b> unit</p>
              {isAdmin && (
                <div className="row-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => setModal({ category: c })}><Icon name="pencil" size={14} /> Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => onDelete(c.id)}><Icon name="trash" size={14} /> Hapus</button>
                </div>
              )}
            </div>
          )
        })}
      </div>
      {modal && <CategoryForm category={modal.category} onSave={onSave} onClose={() => setModal(null)} />}
    </div>
  )
}

export default Categories