export interface WhatsAppWebhookMessage {
    from: string;
    id?: string;
    text?: {
        body?: string;
    };
}
export interface WhatsAppWebhookValue {
    metadata?: {
        phone_number_id?: string;
    };
    messages?: WhatsAppWebhookMessage[];
}
export interface WhatsAppWebhookChange {
    value?: WhatsAppWebhookValue;
}
export interface WhatsAppWebhookEntry {
    changes?: WhatsAppWebhookChange[];
}
export interface WhatsAppWebhookPayload {
    entry?: WhatsAppWebhookEntry[];
}
export interface ParsedInboundMessage {
    phoneNumberId: string;
    from: string;
    text: string;
}
//# sourceMappingURL=whatsapp.types.d.ts.map