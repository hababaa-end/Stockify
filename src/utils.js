// src/utils.js
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export const rupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID')

export const tanggalJam = (iso) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export const hariLalu = (n, jam = 10) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(jam, 15 + n * 3, 0, 0)
  return d.toISOString()
}

export const statusStok = (p) => (p.stock === 0 ? 'habis' : p.stock <= p.minStock ? 'menipis' : 'aman')

export const labelStatus = { aman: 'Aman', menipis: 'Menipis', habis: 'Habis' }

export const muatData = (kunci, cadangan) => {
  try {
    const isi = localStorage.getItem(kunci)
    return isi ? JSON.parse(isi) : cadangan
  } catch {
    return cadangan
  }
}