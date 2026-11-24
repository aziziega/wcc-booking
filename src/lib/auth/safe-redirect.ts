/**
 * Sanitizes a redirect path to ensure it is a safe internal relative path.
 * Prevents open-redirect vulnerabilities.
 */
export function safeInternalPath(
  url: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!url || typeof url !== "string") {
    return fallback;
  }

  const trimmed = url.trim();

  // Must start with exactly one '/' and NOT followed by another '/' or '\'
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }

  // Reject protocol-like schemes (http:, https:, javascript:, etc.)
  if (trimmed.includes(":") || trimmed.includes("\\")) {
    return fallback;
  }

  return trimmed;
}
