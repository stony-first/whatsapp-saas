import type { ServerResponse } from "node:http";
import type { TenantRequest } from "../../shared/types/global.types.js";
import { extractTenantContext } from "../../shared/middleware/auth.middleware.js";

export function requireAuth(req: TenantRequest, res: ServerResponse) {
  const tenant = extractTenantContext(req);
  if (!tenant) {
    res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify({
        error: "unauthorized",
        message: "Bearer token ou en-tête x-company-id requis",
      })
    );
    return null;
  }
  req.tenant = tenant;
  return tenant;
}
