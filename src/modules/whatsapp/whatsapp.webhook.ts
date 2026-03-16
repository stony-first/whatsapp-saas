import crypto from "node:crypto";
import { env } from "../../config/env.js";
import type { ParsedInboundMessage, WhatsAppWebhookPayload } from "./whatsapp.types.js";

export function extractInboundMessages(payload: WhatsAppWebhookPayload): ParsedInboundMessage[] {
  const parsedMessages: ParsedInboundMessage[] = [];

  for (const entry of payload.entry || []) {
    for (const change of entry.changes || []) {
      const value = change.value;
      const phoneNumberId = value?.metadata?.phone_number_id?.trim();

      if (!phoneNumberId) {
        continue;
      }

      for (const message of value?.messages || []) {
        const from = message.from?.trim();
        const text = message.text?.body?.trim() || "";

        if (!from || !text) {
          continue;
        }

        parsedMessages.push({
          phoneNumberId,
          from,
          text,
        });
      }
    }
  }

  return parsedMessages;
}

export function verifyWebhookSignature(rawBody: string, signatureHeader: string | undefined): boolean {
  if (!env.waAppSecret || !signatureHeader) {
    return true; // fallback when not configured
  }
  const expected = crypto
    .createHmac("sha256", env.waAppSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  return signatureHeader.replace("sha256=", "").trim() === expected;
}

export function extractTwilioInbound(body: Record<string, any>): ParsedInboundMessage[] {
  const from = (body.WaId || body.From || "").toString().replace("whatsapp:", "").trim();
  const text = (body.Body || "").toString().trim();
  if (!from || !text) {
    return [];
  }
  // We don't have phoneNumberId per company with Twilio; use fixed marker
  const phoneNumberId = "twilio";
  return [{ phoneNumberId, from, text }];
}

export function verifyTwilioSignature(
  rawBody: string,
  url: string,
  signatureHeader: string | undefined
): boolean {
  if (!env.twilioAuthToken || !signatureHeader) {
    return true; // skip if not configured
  }
  try {
    const twilio = require("twilio");
    return twilio.validateRequest(env.twilioAuthToken, signatureHeader, url, rawBody);
  } catch {
    return true;
  }
}
