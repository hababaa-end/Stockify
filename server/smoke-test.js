// server/smoke-test.js
const BASE = 'http://localhost:5000/api'
let lulus = 0
let gagal = 0
let token = null

const cek = (nama, kondisi, info = '') => {
  if (kondisi) { lulus++; console.log(`✅ ${nama}`) }
  else { gagal++; console.log(`❌ ${nama} ${info}`) }
}

const req = async (method, path, body, pakaiToken = true) => {
  const headers = { 'Content-Type': 'application/json' }
  if (pakaiToken && token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined })
  return { status: res.status, data: await res.json() }
}

const jalan = async () => {
  console.log('🧪 Mengetes Stockify API (dengan auth)...\n')

  const health = await req('GET', '/health', null, false)
  cek('GET /health', health.status === 200 && health.data.status === 'ok')

  const loginSalah = await req('POST', '/auth/login', { username: 'habib', password: 'salah-total' }, false)
  cek('Login password salah ditolak (401)', loginSalah.status === 401)

  const login = await req('POST', '/auth/login', { username: 'habib', password: 'admin123' }, false)
  cek('Login admin berhasil + token', login.status === 200 && !!login.data.token)
  token = login.data.token

  const tanpaToken = await req('GET', '/products', null, false)
  cek('GET /products tanpa token ditolak (401)', tanpaToken.status === 401)

  await req('POST', '/demo/reset')

  const produk = await req('GET', '/products')
  cek('GET /products (seed 17)', produk.status === 200 && produk.data.length === 17, `(dapat ${produk.data.length})`)

  const cari = await req('GET', '/products?search=kardus')
  cek('GET /products?search=kardus', cari.data.length === 1 && cari.data[0].sku === 'PKG-001')

  const menipis = await req('GET', '/products?status=menipis')
  cek('GET /products?status=menipis', menipis.data.length === 3, `(dapat ${menipis.data.length})`)

  const baru = await req('POST', '/products', { name: 'Produk Tes Smoke', sku: 'TES-001', categoryId: 'c3', stock: 5, minStock: 2, price: 1000, unit: 'pcs' })
  cek('POST /products (buat baru)', baru.status === 201 && baru.data.sku === 'TES-001')
  const idBaru = baru.data.id

  const duplikat = await req('POST', '/products', { name: 'Duplikat', sku: 'TES-001', categoryId: 'c3' })
  cek('POST SKU duplikat ditolak (409)', duplikat.status === 409)

  const edit = await req('PUT', `/products/${idBaru}`, { price: 2500 })
  cek('PUT /products (edit harga)', edit.status === 200 && edit.data.price === 2500)

  const masuk = await req('POST', '/transactions', { type: 'in', productId: idBaru, qty: 10, note: 'tes masuk' })
  cek('POST transaksi masuk (5→15)', masuk.status === 201 && masuk.data.produk.stock === 15)

  const keluarGagal = await req('POST', '/transactions', { type: 'out', productId: idBaru, qty: 999 })
  cek('POST keluar melebihi stok ditolak (409)', keluarGagal.status === 409)

  const keluar = await req('POST', '/transactions', { type: 'out', productId: idBaru, qty: 4, note: 'tes keluar' })
  cek('POST transaksi keluar (15→11)', keluar.status === 201 && keluar.data.produk.stock === 11)

  const detail = await req('GET', `/products/${idBaru}`)
  cek('GET /products/:id + riwayat', detail.status === 200 && detail.data.riwayat.length === 2)

  const kategoriTerpakai = await req('DELETE', '/categories/c3')
  cek('DELETE kategori terpakai ditolak (409)', kategoriTerpakai.status === 409)

  const stats = await req('GET', '/stats')
  cek('GET /stats', stats.status === 200 && stats.data.totalProduk === 18)

  const hapus = await req('DELETE', `/products/${idBaru}`)
  cek('DELETE /products (bersih-bersih)', hapus.status === 200)

  const akhir = await req('GET', '/products')
  cek('Data kembali 17 produk', akhir.data.length === 17)

  const daftar = await req('POST', '/auth/register', { username: 'tesuser', name: 'Tes User', password: 'tes12345' }, false)
  cek('Register akun baru (201, role staff)', daftar.status === 201 && daftar.data.user.role === 'staff')

  const staffToken = daftar.data.token
  const resStaff = await fetch(BASE + '/users', { headers: { Authorization: `Bearer ${staffToken}` } })
  cek('Staff akses /users ditolak (403)', resStaff.status === 403)

  const hapusUser = await req('DELETE', `/users/${daftar.data.user.id}`)
  cek('Admin hapus akun tes (bersih-bersih)', hapusUser.status === 200)

  console.log(`\n🏁 Hasil: ${lulus} lulus, ${gagal} gagal`)
  if (gagal > 0) process.exit(1)
}

jalan().catch((e) => {
  console.error('❌ Tidak bisa menghubungi API. Pastikan server jalan dulu (npm.cmd run dev).')
  console.error(e.message)
  process.exit(1)
})