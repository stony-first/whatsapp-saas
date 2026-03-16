export interface CreateCustomerInput {
    phone: string;
    name?: string;
    email?: string;
}
export declare class CustomersService {
    list(companyId: string): Promise<any[]>;
    create(companyId: string, input: CreateCustomerInput): Promise<any>;
}
export declare const customersService: CustomersService;
//# sourceMappingURL=customers.service.d.ts.map