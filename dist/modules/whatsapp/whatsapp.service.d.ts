import type { ParsedInboundMessage } from "./whatsapp.types.js";
export declare class WhatsAppService {
    processInboundMessage(payload: ParsedInboundMessage): Promise<{
        processed: boolean;
        reason: string;
        companyId?: undefined;
        companyName?: undefined;
        conversationId?: undefined;
        reply?: undefined;
        delivery?: undefined;
    } | {
        processed: boolean;
        companyId: any;
        companyName: any;
        conversationId: any;
        reply: string;
        delivery: {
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
        };
        reason?: undefined;
    }>;
}
export declare const whatsAppService: WhatsAppService;
//# sourceMappingURL=whatsapp.service.d.ts.map