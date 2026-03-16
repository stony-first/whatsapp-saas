import prisma from "../../config/database.js";
import { aiService } from "../ai/ai.service.js";
export class ChatbotService {
    async generateTenantReply(companyId, customerMessage) {
        const [company, products] = await Promise.all([
            prisma.company.findUnique({
                where: { id: companyId },
                select: { id: true, name: true },
            }),
            prisma.product.findMany({
                where: { companyId, isAvailable: true },
                orderBy: { createdAt: "desc" },
                take: 5,
                select: { name: true, price: true },
            }),
        ]);
        if (!company) {
            return "Entreprise introuvable.";
        }
        // Try AI if disponible
        const aiReply = await aiService.generate({
            companyName: company.name,
            customerMessage,
            products: products.map((p) => ({ name: p.name, price: p.price.toString() })),
        });
        if (aiReply?.text) {
            return aiReply.text;
        }
        const normalizedMessage = customerMessage.toLowerCase();
        const asksForCatalog = normalizedMessage.includes("menu") ||
            normalizedMessage.includes("produit") ||
            normalizedMessage.includes("prix");
        if (asksForCatalog && products.length > 0) {
            const catalog = products
                .map((product) => `${product.name} (${product.price.toString()})`)
                .join(", ");
            return `${company.name} - Produits disponibles: ${catalog}.`;
        }
        return `${company.name}: merci pour votre message. Nous revenons vers vous rapidement.`;
    }
}
export const chatbotService = new ChatbotService();
//# sourceMappingURL=chatbot.service.js.map