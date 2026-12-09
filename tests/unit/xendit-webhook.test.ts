import { describe, it, expect } from "vitest";
import { verifyWebhookToken, shouldProcessWebhook } from "../../src/lib/xendit";

describe("Xendit Webhook Security", () => {
  it("rejects webhook if x-callback-token does not match", () => {
    expect(verifyWebhookToken("invalid-token", "correct-secret-token")).toBe(false);
  });

  it("accepts valid token", () => {
    expect(verifyWebhookToken("correct-secret-token", "correct-secret-token")).toBe(true);
  });

  it("skips processing if payment is already verified (idempotency)", () => {
    expect(shouldProcessWebhook("verified", "PAID")).toBe(false);
    expect(shouldProcessWebhook("verified", "EXPIRED")).toBe(false);
  });

  it("allows processing PAID or EXPIRED when payment is pending", () => {
    expect(shouldProcessWebhook("pending", "PAID")).toBe(true);
    expect(shouldProcessWebhook("pending", "EXPIRED")).toBe(true);
    expect(shouldProcessWebhook("expired", "EXPIRED")).toBe(false);
  });
});
