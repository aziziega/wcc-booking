import { describe, it, expect } from "vitest";
import { validateEnv } from "../../src/lib/env";

describe("Environment Validation", () => {
  it("fails when NEXT_PUBLIC_SUPABASE_URL is missing", () => {
    expect(() =>
      validateEnv({
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
        SUPABASE_SERVICE_ROLE_KEY: "service-key",
        XENDIT_SECRET_KEY: "xnd_development_test",
        XENDIT_CALLBACK_TOKEN: "callback-token",
        NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      })
    ).toThrow();
  });

  it("passes when all required variables exist", () => {
    const valid = validateEnv({
      NEXT_PUBLIC_SUPABASE_URL: "https://test.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-key",
      XENDIT_SECRET_KEY: "xnd_development_test",
      XENDIT_CALLBACK_TOKEN: "callback-token",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    });
    expect(valid.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
    expect(valid.NEXT_PUBLIC_SUPABASE_URL).toBe("https://test.supabase.co");
  });
});
