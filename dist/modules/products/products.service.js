import prisma from "../../config/database.js";
function ensurePositivePrice(price) {
    if (!Number.isFinite(price) || price < 0) {
        throw new Error("price must be a positive number");
    }
}
export class ProductsService {
    async list(companyId) {
        return prisma.product.findMany({
            where: { companyId },
            orderBy: { createdAt: "desc" },
        });
    }
    async create(companyId, input) {
        ensurePositivePrice(input.price);
        return prisma.product.create({
            data: {
                companyId,
                name: input.name,
                description: input.description,
                category: input.category,
                imageUrl: input.imageUrl,
                price: input.price.toString(),
            },
        });
    }
    async update(companyId, productId, input) {
        const existing = await prisma.product.findFirst({
            where: {
                id: productId,
                companyId,
            },
        });
        if (!existing) {
            return null;
        }
        if (typeof input.price === "number") {
            ensurePositivePrice(input.price);
        }
        return prisma.product.update({
            where: { id: productId },
            data: {
                ...input,
                ...(typeof input.price === "number" ? { price: input.price.toString() } : {}),
            },
        });
    }
    async remove(companyId, productId) {
        const existing = await prisma.product.findFirst({
            where: { id: productId, companyId },
        });
        if (!existing) {
            return false;
        }
        await prisma.product.delete({ where: { id: productId } });
        return true;
    }
}
export const productsService = new ProductsService();
//# sourceMappingURL=products.service.js.map