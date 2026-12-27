import { sql } from "drizzle-orm";
import { db } from "@/db";

let initPromise: Promise<void> | null = null;

/** Garantiza que las tablas existen (por si la base de datos está recién creada). */
export function ensureTables(): Promise<void> {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS conversions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        uid text NOT NULL,
        ip_hash text NOT NULL,
        url text NOT NULL,
        format text NOT NULL,
        quality text NOT NULL DEFAULT '',
        title text NOT NULL DEFAULT '',
        status text NOT NULL DEFAULT 'processing',
        stage text NOT NULL DEFAULT 'starting',
        progress integer NOT NULL DEFAULT 0,
        error text,
        file_path text,
        file_name text,
        size bigint,
        created_at timestamptz NOT NULL DEFAULT now(),
        finished_at timestamptz
      )`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS conversions_uid_idx ON conversions (uid, format, created_at)`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS conversions_ip_idx ON conversions (ip_hash, format, created_at)`);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id serial PRIMARY KEY,
        name text NOT NULL,
        email text NOT NULL,
        subject text NOT NULL DEFAULT '',
        message text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )`);
  })().catch((e) => {
    initPromise = null;
    throw e;
  });
  return initPromise;
}
