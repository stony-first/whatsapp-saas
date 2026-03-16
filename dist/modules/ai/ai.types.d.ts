export interface AIPromptContext {
    companyName: string;
    customerMessage: string;
    products: {
        name: string;
        price: string;
    }[];
}
export interface AIResponse {
    text: string;
    usedModel: string;
}
//# sourceMappingURL=ai.types.d.ts.map