// src/components/Users.jsx
import { useEffect, useState } from 'react'
import Icon from './Icon'
import * as api from '../api'
import { tanggalJam } from '../utils'

function UserForm({ user, onSave, onClose }) {
  const [form, setForm] = useState({
    name: user?.name ?? '',
    username: user?.username ?? '',
    password: '',
    role: user?.role ?? 'staff',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      if (user) {
        const data = { name: form.name.trim(), role: form.role }
        if (form.password) data.password = form.password
        await onSave(data, user.id)
      } else {
        await onSave({ name: form.name.trim(), username: form.username.trim(), password: form.password, role: form.role })
      }
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3><Icon name="users" size={17} /> {user ? 'Edit Pengguna' : 'Tambah Pengguna'}</h3>
        <label>Nama Lengkap<input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="cth: Rina Sari" /></label>
        {!user && (
          <label>Username<input value={form.username} onChange={(e) => set('username', e.target.value)} placeholder="3-20 karakter, huruf/angka/_" /></label>
        )}
        <label>{user ? 'Password Baru (kosongkan jika tidak diganti)' : 'Password'}
          <input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="Minimal 6 karakter" />
        </label>
        <label>Peran
          <select value={form.role} onChange={(e) => set('role', e.target.value)}>
            <option value="staff">Staff — operasional harian</option>
            <option value="admin">Admin — akses penuh</option>
          </select>
        </label>
        {error && <p className="form-error"><Icon name="alert" size={14} /> {error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Batal</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Menyimpan...' : user ? 'Simpan' : 'Tambah'}</button>
        </div>
      </form>
    </div>
  )
}

function Users({ session }) {
  const [daftar, setDaftar] = useState([])
  const [modal, setModal] = useState(null)
  const [error, setError] = useState('')

  const muat = async () => {
    try {
      setDaftar(await api.getUsers())
      setError('')
    } catch (e) {
      setError(e.message)
    }
  }
  useEffect(() => { muat() }, [])

  const simpan = async (data, id) => {
    if (id) await api.updateUser(id, data)
    else await api.createUser(data)
    await muat()
  }

  const hapus = async (u) => {
    if (!window.confirm(`Hapus akun "${u.name}" (${u.username})?`)) return
    try {
      await api.deleteUser(u.id)
      await muat()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Manajemen Pengguna</h1>
          <p>{daftar.length} akun terdaftar · hanya admin yang bisa membuka halaman ini</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({})}><Icon name="plus" size={16} /> Tambah Pengguna</button>
      </div>

      {error && <p className="form-error"><Icon name="alert" size={14} /> {error}</p>}

      <div className="table-wrap">
        <table>
          <thead><tr><th>Nama</th><th>Username</th><th>Peran</th><th>Dibuat</th><th>Aksi</th></tr></thead>
          <tbody>
            {daftar.map((u) => (
              <tr key={u.id}>
                <td>
                  <p className="cell-name">{u.name} {u.id === session.user.id && <span className="cat-badge" style={{ background: '#e8f7fe', color: '#0e9de0' }}>kamu</span>}</p>
                </td>
                <td className="cell-sub">{u.username}</td>
                <td><span className={`pill ${u.role === 'admin' ? 'pill-menipis' : 'pill-aman'}`}><Icon name="shield" size={12} /> {u.role}</span></td>
                <td className="cell-sub">{tanggalJam(u.createdAt)}</td>
                <td>
                  <div className="row-actions">
                    <button className="icon-act" title="Edit" onClick={() => setModal({ user: u })}><Icon name="pencil" size={16} /></button>
                    <button className="icon-act danger" title={u.id === session.user.id ? 'Tidak bisa hapus akun sendiri' : 'Hapus'}
                      disabled={u.id === session.user.id} onClick={() => hapus(u)}>
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="table-count">Admin terakhir tidak bisa diturunkan atau dihapus — pagar pengaman di server.</p>

      {modal && <UserForm user={modal.user} onSave={simpan} onClose={() => setModal(null)} />}
    </div>
  )
}

export default Users