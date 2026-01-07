import Database from 'better-sqlite3'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { readFileSync } from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

let db: Database.Database | null = null

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.')
  }
  return db
}

export async function initDatabase(): Promise<Database.Database> {
  const dbPath = process.env.DATABASE_PATH || join(__dirname, '../../data/tpims.db')
  
  db = new Database(dbPath)
  
  // Enable foreign keys
  db.pragma('foreign_keys = ON')
  
  // Enable WAL mode for better performance
  db.pragma('journal_mode = WAL')
  
  // Read and execute schema
  const schemaPath = join(__dirname, 'schema.sql')
  const schema = readFileSync(schemaPath, 'utf-8')
  
  db.exec(schema)
  
  console.log(`Database initialized at ${dbPath}`)
  
  return db
}

export function closeDatabase(): void {
  if (db) {
    db.close()
    db = null
  }
}

// Generic query helpers
export function queryAll<T>(sql: string, params: unknown[] = []): T[] {
  return getDatabase().prepare(sql).all(...params) as T[]
}

export function queryOne<T>(sql: string, params: unknown[] = []): T | undefined {
  return getDatabase().prepare(sql).get(...params) as T | undefined
}

export function execute(sql: string, params: unknown[] = []): Database.RunResult {
  return getDatabase().prepare(sql).run(...params)
}

export function transaction<T>(fn: () => T): T {
  return getDatabase().transaction(fn)()
}
