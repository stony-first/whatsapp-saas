import prisma from "../../config/database.js";

export interface CreateProductInput {
  name: string;
  description?: string;
  price: number;
  category?: string;
  imageUrl?: string;
}

export interface UpdateProductInput {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  imageUrl?: string;
  isAvailable?: boolean;
}

function ensurePositivePrice(price: number): void {
  if (!Number.isFinite(price) || price < 0) {
    throw new Error("price must be a positive number");
  }
}

export class ProductsService {
  async list(companyId: string) {
    return prisma.product.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(companyId: string, input: CreateProductInput) {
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

  async update(companyId: string, productId: string, input: UpdateProductInput) {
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

  async remove(companyId: string, productId: string) {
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
