export interface CreateCompanyInput {
    name: string;
    whatsappNumber?: string;
    phoneNumberId?: string;
    waAccessToken?: string;
    businessType?: string;
}
export declare class CompaniesService {
    list(): Promise<any[]>;
    create(input: CreateCompanyInput): Promise<any>;
}
export declare const companiesService: CompaniesService;
//# sourceMappingURL=companies.service.d.ts.map