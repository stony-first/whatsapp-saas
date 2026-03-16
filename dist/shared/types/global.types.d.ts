import type { IncomingMessage } from "node:http";
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | {
    [key: string]: JsonValue;
};
export interface TenantContext {
    companyId: string;
    userId?: string;
}
export interface TenantRequest extends IncomingMessage {
    tenant?: TenantContext;
}
export interface ApiError {
    status: number;
    message: string;
}
//# sourceMappingURL=global.types.d.ts.map