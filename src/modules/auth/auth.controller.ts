import type { IncomingMessage, ServerResponse } from "node:http";
import { authService } from "./auth.service.js";

async function parseJsonBody(req: IncomingMessage): Promise<any> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf-8"));
}

export async function loginController(req: IncomingMessage, res: ServerResponse) {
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
  } catch (error) {
    res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
    const message = error instanceof Error ? error.message : "invalid_credentials";
    res.end(JSON.stringify({ error: message }));
  }
}

export async function registerController(req: IncomingMessage, res: ServerResponse) {
  try {
    const body = await parseJsonBody(req);
    const email = String(body.email || "").toLowerCase().trim();
    const password = String(body.password || "");
    const companyName = String(body.companyName || "").trim();
    const whatsappNumber = String(body.whatsappNumber || "").trim();

    if (!email || !password || !companyName || !whatsappNumber) {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "missing_fields" }));
      return;
    }

    const result = await authService.register({
      email,
      password,
      companyName,
      whatsappNumber,
      name: typeof body.name === "string" ? body.name : undefined,
      phoneNumberId: typeof body.phoneNumberId === "string" ? body.phoneNumberId : undefined,
      waAccessToken: typeof body.waAccessToken === "string" ? body.waAccessToken : undefined,
      businessType: typeof body.businessType === "string" ? body.businessType : undefined,
    });

    res.writeHead(201, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(result));
  } catch (error) {
    res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    const message = error instanceof Error ? error.message : "register_failed";
    res.end(JSON.stringify({ error: message }));
  }
}
