import pg from "pg";
import { createDatabaseConnector } from "@aws-amplifygen3/db-js";

const { Pool } = pg;

let poolPromise: Promise<pg.Pool> | null = null;
let schemaReady: Promise<void> | null = null;

async function createPool(): Promise<pg.Pool> {
  const isAmplify =
    Boolean(process.env.AMPLIFY_DATABASE_HOST) ||
    Boolean(process.env.AMPLIFY_BACKEND_BRANCH_ARN);

  if (isAmplify) {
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

async function ensureSchema(pool: pg.Pool): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await pool.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS groups (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          slug TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          budget_note TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS participants (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
          name TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS participants_group_name_unique
          ON participants (group_id, lower(name));
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS wishlist_items (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          url TEXT NOT NULL,
          price TEXT,
          note TEXT,
          reserved BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(`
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
  await ensureSchema(pool);
  return pool.query<T>(text, params);
}
