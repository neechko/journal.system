import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { GET } from "../src/app/api/health/route";

afterEach(() => vi.unstubAllEnvs());

async function read(response: Response) {
  return (await response.json()) as Record<string, unknown>;
}

describe("health endpoint", () => {
  it("reports an unconfigured runtime instead of throwing", async () => {
    vi.stubEnv("DATABASE_URL", "");

    const response = await GET();
    const body = await read(response);

    expect(response.status).toBe(503);
    expect(body.status).toBe("degraded");
    expect(body.database).toBe("unconfigured");
    expect(body.code).toBe("DB_NOT_CONFIGURED");
  });

  it("reports an unreachable server with a stable code and no driver detail", async () => {
    vi.stubEnv(
      "DATABASE_URL",
      "postgresql://postgres:postgres@127.0.0.1:5999/journal_system",
    );

    const response = await GET();
    const body = await read(response);
    const serialized = JSON.stringify(body);

    expect(response.status).toBe(503);
    expect(body.database).toBe("unreachable");
    expect(body.code).toBe("DB_UNREACHABLE");
    expect(serialized).not.toContain("5999");
    expect(serialized).not.toContain("postgres");
  });

  it("is never cached", async () => {
    vi.stubEnv("DATABASE_URL", "");

    const response = await GET();

    expect(response.headers.get("cache-control")).toBe("no-store");
  });
});
