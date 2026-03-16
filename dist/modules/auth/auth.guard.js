import { extractTenantContext } from "../../shared/middleware/auth.middleware.js";
export function requireAuth(req, res) {
    const tenant = extractTenantContext(req);
    if (!tenant) {
        res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({
            error: "unauthorized",
            message: "Bearer token ou en-tête x-company-id requis",
        }));
        return null;
    }
    req.tenant = tenant;
    return tenant;
}
//# sourceMappingURL=auth.guard.js.map