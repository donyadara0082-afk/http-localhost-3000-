import { Pool, type QueryResult, type QueryResultRow } from "pg";

const globalForPg = globalThis as unknown as { pgPool?: Pool };

function getPool(): Pool {
  if (globalForPg.pgPool) return globalForPg.pgPool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
  }
  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
  if (process.env.NODE_ENV !== "production") globalForPg.pgPool = pool;
  return pool;
}

export const db = {
  query: <T extends QueryResultRow = any>(text: string, values?: any[]): Promise<QueryResult<T>> =>
    getPool().query<T>(text, values),
  connect: () => getPool().connect(),
};
