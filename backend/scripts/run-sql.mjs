import 'dotenv/config'
import fs from 'fs/promises'
import path from 'path'
import mysql from 'mysql2/promise'

const fileArg = process.argv[2]

if (!fileArg) {
  // eslint-disable-next-line no-console
  console.error('Usage: node scripts/run-sql.mjs <relative-sql-file-path>')
  process.exit(1)
}

const sqlPath = path.resolve(process.cwd(), fileArg)
const sql = await fs.readFile(sqlPath, 'utf8')

let connection
try {
  connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  })
  await connection.query(sql)
  // eslint-disable-next-line no-console
  console.log(`Executed SQL file: ${fileArg}`)
} catch (error) {
  // eslint-disable-next-line no-console
  console.error(
    `Failed to run SQL. Ensure MySQL is running and .env DB credentials are correct. (${error.code || 'UNKNOWN'})`,
  )
  process.exit(1)
} finally {
  if (connection) await connection.end()
}
