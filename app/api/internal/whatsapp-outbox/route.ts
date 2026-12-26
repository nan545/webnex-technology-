import { verifyWhatsAppWorkflowToken } from "@/server/integrations/github-notification-trigger";
import { getMetaWhatsAppConfiguration } from "@/server/integrations/meta-whatsapp";
import { dispatchWhatsAppOutbox } from "@/server/integrations/whatsapp-outbox";
import { errors } from "jose";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!getMetaWhatsAppConfiguration()
    || !process.env.WHATSAPP_DISPATCH_GITHUB_REPOSITORY_ID
    || !process.env.WHATSAPP_DISPATCH_GITHUB_WORKFLOW_REF) {
    return Response.json({ error: "WhatsApp dispatch is not configured." }, { status: 503 });
  }

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ") || authorization.length > 10_000) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    if (!await verifyWhatsAppWorkflowToken(authorization.slice(7))) {
      return Response.json({ error: "Unauthorized." }, { status: 401 });
    }
  } catch (error) {
    if (error instanceof errors.JWTInvalid
      || error instanceof errors.JWSInvalid
      || error instanceof errors.JWTExpired
      || error instanceof errors.JWTClaimValidationFailed
      || error instanceof errors.JWSSignatureVerificationFailed
      || error instanceof errors.JWKSNoMatchingKey
      || error instanceof errors.JOSENotSupported) {
      return Response.json({ error: "Workflow identity could not be verified." }, { status: 401 });
    }
    console.error("WhatsApp workflow identity verification unavailable:", error instanceof Error ? error.name : "unknown error");
    return Response.json({ error: "Workflow identity verification unavailable." }, { status: 503 });
  }

  try {
    const counts = await dispatchWhatsAppOutbox(10);
    return Response.json(counts, {
      status: counts.failed || counts.retried ? 503 : 200,
    });
  } catch (error) {
    console.error("WhatsApp dispatch failed:", error instanceof Error ? error.message : "unknown error");
    return Response.json({ error: "WhatsApp dispatch failed; check server logs." }, { status: 503 });
  }
}
