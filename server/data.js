// server/data.js
const hariLalu = (n, jam = 10) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(jam, 15 + n * 3, 0, 0)
  return d.toISOString()
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export const seedUsers = [
  { id: 'u1', username: 'habib', name: 'Habib', password: 'admin123', role: 'admin' },
  { id: 'u2', username: 'rina', name: 'Rina Sari', password: 'staff123', role: 'staff' },
]

export const categories = [
  { id: 'c1', name: 'Elektronik & Aksesoris', color: '#2f6fed', desc: 'Perangkat komputer dan aksesorisnya' },
  { id: 'c2', name: 'Alat Tulis Kantor', color: '#7c5cff', desc: 'Kebutuhan tulis-menulis dan kertas' },
  { id: 'c3', name: 'Kemasan & Packing', color: '#f5a30b', desc: 'Kardus, lakban, dan pelindung barang' },
  { id: 'c4', name: 'Kebersihan', color: '#0ea5a5', desc: 'Perlengkapan bersih-bersih kantor' },
  { id: 'c5', name: 'Perlengkapan Gudang', color: '#f4770b', desc: 'Alat kerja dan keselamatan tim gudang' },
  { id: 'c6', name: 'Konsumsi Pantry', color: '#e0499b', desc: 'Kopi, air, dan camilan rapat' },
]

export const products = [
  { id: 'p1', sku: 'ELK-001', name: 'Mouse Wireless Logitech M185', categoryId: 'c1', stock: 24, minStock: 10, price: 185000, unit: 'pcs' },
  { id: 'p2', sku: 'ELK-002', name: 'Keyboard USB Logitech K120', categoryId: 'c1', stock: 12, minStock: 8, price: 145000, unit: 'pcs' },
  { id: 'p3', sku: 'ELK-003', name: 'Kabel HDMI 2 meter', categoryId: 'c1', stock: 0, minStock: 5, price: 35000, unit: 'pcs' },
  { id: 'p4', sku: 'ELK-004', name: 'Flashdisk Sandisk 32GB', categoryId: 'c1', stock: 31, minStock: 10, price: 68000, unit: 'pcs' },
  { id: 'p5', sku: 'ATK-001', name: 'Pulpen Standard AE7', categoryId: 'c2', stock: 140, minStock: 50, price: 3500, unit: 'pcs' },
  { id: 'p6', sku: 'ATK-002', name: 'Kertas A4 70gr PaperOne', categoryId: 'c2', stock: 46, minStock: 20, price: 52000, unit: 'rim' },
  { id: 'p7', sku: 'ATK-003', name: 'Stapler Kenko HD-10', categoryId: 'c2', stock: 9, minStock: 5, price: 27500, unit: 'pcs' },
  { id: 'p8', sku: 'ATK-004', name: 'Spidol Whiteboard Snowman', categoryId: 'c2', stock: 6, minStock: 12, price: 9000, unit: 'pcs' },
  { id: 'p9', sku: 'PKG-001', name: 'Kardus 40x30x30 cm', categoryId: 'c3', stock: 120, minStock: 40, price: 6500, unit: 'pcs' },
  { id: 'p10', sku: 'PKG-002', name: 'Lakban Bening 48mm', categoryId: 'c3', stock: 75, minStock: 30, price: 12000, unit: 'roll' },
  { id: 'p11', sku: 'PKG-003', name: 'Bubble Wrap 50 meter', categoryId: 'c3', stock: 8, minStock: 6, price: 95000, unit: 'roll' },
  { id: 'p12', sku: 'KBR-001', name: 'Tisu Wajah Paseo 250s', categoryId: 'c4', stock: 38, minStock: 15, price: 18500, unit: 'box' },
  { id: 'p13', sku: 'KBR-002', name: 'Pembersih Lantai 1 liter', categoryId: 'c4', stock: 5, minStock: 10, price: 24000, unit: 'botol' },
  { id: 'p14', sku: 'GDG-001', name: 'Sarung Tangan Kerja', categoryId: 'c5', stock: 22, minStock: 10, price: 15000, unit: 'pasang' },
  { id: 'p15', sku: 'GDG-002', name: 'Cutter Besar Kenko', categoryId: 'c5', stock: 3, minStock: 6, price: 16500, unit: 'pcs' },
  { id: 'p16', sku: 'PTY-001', name: 'Kopi Kapal Api (isi 10)', categoryId: 'c6', stock: 60, minStock: 25, price: 14500, unit: 'pack' },
  { id: 'p17', sku: 'PTY-002', name: 'Air Mineral 600ml (karton)', categoryId: 'c6', stock: 14, minStock: 8, price: 42000, unit: 'karton' },
]

export const transactions = [
  { id: 't1', type: 'out', productId: 'p5', qty: 20, note: 'Permintaan divisi keuangan', user: 'Habib', date: hariLalu(0, 9) },
  { id: 't2', type: 'in', productId: 'p9', qty: 60, note: 'PO #1082 dari supplier', user: 'Habib', date: hariLalu(0, 8) },
  { id: 't3', type: 'out', productId: 'p1', qty: 2, note: 'Ruang meeting baru', user: 'Habib', date: hariLalu(0, 11) },
  { id: 't4', type: 'out', productId: 'p10', qty: 10, note: 'Packing pesanan marketplace', user: 'Habib', date: hariLalu(1, 14) },
  { id: 't5', type: 'in', productId: 'p6', qty: 20, note: 'Restok bulanan', user: 'Habib', date: hariLalu(1, 10) },
  { id: 't6', type: 'out', productId: 'p16', qty: 12, note: 'Konsumsi rapat mingguan', user: 'Habib', date: hariLalu(2, 13) },
  { id: 't7', type: 'out', productId: 'p12', qty: 6, note: 'Kebersihan lantai 2', user: 'Habib', date: hariLalu(2, 9) },
  { id: 't8', type: 'in', productId: 'p2', qty: 6, note: 'PO #1079', user: 'Habib', date: hariLalu(3, 10) },
  { id: 't9', type: 'out', productId: 'p4', qty: 4, note: 'Inventaris laptop baru', user: 'Habib', date: hariLalu(3, 15) },
  { id: 't10', type: 'out', productId: 'p11', qty: 2, note: 'Packing barang pecah belah', user: 'Habib', date: hariLalu(4, 11) },
  { id: 't11', type: 'in', productId: 'p17', qty: 10, note: 'Restok pantry', user: 'Habib', date: hariLalu(4, 9) },
  { id: 't12', type: 'out', productId: 'p14', qty: 5, note: 'Tim bongkar muat', user: 'Habib', date: hariLalu(5, 10) },
  { id: 't13', type: 'out', productId: 'p7', qty: 3, note: 'Alat tulis admin', user: 'Habib', date: hariLalu(5, 14) },
  { id: 't14', type: 'in', productId: 'p1', qty: 10, note: 'PO #1075', user: 'Habib', date: hariLalu(6, 9) },
  { id: 't15', type: 'out', productId: 'p13', qty: 4, note: 'Stok gudang lama', user: 'Habib', date: hariLalu(6, 16) },
].sort((a, b) => new Date(b.date) - new Date(a.date))