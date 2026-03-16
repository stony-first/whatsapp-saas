import prisma from "../../config/database.js";
export class CustomersService {
    async list(companyId) {
        return prisma.customer.findMany({
            where: { companyId },
            orderBy: { createdAt: "desc" },
        });
    }
    async create(companyId, input) {
        if (!input.phone) {
            throw new Error("phone_required");
        }
        return prisma.customer.upsert({
            where: {
                companyId_phone: {
                    companyId,
                    phone: input.phone,
                },
            },
            create: {
                companyId,
                phone: input.phone,
                name: input.name,
                email: input.email,
            },
            update: {
                name: input.name,
                email: input.email,
            },
        });
    }
}
export const customersService = new CustomersService();
//# sourceMappingURL=customers.service.js.map