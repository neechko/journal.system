import postgres from "postgres";
import { databaseConnectionOptions } from "@/server/db/connection-options";
import {
  databaseFailureCode,
  type DatabaseFailureCode,
} from "@/server/db/diagnostics";

/**
 * Liveness for the platform's own storage. A public page cannot render without
 * the database, so this endpoint answers the question a 500 page cannot: whether
 * the runtime can reach its storage, and which class of failure it hit.
 *
 * It reports a coarse state and a stable code only. No host, credential, driver
 * message, or schema detail is exposed.
 */

export const dynamic = "force-dynamic";

type DatabaseState =
  | "ready"
  | "schema_missing"
  | "unconfigured"
  | "unreachable"
  | "auth_failed"
  | "not_found"
  | "unavailable"
  | "query_failed";

const STATE_BY_CODE: Record<DatabaseFailureCode, DatabaseState> = {
  DB_NOT_CONFIGURED: "unconfigured",
  DB_UNREACHABLE: "unreachable",
  DB_AUTH_FAILED: "auth_failed",
  DB_NOT_FOUND: "not_found",
  DB_SCHEMA_MISSING: "schema_missing",
  DB_UNAVAILABLE: "unavailable",
  DB_QUERY_FAILED: "query_failed",
};

function report(database: DatabaseState, code?: DatabaseFailureCode) {
  const ready = database === "ready";

  return Response.json(
    {
      status: ready ? "ok" : "degraded",
      database,
      ...(code ? { code } : {}),
      checkedAt: new Date().toISOString(),
    },
    {
      status: ready ? 200 : 503,
      headers: { "cache-control": "no-store" },
    },
  );
}

export async function GET() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    return report("unconfigured", "DB_NOT_CONFIGURED");
  }

  // A dedicated short-lived client keeps the probe bounded: the shared pool has
  // a longer connect timeout, which is fine for pages and too slow for a check.
  const client = postgres(connectionString, {
    max: 1,
    connect_timeout: 5,
    idle_timeout: 1,
    onnotice: () => undefined,
    ...databaseConnectionOptions(connectionString),
  });

  try {
    const rows = await client<{ ready: boolean }[]>`
      select to_regclass('public.journal') is not null as ready
    `;

    return rows[0]?.ready
      ? report("ready")
      : report("schema_missing", "DB_SCHEMA_MISSING");
  } catch (error) {
    const code = databaseFailureCode(error);
    return report(STATE_BY_CODE[code], code);
  } finally {
    await client.end({ timeout: 2 }).catch(() => undefined);
  }
}
