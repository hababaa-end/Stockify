// server/index.js
import app from './app.js'
import { pool } from './db.js'

const PORT = process.env.PORT || 5000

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
