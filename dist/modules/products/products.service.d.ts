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
export declare class ProductsService {
    list(companyId: string): Promise<any[]>;
    create(companyId: string, input: CreateProductInput): Promise<any>;
    update(companyId: string, productId: string, input: UpdateProductInput): Promise<any>;
    remove(companyId: string, productId: string): Promise<boolean>;
}
export declare const productsService: ProductsService;
//# sourceMappingURL=products.service.d.ts.map