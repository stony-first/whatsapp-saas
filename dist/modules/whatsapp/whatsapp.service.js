import { MessageRole } from "@prisma/client";
import prisma from "../../config/database.js";
import { chatbotService } from "../chatbot/chatbot.service.js";
import { sendWhatsAppText } from "./whatsapp.client.js";
export class WhatsAppService {
    async processInboundMessage(payload) {
        const company = await prisma.company.findUnique({
            where: { phoneNumberId: payload.phoneNumberId },
            select: {
                id: true,
                name: true,
            },
        });
        if (!company) {
            return {
                processed: false,
                reason: "company_not_found_for_phone_number_id",
            };
        }
        const customer = await prisma.customer.upsert({
            where: {
                companyId_phone: {
                    companyId: company.id,
                    phone: payload.from,
                },
            },
            update: {},
            create: {
                companyId: company.id,
                phone: payload.from,
            },
        });
        const activeConversation = await prisma.conversation.findFirst({
            where: {
                companyId: company.id,
                customerId: customer.id,
                status: "ACTIVE",
            },
            orderBy: { startedAt: "desc" },
        });
        const conversation = activeConversation ||
            (await prisma.conversation.create({
                data: {
                    companyId: company.id,
                    customerId: customer.id,
                    status: "ACTIVE",
                },
            }));
        await prisma.message.create({
            data: {
                conversationId: conversation.id,
                role: MessageRole.USER,
                content: payload.text,
            },
        });
        const reply = await chatbotService.generateTenantReply(company.id, payload.text);
        await prisma.message.create({
            data: {
                conversationId: conversation.id,
                role: MessageRole.BOT,
                content: reply,
            },
        });
        // Best effort send via WhatsApp Business API
        const sendResult = await sendWhatsAppText(payload.from, reply);
        return {
            processed: true,
            companyId: company.id,
            companyName: company.name,
            conversationId: conversation.id,
            reply,
            delivery: sendResult,
        };
    }
}
export const whatsAppService = new WhatsAppService();
//# sourceMappingURL=whatsapp.service.js.map