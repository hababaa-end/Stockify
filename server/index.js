// server/index.js
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from './db.js'
import { categories as seedCategories, products as seedProducts, transactions as seedTransactions } from './data.js'

const app = express()
const PORT = process.env.PORT || 5000
const JWT_SECRET = process.env.JWT_SECRET || 'stockify-dev-secret-jangan-dipakai-produksi'
if (!process.env.JWT_SECRET) console.warn('⚠️ JWT_SECRET belum diisi di .env — memakai secret bawaan (khusus belajar).')

const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean)

app.use(cors({
  origin: allowedOrigins.length
    ? (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin.replace(/\/+$/, '')))
    : true,
}))
app.use(express.json())

const mapKategori = (r) => ({ id: r.id, name: r.name, color: r.color, desc: r.description })
const mapProduk = (r) => ({ id: r.id, sku: r.sku, name: r.name, categoryId: r.category_id, stock: r.stock, minStock: r.min_stock, price: r.price, unit: r.unit })
const mapTrx = (r) => ({ id: r.id, type: r.type, productId: r.product_id, qty: r.qty, note: r.note, user: r.username, date: r.created_at })
const mapUser = (r) => ({ id: r.id, username: r.username, name: r.name, role: r.role, createdAt: r.created_at })
const statusStok = (p) => (p.stock === 0 ? 'habis' : p.stock <= p.minStock ? 'menipis' : 'aman')
const tanggalLokal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
const buatToken = (u) => jwt.sign({ id: u.id, username: u.username, name: u.name, role: u.role }, JWT_SECRET, { expiresIn: '7d' })

// ===== PENJAGA PINTU =====
const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Belum login. Silakan login dulu.' })
  try {
    req.user = jwt.verify(token, JWT_SECRET)
  } catch {
    return res.status(401).json({ error: 'Sesi berakhir atau token tidak valid. Silakan login ulang.' })
  }
  next()
}

const requireAdmin = async (req, res, next) => {
  const { rows } = await pool.query('SELECT role FROM users WHERE id = $1', [req.user.id])
  if (rows[0]?.role !== 'admin') return res.status(403).json({ error: 'Hanya admin yang boleh melakukan ini.' })
  next()
}

// ===== AUTH =====
app.post('/api/auth/register', async (req, res) => {
  const { username, name, password } = req.body ?? {}
  if (!username?.trim() || !/^[a-zA-Z0-9_]{3,20}$/.test(username.trim()))
    return res.status(400).json({ error: 'Username 3-20 karakter, huruf/angka/underscore saja.' })
  if (!name?.trim()) return res.status(400).json({ error: 'Nama lengkap wajib diisi.' })
  if (!password || password.length < 6) return res.status(400).json({ error: 'Password minimal 6 karakter.' })
  const ada = await pool.query('SELECT id FROM users WHERE LOWER(username) = LOWER($1)', [username.trim()])
  if (ada.rows[0]) return res.status(409).json({ error: 'Username sudah dipakai.' })
  const hash = await bcrypt.hash(password, 10)
  const { rows } = await pool.query(
    'INSERT INTO users (id, username, name, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [uid(), username.trim().toLowerCase(), name.trim(), hash, 'staff']
  )
  const user = mapUser(rows[0])
  res.status(201).json({ token: buatToken(rows[0]), user })
})

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body ?? {}
  const { rows } = await pool.query('SELECT * FROM users WHERE LOWER(username) = LOWER($1)', [(username || '').trim()])
  const u = rows[0]
  if (!u || !(await bcrypt.compare(password || '', u.password_hash)))
    return res.status(401).json({ error: 'Username atau password salah.' })
  res.json({ token: buatToken(u), user: mapUser(u) })
})

app.get('/api/auth/me', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id])
  if (!rows[0]) return res.status(401).json({ error: 'Akun tidak ditemukan. Silakan login ulang.' })
  res.json(mapUser(rows[0]))
})

// ===== PENGGUNA (ADMIN) =====
app.get('/api/users', requireAuth, requireAdmin, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM users ORDER BY created_at')
  res.json(rows.map(mapUser))
})

app.post('/api/users', requireAuth, requireAdmin, async (req, res) => {
  const { username, name, password, role = 'staff' } = req.body ?? {}
  if (!username?.trim() || !/^[a-zA-Z0-9_]{3,20}$/.test(username.trim()))
    return res.status(400).json({ error: 'Username 3-20 karakter, huruf/angka/underscore saja.' })
  if (!name?.trim()) return res.status(400).json({ error: 'Nama lengkap wajib diisi.' })
  if (!password || password.length < 6) return res.status(400).json({ error: 'Password minimal 6 karakter.' })
  if (role !== 'admin' && role !== 'staff') return res.status(400).json({ error: 'Role harus admin atau staff.' })
  const ada = await pool.query('SELECT id FROM users WHERE LOWER(username) = LOWER($1)', [username.trim()])
  if (ada.rows[0]) return res.status(409).json({ error: 'Username sudah dipakai.' })
  const hash = await bcrypt.hash(password, 10)
  const { rows } = await pool.query(
    'INSERT INTO users (id, username, name, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING *',
    [uid(), username.trim().toLowerCase(), name.trim(), hash, role]
  )
  res.status(201).json(mapUser(rows[0]))
})

app.put('/api/users/:id', requireAuth, requireAdmin, async (req, res) => {
  const ada = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id])
  if (!ada.rows[0]) return res.status(404).json({ error: 'Pengguna tidak ditemukan.' })
  const lama = ada.rows[0]
  const { name, role, password } = req.body ?? {}
  if (name !== undefined && !name.trim()) return res.status(400).json({ error: 'Nama tidak boleh kosong.' })
  if (role !== undefined && role !== 'admin' && role !== 'staff') return res.status(400).json({ error: 'Role harus admin atau staff.' })
  if (role === 'staff' && lama.role === 'admin') {
    const adminLain = (await pool.query("SELECT COUNT(*)::int AS n FROM users WHERE role = 'admin' AND id <> $1", [req.params.id])).rows[0].n
    if (adminLain === 0) return res.status(409).json({ error: 'Tidak bisa menurunkan admin terakhir.' })
  }
  if (password !== undefined && password !== '' && password.length < 6)
    return res.status(400).json({ error: 'Password baru minimal 6 karakter.' })
  const hash = password ? await bcrypt.hash(password, 10) : lama.password_hash
  const { rows } = await pool.query(
    'UPDATE users SET name = $1, role = $2, password_hash = $3 WHERE id = $4 RETURNING *',
    [name !== undefined ? name.trim() : lama.name, role !== undefined ? role : lama.role, hash, req.params.id]
  )
  res.json(mapUser(rows[0]))
})

app.delete('/api/users/:id', requireAuth, requireAdmin, async (req, res) => {
  if (req.params.id === req.user.id) return res.status(409).json({ error: 'Tidak bisa menghapus akun sendiri.' })
  const ada = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id])
  if (!ada.rows[0]) return res.status(404).json({ error: 'Pengguna tidak ditemukan.' })
  if (ada.rows[0].role === 'admin') {
    const adminLain = (await pool.query("SELECT COUNT(*)::int AS n FROM users WHERE role = 'admin' AND id <> $1", [req.params.id])).rows[0].n
    if (adminLain === 0) return res.status(409).json({ error: 'Tidak bisa menghapus admin terakhir.' })
  }
  const { rows } = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [req.params.id])
  res.json({ pesan: 'Pengguna dihapus.', user: mapUser(rows[0]) })
})

// ===== HEALTH =====
app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1')
  res.json({ status: 'ok', aplikasi: 'Stockify API', database: 'terhubung', waktu: new Date().toISOString() })
})

// ===== STATISTIK =====
app.get('/api/stats', requireAuth, async (req, res) => {
  const awalHari = new Date()
  awalHari.setHours(0, 0, 0, 0)
  const tujuhHari = new Date(awalHari)
  tujuhHari.setDate(tujuhHari.getDate() - 6)

  const ringkas = (await pool.query(`
    SELECT COUNT(*)::int AS total_produk,
           COALESCE(SUM(stock), 0)::int AS total_stok,
           COUNT(*) FILTER (WHERE stock <= min_stock)::int AS stok_bermasalah
    FROM products`)).rows[0]

  const hariIni = (await pool.query('SELECT COUNT(*)::int AS n FROM transactions WHERE created_at >= $1', [awalHari])).rows[0].n

  const perKategori = (await pool.query(`
    SELECT c.id, c.name, c.color,
           COUNT(p.id)::int AS jumlah_produk,
           COALESCE(SUM(p.stock), 0)::int AS total_stok
    FROM categories c LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id ORDER BY c.id`)).rows

  const trxRows = (await pool.query('SELECT type, qty, created_at FROM transactions WHERE created_at >= $1', [tujuhHari])).rows
  const aktivitas7Hari = [...Array(7)].map((_, i) => {
    const d = new Date(awalHari)
    d.setDate(d.getDate() + i)
    const trx = trxRows.filter((t) => new Date(t.created_at).toDateString() === d.toDateString())
    return {
      tanggal: tanggalLokal(d),
      masuk: trx.filter((t) => t.type === 'in').reduce((s, t) => s + t.qty, 0),
      keluar: trx.filter((t) => t.type === 'out').reduce((s, t) => s + t.qty, 0),
    }
  })

  res.json({
    totalProduk: ringkas.total_produk,
    totalStok: ringkas.total_stok,
    stokBermasalah: ringkas.stok_bermasalah,
    transaksiHariIni: hariIni,
    perKategori: perKategori.map((k) => ({ id: k.id, name: k.name, color: k.color, jumlahProduk: k.jumlah_produk, totalStok: k.total_stok })),
    aktivitas7Hari,
  })
})

// ===== KATEGORI =====
app.get('/api/categories', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM categories ORDER BY id')
  res.json(rows.map(mapKategori))
})

app.post('/api/categories', requireAuth, requireAdmin, async (req, res) => {
  const { name, desc = '', color = '#2f6fed' } = req.body ?? {}
  if (!name || !name.trim()) return res.status(400).json({ error: 'Nama kategori wajib diisi.' })
  const { rows } = await pool.query(
    'INSERT INTO categories (id, name, description, color) VALUES ($1, $2, $3, $4) RETURNING *',
    [uid(), name.trim(), desc, color]
  )
  res.status(201).json(mapKategori(rows[0]))
})

app.put('/api/categories/:id', requireAuth, requireAdmin, async (req, res) => {
  const ada = await pool.query('SELECT * FROM categories WHERE id = $1', [req.params.id])
  if (!ada.rows[0]) return res.status(404).json({ error: 'Kategori tidak ditemukan.' })
  const lama = mapKategori(ada.rows[0])
  const { name, desc, color } = req.body ?? {}
  if (name !== undefined && !name.trim()) return res.status(400).json({ error: 'Nama kategori tidak boleh kosong.' })
  const baru = { ...lama, ...(name !== undefined ? { name: name.trim() } : {}), ...(desc !== undefined ? { desc } : {}), ...(color !== undefined ? { color } : {}) }
  const { rows } = await pool.query(
    'UPDATE categories SET name = $1, description = $2, color = $3 WHERE id = $4 RETURNING *',
    [baru.name, baru.desc, baru.color, req.params.id]
  )
  res.json(mapKategori(rows[0]))
})

app.delete('/api/categories/:id', requireAuth, requireAdmin, async (req, res) => {
  const dipakai = (await pool.query('SELECT COUNT(*)::int AS n FROM products WHERE category_id = $1', [req.params.id])).rows[0].n
  if (dipakai > 0) return res.status(409).json({ error: 'Kategori masih dipakai produk. Pindahkan dulu produknya.' })
  const { rows } = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING *', [req.params.id])
  if (!rows[0]) return res.status(404).json({ error: 'Kategori tidak ditemukan.' })
  res.json({ pesan: 'Kategori dihapus.', kategori: mapKategori(rows[0]) })
})

// ===== PRODUK =====
app.get('/api/products', requireAuth, async (req, res) => {
  const { search = '', category = 'all', status = 'all', sort = 'name' } = req.query
  const where = []
  const params = []
  if (search) {
    params.push(`%${search}%`)
    where.push(`(name ILIKE $${params.length} OR sku ILIKE $${params.length})`)
  }
  if (category !== 'all') {
    params.push(category)
    where.push(`category_id = $${params.length}`)
  }
  if (status === 'habis') where.push('stock = 0')
  if (status === 'menipis') where.push('(stock > 0 AND stock <= min_stock)')
  if (status === 'aman') where.push('stock > min_stock')
  const order = { name: 'name ASC', stockAsc: 'stock ASC', stockDesc: 'stock DESC', priceDesc: 'price DESC' }[sort] ?? 'name ASC'
  const sql = `SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${order}`
  const { rows } = await pool.query(sql, params)
  res.json(rows.map(mapProduk))
})

app.get('/api/products/:id', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id])
  if (!rows[0]) return res.status(404).json({ error: 'Produk tidak ditemukan.' })
  const produk = mapProduk(rows[0])
  const riwayat = (await pool.query('SELECT * FROM transactions WHERE product_id = $1 ORDER BY created_at DESC LIMIT 10', [req.params.id])).rows
  res.json({ ...produk, status: statusStok(produk), riwayat: riwayat.map(mapTrx) })
})

app.post('/api/products', requireAuth, async (req, res) => {
  const { id, name, sku, categoryId, stock = 0, minStock = 5, price = 0, unit = 'pcs' } = req.body ?? {}
  if (!name?.trim() || !sku?.trim()) return res.status(400).json({ error: 'Nama dan SKU wajib diisi.' })
  const kat = await pool.query('SELECT id FROM categories WHERE id = $1', [categoryId])
  if (!kat.rows[0]) return res.status(400).json({ error: 'Kategori tidak valid.' })
  const skuAda = await pool.query('SELECT id FROM products WHERE UPPER(sku) = UPPER($1)', [sku.trim()])
  if (skuAda.rows[0]) return res.status(409).json({ error: 'SKU sudah dipakai produk lain.' })
  const idBaru = typeof id === 'string' && id.trim() ? id.trim() : uid()
  const idAda = await pool.query('SELECT id FROM products WHERE id = $1', [idBaru])
  if (idAda.rows[0]) return res.status(409).json({ error: 'ID produk sudah ada.' })
  const { rows } = await pool.query(
    'INSERT INTO products (id, sku, name, category_id, stock, min_stock, price, unit) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
    [idBaru, sku.trim().toUpperCase(), name.trim(), categoryId,
     Math.max(0, Number(stock) || 0), Math.max(0, Number(minStock) || 0), Math.max(0, Number(price) || 0), String(unit).trim() || 'pcs']
  )
  res.status(201).json(mapProduk(rows[0]))
})

app.put('/api/products/:id', requireAuth, async (req, res) => {
  const ada = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id])
  if (!ada.rows[0]) return res.status(404).json({ error: 'Produk tidak ditemukan.' })
  const lama = mapProduk(ada.rows[0])
  const { name, sku, categoryId, minStock, price, unit } = req.body ?? {}
  if (name !== undefined && !name.trim()) return res.status(400).json({ error: 'Nama tidak boleh kosong.' })
  if (sku !== undefined) {
    if (!sku.trim()) return res.status(400).json({ error: 'SKU tidak boleh kosong.' })
    const kembar = await pool.query('SELECT id FROM products WHERE UPPER(sku) = UPPER($1) AND id <> $2', [sku.trim(), req.params.id])
    if (kembar.rows[0]) return res.status(409).json({ error: 'SKU sudah dipakai produk lain.' })
  }
  if (categoryId !== undefined) {
    const kat = await pool.query('SELECT id FROM categories WHERE id = $1', [categoryId])
    if (!kat.rows[0]) return res.status(400).json({ error: 'Kategori tidak valid.' })
  }
  const baru = {
    ...lama,
    ...(name !== undefined ? { name: name.trim() } : {}),
    ...(sku !== undefined ? { sku: sku.trim().toUpperCase() } : {}),
    ...(categoryId !== undefined ? { categoryId } : {}),
    ...(minStock !== undefined ? { minStock: Math.max(0, Number(minStock) || 0) } : {}),
    ...(price !== undefined ? { price: Math.max(0, Number(price) || 0) } : {}),
    ...(unit !== undefined ? { unit: String(unit).trim() || lama.unit } : {}),
  }
  const { rows } = await pool.query(
    'UPDATE products SET sku = $1, name = $2, category_id = $3, min_stock = $4, price = $5, unit = $6 WHERE id = $7 RETURNING *',
    [baru.sku, baru.name, baru.categoryId, baru.minStock, baru.price, baru.unit, req.params.id]
  )
  res.json(mapProduk(rows[0]))
})

app.delete('/api/products/:id', requireAuth, requireAdmin, async (req, res) => {
  const { rows } = await pool.query('DELETE FROM products WHERE id = $1 RETURNING *', [req.params.id])
  if (!rows[0]) return res.status(404).json({ error: 'Produk tidak ditemukan.' })
  res.json({ pesan: 'Produk dihapus.', produk: mapProduk(rows[0]) })
})

// ===== TRANSAKSI =====
app.get('/api/transactions', requireAuth, async (req, res) => {
  const { type = 'all', search = '' } = req.query
  const { rows } = await pool.query(`
    SELECT t.* FROM transactions t
    LEFT JOIN products p ON p.id = t.product_id
    WHERE ($1 = 'all' OR t.type = $1)
      AND (COALESCE(p.name, '(produk dihapus)') || t.note || t.username) ILIKE $2
    ORDER BY t.created_at DESC`, [type, `%${search}%`])
  res.json(rows.map(mapTrx))
})

app.post('/api/transactions', requireAuth, async (req, res) => {
  const { type, productId, qty, note = '' } = req.body ?? {}
  if (type !== 'in' && type !== 'out') return res.status(400).json({ error: 'type harus "in" atau "out".' })
  const jumlah = Number(qty)
  if (!Number.isInteger(jumlah) || jumlah < 1) return res.status(400).json({ error: 'qty harus angka bulat minimal 1.' })
  const ada = await pool.query('SELECT * FROM products WHERE id = $1', [productId])
  if (!ada.rows[0]) return res.status(404).json({ error: 'Produk tidak ditemukan.' })
  const p = mapProduk(ada.rows[0])
  if (type === 'out' && jumlah > p.stock)
    return res.status(409).json({ error: `Stok ${p.name} cuma ${p.stock}. Tidak boleh keluar lebih dari itu.` })

  const delta = type === 'in' ? jumlah : -jumlah
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const upd = await client.query('UPDATE products SET stock = stock + $1 WHERE id = $2 AND stock + $1 >= 0 RETURNING *', [delta, productId])
    if (!upd.rows[0]) {
      await client.query('ROLLBACK')
      return res.status(409).json({ error: `Stok ${p.name} tidak cukup.` })
    }
    const ins = await client.query(
      'INSERT INTO transactions (id, type, product_id, qty, note, username, created_at) VALUES ($1, $2, $3, $4, $5, $6, NOW()) RETURNING *',
      [uid(), type, productId, jumlah, note || '-', req.user.name]
    )
    await client.query('COMMIT')
    res.status(201).json({ transaksi: mapTrx(ins.rows[0]), produk: mapProduk(upd.rows[0]) })
  } catch (e) {
    await client.query('ROLLBACK')
    throw e
  } finally {
    client.release()
  }
})

// ===== RESET DATA DEMO (ADMIN) =====
app.post('/api/demo/reset', requireAuth, requireAdmin, async (req, res) => {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('DELETE FROM transactions')
    await client.query('DELETE FROM products')
    await client.query('DELETE FROM categories')
    for (const c of seedCategories) {
      await client.query('INSERT INTO categories (id, name, description, color) VALUES ($1, $2, $3, $4)', [c.id, c.name, c.desc, c.color])
    }
    for (const p of seedProducts) {
      await client.query('INSERT INTO products (id, sku, name, category_id, stock, min_stock, price, unit) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [p.id, p.sku, p.name, p.categoryId, p.stock, p.minStock, p.price, p.unit])
    }
    for (const t of seedTransactions) {
      await client.query('INSERT INTO transactions (id, type, product_id, qty, note, username, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [t.id, t.type, t.productId, t.qty, t.note, t.user, t.date])
    }
    await client.query('COMMIT')
    res.json({ pesan: 'Data demo direset.', kategori: seedCategories.length, produk: seedProducts.length, transaksi: seedTransactions.length })
  } catch (e) {
    await client.query('ROLLBACK')
    throw e
  } finally {
    client.release()
  }
})

// ===== 404 & error tak terduga =====
app.use((req, res) => res.status(404).json({ error: `Endpoint ${req.method} ${req.path} tidak ada.` }))
app.use((err, req, res, next) => {
  console.error('💥 Error server:', err.message)
  res.status(500).json({ error: 'Terjadi kesalahan di server.' })
})

try {
  await pool.query('SELECT 1')
  console.log('✅ Terhubung ke database Neon')
} catch (e) {
  console.error('❌ Gagal terhubung ke database. Cek DATABASE_URL di server/.env')
  console.error(e.message)
  process.exit(1)
}

app.listen(PORT, () => {
  console.log(`✅ Stockify API jalan di http://localhost:${PORT}`)
})