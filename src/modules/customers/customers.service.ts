import prisma from "../../config/database.js";

export interface CreateCustomerInput {
  phone: string;
  name?: string;
  email?: string;
}

export class CustomersService {
  async list(companyId: string) {
    return prisma.customer.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(companyId: string, input: CreateCustomerInput) {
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
