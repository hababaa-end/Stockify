// server/init-db.js
import bcrypt from 'bcryptjs'
import { pool } from './db.js'
import { categories, products, transactions, seedUsers } from './data.js'

const reset = process.argv.includes('--reset')

const jalan = async () => {
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL belum diisi di server/.env')
    process.exit(1)
  }
  const client = await pool.connect()
  try {
    if (reset) {
      await client.query('DROP TABLE IF EXISTS transactions, products, categories')
      console.log('🗑 Tabel lama dihapus (mode reset)')
    }

    await client.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id          TEXT PRIMARY KEY,
        name        TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        color       TEXT NOT NULL DEFAULT '#2f6fed'
      )`)

    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id          TEXT PRIMARY KEY,
        sku         TEXT NOT NULL UNIQUE,
        name        TEXT NOT NULL,
        category_id TEXT NOT NULL REFERENCES categories(id),
        stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
        min_stock   INTEGER NOT NULL DEFAULT 5 CHECK (min_stock >= 0),
        price       INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
        unit        TEXT NOT NULL DEFAULT 'pcs'
      )`)

    await client.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id         TEXT PRIMARY KEY,
        type       TEXT NOT NULL CHECK (type IN ('in', 'out')),
        product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
        qty        INTEGER NOT NULL CHECK (qty >= 1),
        note       TEXT NOT NULL DEFAULT '-',
        username   TEXT NOT NULL DEFAULT 'Habib',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`)

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            TEXT PRIMARY KEY,
        username      TEXT NOT NULL UNIQUE,
        name          TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role          TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'staff')),
        created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`)
    console.log('✅ Struktur tabel siap')

    const jumlahUser = (await client.query('SELECT COUNT(*)::int AS n FROM users')).rows[0].n
    if (jumlahUser === 0) {
      for (const u of seedUsers) {
        const hash = await bcrypt.hash(u.password, 10)
        await client.query(
          'INSERT INTO users (id, username, name, password_hash, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING',
          [u.id, u.username, u.name, hash, u.role]
        )
      }
      console.log(`✅ Mengisi ${seedUsers.length} akun demo (habib/admin123, rina/staff123)`)
    } else {
      console.log('ℹ️ Akun sudah ada, pengisian akun dilewati.')
    }

    const { rows } = await client.query('SELECT COUNT(*)::int AS n FROM categories')
    if (rows[0].n > 0) {
      console.log('ℹ️ Data barang sudah ada, pengisian contoh dilewati.')
      return
    }

    await client.query('BEGIN')
    for (const c of categories) {
      await client.query(
        'INSERT INTO categories (id, name, description, color) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING',
        [c.id, c.name, c.desc, c.color]
      )
    }
    for (const p of products) {
      await client.query(
        'INSERT INTO products (id, sku, name, category_id, stock, min_stock, price, unit) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING',
        [p.id, p.sku, p.name, p.categoryId, p.stock, p.minStock, p.price, p.unit]
      )
    }
    for (const t of transactions) {
      await client.query(
        'INSERT INTO transactions (id, type, product_id, qty, note, username, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING',
        [t.id, t.type, t.productId, t.qty, t.note, t.user, t.date]
      )
    }
    await client.query('COMMIT')
    console.log(`✅ Mengisi ${categories.length} kategori, ${products.length} produk, ${transactions.length} transaksi`)
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {})
    throw e
  } finally {
    client.release()
    await pool.end()
  }
}

jalan()
  .then(() => console.log('🏁 Selesai.'))
  .catch((e) => { console.error('❌ Gagal:', e.message); process.exit(1) })