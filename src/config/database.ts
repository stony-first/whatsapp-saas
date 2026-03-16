import crypto from 'node:crypto';
import { config as loadEnv } from 'dotenv';

loadEnv({ path: '.env', quiet: true });

// Force Prisma engine to wasm to avoid native binary download in this environment
process.env.PRISMA_CLIENT_ENGINE_TYPE = process.env.PRISMA_CLIENT_ENGINE_TYPE || 'wasm';

const { PrismaClient } = await import('@prisma/client');
type PrismaClientInstance = InstanceType<typeof PrismaClient>;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientInstance | InMemoryPrisma | undefined;
};

// Get database URL from environment
const databaseUrl = process.env.DATABASE_URL;

class InMemoryPrisma {
  private companies: any[] = [];
  private products: any[] = [];
  private customers: any[] = [];
  private conversations: any[] = [];
  private messages: any[] = [];
  private orders: any[] = [];

  constructor() {
    const defaultCompanyId = "sandbox-company";
    this.companies.push({ id: defaultCompanyId, name: "Sandbox", phoneNumberId: "sandbox" });
  }

  company = {
    findUnique: async ({ where, select }: any) => {
      const c = this.companies.find((x) => x.phoneNumberId === where.phoneNumberId || x.id === where.id);
      if (!c) return null;
      if (!select) return c;
      const out: any = {};
      for (const key of Object.keys(select)) {
        if (select[key]) out[key] = (c as any)[key];
      }
      return out;
    },
    findMany: async () => this.companies,
    create: async ({ data }: any) => {
      const comp = { ...data, id: crypto.randomUUID(), createdAt: Date.now(), updatedAt: Date.now() };
      this.companies.push(comp);
      return comp;
    },
  };

  product = {
    findMany: async ({ where = {}, orderBy, take, select }: any) => {
      let items = this.products.filter((p) => !where.companyId || p.companyId === where.companyId);
      if (where.isAvailable !== undefined) items = items.filter((p) => p.isAvailable === where.isAvailable);
      if (where.id?.in) items = items.filter((p) => where.id.in.includes(p.id));
      if (orderBy?.createdAt === "desc") items = [...items].sort((a, b) => b.createdAt - a.createdAt);
      if (typeof take === "number") items = items.slice(0, take);
      if (select) {
        return items.map((p) => {
          const out: any = {};
          for (const key of Object.keys(select)) if (select[key]) out[key] = (p as any)[key];
          return out;
        });
      }
      return items;
    },
    findFirst: async ({ where }: any) => {
      return this.products.find((p) => p.id === where.id && p.companyId === where.companyId) || null;
    },
    create: async ({ data }: any) => {
      const prod = { ...data, id: crypto.randomUUID(), createdAt: Date.now(), updatedAt: Date.now() };
      this.products.push(prod);
      return prod;
    },
    update: async ({ where, data }: any) => {
      const idx = this.products.findIndex((p) => p.id === where.id);
      if (idx === -1) throw new Error("not found");
      this.products[idx] = { ...this.products[idx], ...data, updatedAt: Date.now() };
      return this.products[idx];
    },
    delete: async ({ where }: any) => {
      const idx = this.products.findIndex((p) => p.id === where.id);
      if (idx === -1) throw new Error("not found");
      const [removed] = this.products.splice(idx, 1);
      return removed;
    },
  };

  customer = {
    upsert: async ({ where, update, create }: any) => {
      const idx = this.customers.findIndex(
        (c) => c.companyId === where.companyId_phone.companyId && c.phone === where.companyId_phone.phone
      );
      if (idx !== -1) {
        this.customers[idx] = { ...this.customers[idx], ...update };
        return this.customers[idx];
      }
      const cust = { ...create, id: crypto.randomUUID(), createdAt: Date.now(), updatedAt: Date.now() };
      this.customers.push(cust);
      return cust;
    },
    findMany: async ({ where, orderBy }: any) => {
      let items = this.customers.filter((c) => c.companyId === where.companyId);
      if (orderBy?.createdAt === "desc") items = [...items].sort((a, b) => b.createdAt - a.createdAt);
      return items;
    },
  };

  conversation = {
    findFirst: async ({ where, orderBy }: any) => {
      let items = this.conversations.filter(
        (c) => c.companyId === where.companyId && c.customerId === where.customerId && c.status === where.status
      );
      if (orderBy?.startedAt === "desc") items = [...items].sort((a, b) => b.startedAt - a.startedAt);
      return items[0] || null;
    },
    create: async ({ data }: any) => {
      const conv = { ...data, id: crypto.randomUUID(), startedAt: Date.now() };
      this.conversations.push(conv);
      return conv;
    },
    findMany: async ({ where, orderBy, include, take }: any) => {
      let items = this.conversations.filter((c) => c.companyId === where.companyId);
      if (orderBy?.startedAt === "desc") items = [...items].sort((a, b) => b.startedAt - a.startedAt);
      if (typeof take === "number") items = items.slice(0, take);
      if (include?.customer) {
        items = items.map((c) => ({ ...c, customer: this.customers.find((u) => u.id === c.customerId) }));
      }
      if (include?._count?.select?.messages) {
        items = items.map((c) => ({
          ...c,
          _count: { messages: this.messages.filter((m) => m.conversationId === c.id).length },
        }));
      }
      return items;
    },
  };

  message = {
    create: async ({ data }: any) => {
      const msg = { ...data, id: crypto.randomUUID(), sentAt: Date.now() };
      this.messages.push(msg);
      return msg;
    },
    findMany: async ({ where, orderBy }: any) => {
      let items = this.messages.filter((m) => m.conversationId === where.conversation.id);
      if (orderBy?.sentAt === "asc") items = [...items].sort((a, b) => a.sentAt - b.sentAt);
      return items;
    },
  };

  order = {
    findMany: async ({ where, include, orderBy }: any) => {
      let items = this.orders.filter((o) => o.companyId === where.companyId);
      if (orderBy?.createdAt === "desc") items = [...items].sort((a, b) => b.createdAt - a.createdAt);
      if (include?.items?.include?.product) {
        items = items.map((o) => ({
          ...o,
          items: o.items.map((it: any) => ({ ...it, product: this.products.find((p) => p.id === it.productId) })),
        }));
      }
      if (include?.customer) {
        items = items.map((o) => ({ ...o, customer: this.customers.find((c) => c.id === o.customerId) }));
      }
      return items;
    },
    create: async ({ data, include }: any) => {
      const order = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        items: data.items.create,
      };
      this.orders.push(order);
      if (include?.items?.include?.product) {
        order.items = order.items.map((it: any) => ({ ...it, product: this.products.find((p) => p.id === it.productId) }));
      }
      return order;
    },
  };
}

let prisma: PrismaClientInstance | InMemoryPrisma;
try {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is missing. Using in-memory store.");
  }
  prisma = globalForPrisma.prisma ?? new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });
} catch (err) {
  console.warn("Prisma client failed to initialize, falling back to in-memory store (sandbox mode).", err);
  prisma = new InMemoryPrisma();
}

export { prisma };

// Export for use in other modules
export default prisma;

