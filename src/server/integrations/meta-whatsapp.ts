import "server-only";
import { z } from "zod";
import { normalizeWhatsAppNumber } from "@/lib/whatsapp";
import { DeliveryError } from "@/server/integrations/delivery-error";

const metaConfigurationSchema = z.object({
  WHATSAPP_META_PHONE_NUMBER_ID: z.string().regex(/^[0-9]+$/),
  WHATSAPP_META_ACCESS_TOKEN: z.string().min(20),
  WHATSAPP_PERSONAL_NUMBER: z.string().regex(/^\+[1-9]\d{7,14}$/),
  WHATSAPP_META_GRAPH_VERSION: z.string().regex(/^v\d+(?:\.\d+)?$/).default("v22.0"),
  WHATSAPP_META_TEMPLATE_NAME: z.string().trim().min(1).max(512).optional(),
  WHATSAPP_META_TEMPLATE_LOCALE: z.string().regex(/^[a-z]{2}(?:_[A-Z]{2})?$/).optional(),
});

export type MetaWhatsAppConfiguration = z.infer<typeof metaConfigurationSchema>;

export function getMetaWhatsAppConfiguration(): MetaWhatsAppConfiguration | null {
  const configuredPersonalNumber =
    process.env.WHATSAPP_PERSONAL_NUMBER?.trim() || "+233536626329";
  const normalizedNumber = normalizeWhatsAppNumber(
    configuredPersonalNumber,
  );
  const parsed = metaConfigurationSchema.safeParse({
    ...process.env,
    WHATSAPP_PERSONAL_NUMBER: normalizedNumber ? `+${normalizedNumber}` : process.env.WHATSAPP_PERSONAL_NUMBER,
  });
  return parsed.success ? parsed.data : null;
}

export async function sendMetaWhatsAppText(
  configuration: MetaWhatsAppConfiguration,
  to: string,
  text: string,
  templateParameters: string[] = [],
) {
  const normalized = normalizeWhatsAppNumber(to);
  if (!normalized) throw new DeliveryError("Invalid WhatsApp destination number.", false);

  let response: Response;
  try {
    response = await fetch(
      `https://graph.facebook.com/${configuration.WHATSAPP_META_GRAPH_VERSION}/${configuration.WHATSAPP_META_PHONE_NUMBER_ID}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${configuration.WHATSAPP_META_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          configuration.WHATSAPP_META_TEMPLATE_NAME
            ? {
                messaging_product: "whatsapp",
                recipient_type: "individual",
                to: normalized,
                type: "template",
                template: {
                  name: configuration.WHATSAPP_META_TEMPLATE_NAME,
                  language: {
                    code: configuration.WHATSAPP_META_TEMPLATE_LOCALE ?? "en",
                  },
                  ...(templateParameters.length
                    ? {
                        components: [
                          {
                            type: "body",
                            parameters: templateParameters.map((parameter) => ({
                              type: "text",
                              text: parameter.slice(0, 1024),
                            })),
                          },
                        ],
                      }
                    : {}),
                },
              }
            : {
                messaging_product: "whatsapp",
                recipient_type: "individual",
                to: normalized,
                type: "text",
                text: { preview_url: false, body: text },
              },
        ),
        signal: AbortSignal.timeout(15_000),
      },
    );
  } catch {
    throw new DeliveryError("Meta WhatsApp request failed due to a network error.", true);
  }

  const result = await response.json().catch(() => null) as {
    messages?: Array<{ id?: unknown }>;
    error?: { message?: unknown };
  } | null;
  if (!response.ok) {
    const detail =
      typeof result?.error?.message === "string"
        ? result.error.message
        : `Meta WhatsApp returned HTTP ${response.status}.`;
    throw new DeliveryError(detail, response.status === 429 || response.status >= 500);
  }
  const messageId = result?.messages?.[0]?.id;
  if (typeof messageId !== "string") {
    throw new DeliveryError("Meta returned an invalid WhatsApp response.", true);
  }
  return messageId;
}
