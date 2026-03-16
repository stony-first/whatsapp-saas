import crypto from "node:crypto";
import prisma from "../../config/database.js";
export class CompaniesService {
    async list() {
        return prisma.company.findMany({});
    }
    async create(input) {
        if (!input.name?.trim()) {
            throw new Error("company_name_required");
        }
        return prisma.company.create({
            data: {
                name: input.name.trim(),
                whatsappNumber: input.whatsappNumber,
                phoneNumberId: input.phoneNumberId?.trim() || crypto.randomUUID(),
                waAccessToken: input.waAccessToken || "",
                businessType: input.businessType,
            },
        });
    }
}
export const companiesService = new CompaniesService();
//# sourceMappingURL=companies.service.js.map