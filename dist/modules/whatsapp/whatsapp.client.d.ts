export declare function sendWhatsAppText(to: string, body: string): Promise<{
    sent: boolean;
    reason: string;
    provider?: undefined;
    messageId?: undefined;
} | {
    sent: boolean;
    provider: string;
    messageId: any;
    reason?: undefined;
} | {
    sent: boolean;
    provider: string;
    reason: string;
    messageId?: undefined;
}>;
//# sourceMappingURL=whatsapp.client.d.ts.map