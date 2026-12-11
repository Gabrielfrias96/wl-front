import pg from "pg";
import { createDatabaseConnector } from "@aws-amplifygen3/db-js";

const { Pool } = pg;

// En Amplify el esquema lo aplican las migraciones de migrations/ durante el deploy.
// Solo en local (DATABASE_URL) creamos las tablas al arrancar.
const IS_AMPLIFY =
  Boolean(process.env.AMPLIFY_DATABASE_HOST) ||
  Boolean(process.env.AMPLIFY_BACKEND_BRANCH_ARN);

let poolPromise: Promise<pg.Pool> | null = null;
let schemaReady: Promise<void> | null = null;

async function createPool(): Promise<pg.Pool> {
  if (IS_AMPLIFY) {
    const db = createDatabaseConnector();
    const config = await db.pgConfig();
    return new Pool(config);
  }

  if (!process.env.DATABASE_URL) {
    throw new Error(
      "No se encontró configuración de Postgres. Corré con `aws amplifygen3 local run` o definí `DATABASE_URL` en `.env.local`."
    );
  }

  return new Pool({ connectionString: process.env.DATABASE_URL });
}

export async function getPool(): Promise<pg.Pool> {
  if (!poolPromise) {
    poolPromise = createPool();
  }
  return poolPromise;
}

async function ensureLocalSchema(pool: pg.Pool): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS groups (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          slug TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          budget_note TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS participants (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE UNIQUE INDEX IF NOT EXISTS participants_group_name_unique
          ON participants (group_id, lower(name));
        CREATE TABLE IF NOT EXISTS wishlist_items (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          url TEXT NOT NULL,
          price TEXT,
          note TEXT,
          image_url TEXT,
          reserved BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        ALTER TABLE wishlist_items ADD COLUMN IF NOT EXISTS image_url TEXT;
        CREATE INDEX IF NOT EXISTS idx_wishlist_items_participant
          ON wishlist_items (participant_id, created_at DESC);
      `);
    })();
  }
  await schemaReady;
}

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<pg.QueryResult<T>> {
  const pool = await getPool();
  if (!IS_AMPLIFY) {
    await ensureLocalSchema(pool);
  }
  return pool.query<T>(text, params);
}
