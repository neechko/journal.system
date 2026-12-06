/**
 * Connection options derived from the runtime connection string.
 *
 * Two hosted-Postgres details fail as an opaque driver error when they are
 * missing, so they are derived here instead of being remembered per environment:
 *
 * - Managed providers reject plaintext connections, so any non-local host needs
 *   TLS. `ssl: true` keeps certificate verification on.
 * - Supavisor's transaction pooler (port 6543) does not support named prepared
 *   statements, so `prepare` has to be disabled there.
 *
 * An explicit `sslmode` in the URL is left alone: the driver reads it directly
 * and its value should win over the default decided here.
 */

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "host.docker.internal"]);
const TRANSACTION_POOLER_PORT = "6543";

export type DatabaseConnectionOptions = {
  ssl?: true | false;
  prepare?: false;
};

export function databaseConnectionOptions(
  connectionString: string,
): DatabaseConnectionOptions {
  let url: URL;

  try {
    url = new URL(connectionString);
  } catch {
    return {};
  }

  const host = url.hostname.toLowerCase();
  const isLocal =
    LOCAL_HOSTS.has(host) || host.endsWith(".localhost") || host.endsWith(".local");

  const options: DatabaseConnectionOptions = {};

  if (!url.searchParams.has("sslmode")) {
    options.ssl = !isLocal;
  }

  if (url.port === TRANSACTION_POOLER_PORT) {
    options.prepare = false;
  }

  return options;
}
