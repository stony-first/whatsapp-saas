export interface CreateOrderItemInput {
    productId: string;
    quantity: number;
}
export interface CreateOrderInput {
    customerId: string;
    conversationId?: string;
    notes?: string;
    items: CreateOrderItemInput[];
}
export declare class OrdersService {
    list(companyId: string): Promise<any[]>;
    create(companyId: string, input: CreateOrderInput): Promise<any>;
}
export declare const ordersService: OrdersService;
//# sourceMappingURL=orders.service.d.ts.map