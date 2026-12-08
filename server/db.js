// server/db.js
import 'dotenv/config'
import pg from 'pg'

const { Pool } = pg

export const pool = new Pool({ connectionString: process.env.DATABASE_URL })

// Kalau koneksi ke database kedip sesaat, catat saja — jangan sampai server ikut mati.
pool.on('error', (err) => {
  console.error('⚠️ Koneksi database idle bermasalah:', err.message)
})