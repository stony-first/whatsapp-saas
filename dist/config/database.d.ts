declare const PrismaClient: typeof import("@prisma/client").PrismaClient;
type PrismaClientInstance = InstanceType<typeof PrismaClient>;
declare class InMemoryPrisma {
    private companies;
    private products;
    private customers;
    private conversations;
    private messages;
    private orders;
    constructor();
    company: {
        findUnique: ({ where, select }: any) => Promise<any>;
        findMany: () => Promise<any[]>;
        create: ({ data }: any) => Promise<any>;
    };
    product: {
        findMany: ({ where, orderBy, take, select }: any) => Promise<any[]>;
        findFirst: ({ where }: any) => Promise<any>;
        create: ({ data }: any) => Promise<any>;
        update: ({ where, data }: any) => Promise<any>;
        delete: ({ where }: any) => Promise<any>;
    };
    customer: {
        upsert: ({ where, update, create }: any) => Promise<any>;
        findMany: ({ where, orderBy }: any) => Promise<any[]>;
    };
    conversation: {
        findFirst: ({ where, orderBy }: any) => Promise<any>;
        create: ({ data }: any) => Promise<any>;
        findMany: ({ where, orderBy, include, take }: any) => Promise<any[]>;
    };
    message: {
        create: ({ data }: any) => Promise<any>;
        findMany: ({ where, orderBy }: any) => Promise<any[]>;
    };
    order: {
        findMany: ({ where, include, orderBy }: any) => Promise<any[]>;
        create: ({ data, include }: any) => Promise<any>;
    };
}
declare let prisma: PrismaClientInstance | InMemoryPrisma;
export { prisma };
export default prisma;
//# sourceMappingURL=database.d.ts.map