import fs from "fs";
import path from "path";
import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";
import { env } from "../src/config/env";

function loadSslConfig(): { rejectUnauthorized: true; ca?: string } | undefined {
  let caPem: string | undefined;

  if (env.DATABASE_CA_CERT && env.DATABASE_CA_CERT.trim().length > 0) {
    caPem = env.DATABASE_CA_CERT.replace(/\\n/g, "\n").trim();
  } else if (env.DATABASE_CA_PATH && env.DATABASE_CA_PATH.trim().length > 0) {
    const candidates = path.isAbsolute(env.DATABASE_CA_PATH)
      ? [env.DATABASE_CA_PATH]
      : [
          path.resolve(process.cwd(), env.DATABASE_CA_PATH),
          path.resolve(__dirname, "..", env.DATABASE_CA_PATH),
          path.resolve(__dirname, "../..", env.DATABASE_CA_PATH),
        ];

    const foundPath = candidates.find((p) => fs.existsSync(p));
    if (foundPath) {
      caPem = fs.readFileSync(foundPath, "utf8");
    } else {
      throw new Error(`Aiven CA certificate file not found. Checked: ${candidates.join(", ")}`);
    }
  }

  const parsedUrl = new URL(env.DATABASE_URL);
  const sslMode = parsedUrl.searchParams.get("sslmode");
  const requiresSsl = Boolean(caPem) || sslMode === "require" || sslMode === "verify-full" || env.isProduction;

  if (!requiresSsl) {
    return undefined;
  }

  return caPem ? { rejectUnauthorized: true, ca: caPem } : { rejectUnauthorized: true };
}

function buildConnectionString(): string {
  const parsedUrl = new URL(env.DATABASE_URL);
  if (parsedUrl.searchParams.has("sslmode")) {
    parsedUrl.searchParams.delete("sslmode");
  }
  return parsedUrl.toString();
}

export const pool = new Pool({
  connectionString: buildConnectionString(),
  ssl: loadSslConfig(),
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
  statement_timeout: 15000,
  query_timeout: 15000,
  allowExitOnIdle: true,
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err.message);
});

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return pool.query<T>(text, params);
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function testDatabaseConnection(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("SELECT 1");
  } finally {
    client.release();
  }
}

export async function closePool(): Promise<void> {
  await pool.end();
}
