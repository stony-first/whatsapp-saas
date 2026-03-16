import { authService } from "./auth.service.js";
async function parseJsonBody(req) {
    const chunks = [];
    for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    if (chunks.length === 0)
        return {};
    return JSON.parse(Buffer.concat(chunks).toString("utf-8"));
}
export async function loginController(req, res) {
    try {
        const body = await parseJsonBody(req);
        const email = String(body.email || "").toLowerCase().trim();
        const password = String(body.password || "");
        if (!email || !password) {
            res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
            res.end(JSON.stringify({ error: "missing_credentials" }));
            return;
        }
        const result = await authService.login({ email, password });
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(result));
    }
    catch (error) {
        res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
        const message = error instanceof Error ? error.message : "invalid_credentials";
        res.end(JSON.stringify({ error: message }));
    }
}
//# sourceMappingURL=auth.controller.js.map