import { OrderStatus } from "@prisma/client";
import prisma from "../../config/database.js";
export class OrdersService {
    async list(companyId) {
        return prisma.order.findMany({
            where: { companyId },
            include: {
                items: {
                    include: {
                        product: true,
                    },
                },
                customer: true,
            },
            orderBy: { createdAt: "desc" },
        });
    }
    async create(companyId, input) {
        if (input.items.length === 0) {
            throw new Error("items cannot be empty");
        }
        const productIds = input.items.map((item) => item.productId);
        const products = await prisma.product.findMany({
            where: {
                companyId,
                id: { in: productIds },
            },
        });
        if (products.length !== productIds.length) {
            throw new Error("one or more products were not found for this company");
        }
        const productMap = new Map(products.map((product) => [product.id, product]));
        let totalAmount = 0;
        const orderItems = input.items.map((item) => {
            if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
                throw new Error("item quantity must be a positive integer");
            }
            const product = productMap.get(item.productId);
            if (!product) {
                throw new Error("invalid product in order payload");
            }
            const unitPrice = Number(product.price);
            totalAmount += unitPrice * item.quantity;
            return {
                productId: product.id,
                quantity: item.quantity,
                unitPrice: unitPrice.toString(),
            };
        });
        return prisma.order.create({
            data: {
                companyId,
                customerId: input.customerId,
                conversationId: input.conversationId,
                notes: input.notes,
                totalAmount: totalAmount.toString(),
                status: OrderStatus.PENDING,
                items: {
                    create: orderItems,
                },
            },
            include: {
                items: {
                    include: {
                        product: true,
                    },
                },
            },
        });
    }
}
export const ordersService = new OrdersService();
//# sourceMappingURL=orders.service.js.map