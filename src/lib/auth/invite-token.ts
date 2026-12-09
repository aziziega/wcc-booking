import crypto from "crypto";

export interface StaffInvitePayload {
  email: string;
  fullName: string;
  role: "admin" | "owner";
  exp: number;
}

function getInviteSecret(): string {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.XENDIT_CALLBACK_TOKEN ||
    "wcc-dev-invite-secret"
  );
}

export function createInviteToken(
  payload: Omit<StaffInvitePayload, "exp">,
  ttlHours = 24
): string {
  const fullPayload: StaffInvitePayload = {
    ...payload,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getInviteSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyInviteToken(token: string | null | undefined): StaffInvitePayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, providedSig] = token.split(".");
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getInviteSecret())
    .update(encoded)
    .digest("base64url");

  const bufA = Buffer.from(providedSig);
  const bufB = Buffer.from(expectedSig);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8")) as StaffInvitePayload;
    if (!parsed.email || !parsed.fullName || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
