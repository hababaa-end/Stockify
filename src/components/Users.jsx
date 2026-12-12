// src/components/Users.jsx — Clean Users Table & Role CustomSelect
import { useEffect, useState } from 'react'
import Icon from './Icon'
import CustomSelect from './CustomSelect'
import * as api from '../api'
import { tanggalJam } from '../utils'

const ROLE_OPTIONS = [
  { value: 'staff', label: 'Staff', sub: 'Operasional harian (stok dan produk)' },
  { value: 'admin', label: 'Admin', sub: 'Akses penuh termasuk pengguna dan kategori' },
]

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
        <h3><Icon name="users" size={16} /> {user ? 'Edit pengguna' : 'Tambah pengguna'}</h3>
        <label>
          Nama lengkap
          <input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Rina Sari" />
        </label>
        {!user && (
          <label>
            Username
            <input value={form.username} onChange={(e) => set('username', e.target.value)} placeholder="3–20 karakter, huruf, angka, atau _" />
          </label>
        )}
        <label>
          {user ? 'Password baru (kosongkan jika tidak diganti)' : 'Password'}
          <input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="Minimal 6 karakter" />
        </label>
        <label>
          Peran
          <CustomSelect
            className="cselect-full"
            value={form.role}
            onChange={(val) => set('role', val)}
            options={ROLE_OPTIONS}
          />
        </label>
        {error && <p className="form-error"><Icon name="alert" size={14} /> {error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Batal</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Menyimpan...' : user ? 'Simpan' : 'Tambah'}
          </button>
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
      <div className="sub-head">
        <p className="sub-head-desc">{daftar.length} akun terdaftar · kontrol peran admin dan staff</p>
        <button type="button" className="btn btn-primary" onClick={() => setModal({})}>
          <Icon name="plus" size={16} /> Tambah pengguna
        </button>
      </div>

      {error && <p className="form-error"><Icon name="alert" size={14} /> {error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Username</th>
              <th>Peran</th>
              <th>Dibuat</th>
              <th className="num">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {daftar.map((u) => (
              <tr key={u.id}>
                <td>
                  <span className="cell-name">{u.name}</span>
                  {u.id === session.user.id && <span className="cell-sub" style={{ marginLeft: 8 }}>(akun saat ini)</span>}
                </td>
                <td className="mono cell-sub">@{u.username}</td>
                <td>
                  <span className={`status-tag ${u.role === 'admin' ? 'status-menipis' : 'status-aman'}`}>
                    <span className="status-dot" />
                    <span style={{ textTransform: 'capitalize' }}>{u.role}</span>
                  </span>
                </td>
                <td className="cell-sub">{tanggalJam(u.createdAt)}</td>
                <td>
                  <div className="row-actions">
                    <button type="button" className="icon-act" title="Edit" aria-label={`Edit ${u.name}`} onClick={() => setModal({ user: u })}>
                      <Icon name="pencil" size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-act danger"
                      title={u.id === session.user.id ? 'Tidak bisa hapus akun sendiri' : 'Hapus'}
                      aria-label={`Hapus ${u.name}`}
                      disabled={u.id === session.user.id}
                      onClick={() => hapus(u)}
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="table-count">Admin terakhir dilindungi server agar tidak bisa diturunkan atau dihapus</p>

      {modal && <UserForm user={modal.user} onSave={simpan} onClose={() => setModal(null)} />}
    </div>
  )
}

export default Users
