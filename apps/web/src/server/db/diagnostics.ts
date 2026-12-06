/**
 * Classifies a database failure into a stable code that is safe to expose.
 *
 * The driver and the query builder both wrap the original error, so the code
 * that identifies the failure can sit several `cause` levels below the error
 * that reaches the page. Nothing here surfaces a host, a credential, or a
 * driver message.
 */

export type DatabaseFailureCode =
  | "DB_NOT_CONFIGURED"
  | "DB_UNREACHABLE"
  | "DB_AUTH_FAILED"
  | "DB_NOT_FOUND"
  | "DB_SCHEMA_MISSING"
  | "DB_UNAVAILABLE"
  | "DB_QUERY_FAILED";

const UNREACHABLE_CODES = new Set([
  "ENOTFOUND",
  "EAI_AGAIN",
  "ECONNREFUSED",
  "ECONNRESET",
  "ECONNABORTED",
  "ETIMEDOUT",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "EPIPE",
  "CONNECT_TIMEOUT",
  "CONNECTION_CLOSED",
  "CONNECTION_ENDED",
  "CONNECTION_DESTROYED",
  "CONNECTION_CONNECT_TIMEOUT",
]);

const AUTH_CODES = new Set(["28P01", "28000"]);
const UNAVAILABLE_PREFIXES = ["08", "53"];
const UNAVAILABLE_CODES = new Set(["57P01", "57P02", "57P03"]);

function errorChain(error: unknown, limit = 5): unknown[] {
  const chain: unknown[] = [];
  let current = error;

  for (let depth = 0; depth < limit; depth += 1) {
    if (typeof current !== "object" || current === null) break;
    chain.push(current);
    current = "cause" in current ? current.cause : null;
  }

  return chain;
}

function codeOf(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const code = "code" in error ? error.code : undefined;
  return typeof code === "string" ? code : undefined;
}

export function databaseFailureCode(error: unknown): DatabaseFailureCode {
  for (const link of errorChain(error)) {
    const code = codeOf(link);

    if (!code) continue;
    if (UNREACHABLE_CODES.has(code)) return "DB_UNREACHABLE";
    if (AUTH_CODES.has(code)) return "DB_AUTH_FAILED";
    if (code === "3D000") return "DB_NOT_FOUND";
    if (code === "42P01") return "DB_SCHEMA_MISSING";
    if (UNAVAILABLE_CODES.has(code)) return "DB_UNAVAILABLE";
    if (UNAVAILABLE_PREFIXES.some((prefix) => code.startsWith(prefix))) {
      return "DB_UNAVAILABLE";
    }
  }

  return "DB_QUERY_FAILED";
}

/**
 * True when the application cannot reach or read its own storage, as opposed to
 * a query that ran but failed on data or constraints.
 */
export function isStorageFailure(code: DatabaseFailureCode): boolean {
  return code !== "DB_QUERY_FAILED";
}
