import { describe, it, expect } from "vitest";
import { verifyWebhookToken, shouldProcessWebhook } from "../../src/lib/xendit";

describe("Xendit Webhook Security", () => {
  it("rejects webhook if x-callback-token does not match", () => {
    const isValid = verifyWebhookToken("invalid-token", "correct-secret-token");
    expect(isValid).toBe(false);
  });

  it("accepts valid token", () => {
    const isValid = verifyWebhookToken("correct-secret-token", "correct-secret-token");
    expect(isValid).toBe(true);
  });

  it("skips processing if payment is already verified (idempotency)", () => {
    const shouldProcess = shouldProcessWebhook("verified", "PAID");
    expect(shouldProcess).toBe(false);
  });

  it("allows processing if payment is still pending and incoming status is PAID", () => {
    const shouldProcess = shouldProcessWebhook("pending", "PAID");
    expect(shouldProcess).toBe(true);
  });
});
