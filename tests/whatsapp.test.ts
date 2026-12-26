import assert from "node:assert/strict";
import test from "node:test";
import { createBusinessWhatsAppLink } from "../src/lib/whatsapp";
import {
  getMetaWhatsAppConfiguration,
} from "../src/server/integrations/meta-whatsapp";

test("business WhatsApp link requires a valid international phone number", () => {
  assert.equal(createBusinessWhatsAppLink(undefined, "Hello"), null);
  assert.equal(createBusinessWhatsAppLink("020 123 4567", "Hello"), null);
  assert.equal(createBusinessWhatsAppLink("+abc", "Hello"), null);
});

test("business WhatsApp link encodes the message for the configured number", () => {
  assert.equal(
    createBusinessWhatsAppLink(
      "+233 20 123 4567",
      "Hello NANAKAY GLOBAL TECHNOLOGIES",
    ),
    "https://wa.me/233201234567?text=Hello%20NANAKAY%20GLOBAL%20TECHNOLOGIES",
  );
});

test("Meta WhatsApp notification configuration accepts only the sending credentials", () => {
  const keys = [
    "WHATSAPP_META_PHONE_NUMBER_ID",
    "WHATSAPP_META_ACCESS_TOKEN",
    "WHATSAPP_PERSONAL_NUMBER",
  ] as const;
  const previous = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  process.env.WHATSAPP_META_PHONE_NUMBER_ID = "123456789";
  process.env.WHATSAPP_META_ACCESS_TOKEN = "123456789012345678901234567890";
  process.env.WHATSAPP_PERSONAL_NUMBER = "+233536626329";
  assert.equal(getMetaWhatsAppConfiguration()?.WHATSAPP_PERSONAL_NUMBER, "+233536626329");
  for (const key of keys) {
    if (previous[key] === undefined) delete process.env[key];
    else process.env[key] = previous[key];
  }
});

test("Meta WhatsApp notifications default to the configured personal number", () => {
  const previous = process.env.WHATSAPP_PERSONAL_NUMBER;
  delete process.env.WHATSAPP_PERSONAL_NUMBER;
  process.env.WHATSAPP_META_PHONE_NUMBER_ID = "123456789";
  process.env.WHATSAPP_META_ACCESS_TOKEN = "123456789012345678901234567890";
  assert.equal(getMetaWhatsAppConfiguration()?.WHATSAPP_PERSONAL_NUMBER, "+233536626329");
  delete process.env.WHATSAPP_META_PHONE_NUMBER_ID;
  delete process.env.WHATSAPP_META_ACCESS_TOKEN;
  if (previous === undefined) delete process.env.WHATSAPP_PERSONAL_NUMBER;
  else process.env.WHATSAPP_PERSONAL_NUMBER = previous;
});
