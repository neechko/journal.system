import { describe, expect, it } from "vitest";
import {
  databaseFailureCode,
  isStorageFailure,
} from "../src/server/db/diagnostics";

function codedError(code: string, message = "driver failure") {
  return Object.assign(new Error(message), { code });
}

describe("database failure classification", () => {
  it("reads the code the driver wrapped in a query error", () => {
    const queryError = new Error("Failed query: select 1", {
      cause: codedError("ECONNREFUSED", "connect ECONNREFUSED"),
    });

    expect(databaseFailureCode(queryError)).toBe("DB_UNREACHABLE");
  });

  it("walks several cause levels", () => {
    const outer = new Error("outer", {
      cause: new Error("middle", { cause: codedError("28P01") }),
    });

    expect(databaseFailureCode(outer)).toBe("DB_AUTH_FAILED");
  });

  it("separates a missing schema from an unreachable server", () => {
    expect(databaseFailureCode(codedError("42P01"))).toBe("DB_SCHEMA_MISSING");
    expect(databaseFailureCode(codedError("3D000"))).toBe("DB_NOT_FOUND");
  });

  it("treats connection exceptions and resource exhaustion as unavailable", () => {
    expect(databaseFailureCode(codedError("08006"))).toBe("DB_UNAVAILABLE");
    expect(databaseFailureCode(codedError("53300"))).toBe("DB_UNAVAILABLE");
    expect(databaseFailureCode(codedError("57P03"))).toBe("DB_UNAVAILABLE");
  });

  it("does not blame storage for a data error", () => {
    const code = databaseFailureCode(codedError("23505", "duplicate key"));

    expect(code).toBe("DB_QUERY_FAILED");
    expect(isStorageFailure(code)).toBe(false);
  });

  it("classifies an unknown error as a query failure", () => {
    expect(databaseFailureCode(new Error("boom"))).toBe("DB_QUERY_FAILED");
    expect(databaseFailureCode("not an error")).toBe("DB_QUERY_FAILED");
    expect(databaseFailureCode(null)).toBe("DB_QUERY_FAILED");
  });
});
