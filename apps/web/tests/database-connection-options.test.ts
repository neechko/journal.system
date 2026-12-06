import { describe, expect, it } from "vitest";
import { databaseConnectionOptions } from "../src/server/db/connection-options";

describe("database connection options", () => {
  it("leaves a local development server on plaintext", () => {
    const options = databaseConnectionOptions(
      "postgresql://postgres:postgres@127.0.0.1:5432/journal_system",
    );

    expect(options).toEqual({ ssl: false });
  });

  it("requires TLS for a hosted host", () => {
    const options = databaseConnectionOptions(
      "postgres://postgres.abc:secret@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres",
    );

    expect(options).toEqual({ ssl: true });
  });

  it("disables prepared statements on the transaction pooler", () => {
    const options = databaseConnectionOptions(
      "postgres://postgres.abc:secret@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres",
    );

    expect(options).toEqual({ ssl: true, prepare: false });
  });

  it("defers to an explicit sslmode parameter", () => {
    const options = databaseConnectionOptions(
      "postgres://user:secret@db.example.com:5432/app?sslmode=verify-full",
    );

    expect(options).toEqual({});
  });

  it("keeps pooler settings when sslmode is explicit", () => {
    const options = databaseConnectionOptions(
      "postgres://user:secret@db.example.com:6543/app?sslmode=require",
    );

    expect(options).toEqual({ prepare: false });
  });

  it("falls back to driver defaults for an unparseable value", () => {
    expect(databaseConnectionOptions("not a connection string")).toEqual({});
  });
});
