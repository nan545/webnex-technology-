import { apiError } from "@/server/api/response";

export function rejectCrossOriginMutation(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) {
    return apiError(403, "ORIGIN_REQUIRED", "A same-origin request is required.");
  }

  try {
    const requestOrigin = new URL(request.url);
    const submittedOrigin = new URL(origin);
    const allowedOrigins = new Set<string>();

    allowedOrigins.add(requestOrigin.origin);
    if (process.env.NEXT_PUBLIC_SITE_URL) {
      try {
        allowedOrigins.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
      } catch {
        // The canonical public origin is validated elsewhere.
      }
    }

    const forwardedProtocol = request.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim();
    const forwardedHost = request.headers
      .get("x-forwarded-host")
      ?.split(",")[0]
      ?.trim();
    const host = forwardedHost || request.headers.get("host")?.trim();
    if (host) {
      const protocol =
        forwardedProtocol
        || (process.env.NODE_ENV === "production" ? "https" : requestOrigin.protocol.replace(":", ""));
      allowedOrigins.add(`${protocol}://${host}`);
    }

    for (const value of (process.env.TRUSTED_ORIGINS ?? "").split(",")) {
      const trusted = value.trim();
      if (!trusted) continue;
      try {
        allowedOrigins.add(new URL(trusted).origin);
      } catch {
        // Ignore malformed optional origins.
      }
    }

    return allowedOrigins.has(submittedOrigin.origin)
      ? null
      : apiError(403, "ORIGIN_NOT_ALLOWED", "This request origin is not allowed.");
  } catch {
    return apiError(400, "INVALID_ORIGIN", "The request origin is invalid.");
  }
}
