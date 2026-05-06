import mysql from 'mysql2/promise'

const useMySQL = process.env.USE_MYSQL === 'true'

let pool = null

if (useMySQL) {
  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'av_arena',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  })
}

export async function dbQuery(sql, params = []) {
  if (!pool) throw new Error('MySQL is disabled')
  const [rows] = await pool.execute(sql, params)
  return rows
}

export async function dbHealth() {
  if (!pool) return { enabled: false, connected: false }
  try {
    await pool.query('SELECT 1')
    return { enabled: true, connected: true }
  } catch {
    return { enabled: true, connected: false }
  }
}

export { useMySQL }
