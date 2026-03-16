import crypto from "node:crypto";
import prisma from "../../config/database.js";

export interface CreateCompanyInput {
  name: string;
  whatsappNumber?: string;
  phoneNumberId?: string;
  waAccessToken?: string;
  businessType?: string;
}

export class CompaniesService {
  async list() {
    return prisma.company.findMany({});
  }

  async create(input: CreateCompanyInput) {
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
