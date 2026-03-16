import prisma from "../../config/database.js";
export class ConversationsService {
    async list(companyId) {
        return prisma.conversation.findMany({
            where: { companyId },
            orderBy: { startedAt: "desc" },
            include: {
                customer: true,
                _count: { select: { messages: true } },
            },
            take: 50,
        });
    }
    async getMessages(companyId, conversationId) {
        return prisma.message.findMany({
            where: {
                conversation: {
                    id: conversationId,
                    companyId,
                },
            },
            orderBy: { sentAt: "asc" },
        });
    }
}
export const conversationsService = new ConversationsService();
//# sourceMappingURL=conversations.service.js.map