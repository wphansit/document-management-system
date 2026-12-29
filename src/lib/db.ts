import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

export type Sql = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;

type Cache = {
  pool?: pg.Pool;
  local?: Promise<PGlite>;
  ready?: Promise<void>;
};

const cache = globalThis as unknown as { dmsDb?: Cache };
cache.dmsDb ??= {};

function databaseUrl(): string {
  return process.env.DATABASE_URL?.trim() ?? "";
}

function poolConfig(): pg.PoolConfig {
  const connectionString = databaseUrl();
  return { connectionString, max: 5, ssl: sslFor(connectionString) };
}

function sslFor(connectionString: string): pg.ConnectionConfig["ssl"] {
  if (/sslmode=disable/i.test(connectionString)) return undefined;
  if (/neon\.tech|sslmode=require|sslmode=verify-full/i.test(connectionString)) {
    return { rejectUnauthorized: true };
  }
  return undefined;
}

export function usingPostgres(): boolean {
  return databaseUrl() !== "" && process.env.DMS_FORCE_LOCAL !== "1";
}

export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  if (usingPostgres()) {
    cache.dmsDb!.pool ??= new pg.Pool(poolConfig());
    const result = await cache.dmsDb!.pool.query(text, params);
    return result.rows as T[];
  }
  const db = await localDb();
  const result = await db.query<T>(text, params);
  return result.rows;
}

export async function withTransaction<T>(fn: (q: Sql) => Promise<T>): Promise<T> {
  if (usingPostgres()) {
    cache.dmsDb!.pool ??= new pg.Pool(poolConfig());
    const client = await cache.dmsDb!.pool.connect();
    const q: Sql = async (text, params = []) => (await client.query(text, params)).rows;
    try {
      await client.query("begin");
      const value = await fn(q);
      await client.query("commit");
      return value;
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }
  const db = await localDb();
  return db.transaction(async (tx) => {
    const q: Sql = async <T = Record<string, unknown>>(text: string, params: unknown[] = []) =>
      (await tx.query<T>(text, params)).rows;
    return fn(q);
  });
}

export async function ensureReady(): Promise<void> {
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  cache.dmsDb!.ready ??= start().catch((error: unknown) => {
    cache.dmsDb!.ready = undefined;
    throw error;
  });
  await cache.dmsDb!.ready;
}

export async function resetForTests(): Promise<void> {
  const state = cache.dmsDb;
  cache.dmsDb = {};
  if (state?.local) {
    const db = await state.local.catch(() => null);
    await db?.close().catch(() => undefined);
  }
  if (state?.pool) await state.pool.end().catch(() => undefined);
}

async function start(): Promise<void> {
  if (process.env.VERCEL && !usingPostgres()) {
    throw new Error("DATABASE_URL is not set");
  }
  if (!usingPostgres()) {
    await localDb();
  }
  const { seedIfEmpty } = await import("./seed");
  await seedIfEmpty();
}

async function localDb(): Promise<PGlite> {
  cache.dmsDb!.local ??= openLocal().catch((error: unknown) => {
    cache.dmsDb!.local = undefined;
    throw error;
  });
  return cache.dmsDb!.local;
}

async function openLocal(): Promise<PGlite> {
  const memory = process.env.DMS_PGLITE === "memory" || process.env.NODE_ENV === "test";
  const db = new PGlite(memory ? undefined : ".pglite");
  await db.exec("create table if not exists schema_migrations (name text primary key)");
  const done = new Set((await db.query<{ name: string }>("select name from schema_migrations")).rows.map((row) => row.name));
  const files = (await readdir("migrations").catch(() => [])).filter((file) => file.endsWith(".sql")).sort();
  for (const file of files.filter((name) => !done.has(name))) {
    const migration = await readFile(path.join("migrations", file), "utf8");
    await db.transaction(async (tx) => {
      await tx.exec(migration);
      await tx.query("insert into schema_migrations (name) values ($1)", [file]);
    });
  }
  return db;
}
