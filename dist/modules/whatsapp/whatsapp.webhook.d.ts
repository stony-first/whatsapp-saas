import type { ParsedInboundMessage, WhatsAppWebhookPayload } from "./whatsapp.types.js";
export declare function extractInboundMessages(payload: WhatsAppWebhookPayload): ParsedInboundMessage[];
export declare function verifyWebhookSignature(rawBody: string, signatureHeader: string | undefined): boolean;
export declare function extractTwilioInbound(body: Record<string, any>): ParsedInboundMessage[];
export declare function verifyTwilioSignature(rawBody: string, url: string, signatureHeader: string | undefined): boolean;
//# sourceMappingURL=whatsapp.webhook.d.ts.map