import type { IncomingMessage } from "node:http";
import type { TenantContext, TenantRequest } from "../types/global.types.js";
export declare function extractTenantContext(req: IncomingMessage): TenantContext | null;
export declare function attachTenant(req: TenantRequest): void;
//# sourceMappingURL=auth.middleware.d.ts.map