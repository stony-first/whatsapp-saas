import { createServer } from "node:http";
import { URL } from "node:url";
import { env } from "./config/env.js";
import { ordersService } from "./modules/orders/orders.service.js";
import { productsService } from "./modules/products/products.service.js";
import { whatsAppService } from "./modules/whatsapp/whatsapp.service.js";
import { extractInboundMessages, verifyWebhookSignature, extractTwilioInbound, verifyTwilioSignature, } from "./modules/whatsapp/whatsapp.webhook.js";
import { customersService } from "./modules/customers/customers.service.js";
import { conversationsService } from "./modules/conversations/conversations.service.js";
import { companiesService } from "./modules/companies/companies.service.js";
import { readFile } from "node:fs/promises";
import { attachTenant, extractTenantContext } from "./shared/middleware/auth.middleware.js";
import { loginController } from "./modules/auth/auth.controller.js";
function sendJson(res, status, body) {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(body));
}
async function parseJsonBody(req) {
    const chunks = [];
    for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    if (chunks.length === 0) {
        return {};
    }
    const raw = Buffer.concat(chunks).toString("utf-8");
    return JSON.parse(raw);
}
async function parseJsonBodyWithRaw(req) {
    const chunks = [];
    for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const raw = Buffer.concat(chunks).toString("utf-8");
    return { raw, json: raw ? JSON.parse(raw) : {} };
}
async function parseFormBodyWithRaw(req) {
    const chunks = [];
    for await (const chunk of req) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const raw = Buffer.concat(chunks).toString("utf-8");
    const params = new URLSearchParams(raw);
    const form = {};
    for (const [key, value] of params.entries()) {
        form[key] = value;
    }
    return { raw, form };
}
function requireTenant(req, res) {
    const tenant = req.tenant ?? extractTenantContext(req);
    if (!tenant) {
        sendJson(res, 401, {
            error: "missing_tenant",
            message: "Auth requise: Bearer token ou x-company-id",
        });
        return null;
    }
    return tenant.companyId;
}
function parseIdFromPath(pathname, basePath) {
    if (!pathname.startsWith(basePath)) {
        return null;
    }
    const id = pathname.slice(basePath.length).trim();
    return id || null;
}
function renderSandboxHtml() {
    return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sandbox WhatsApp</title>
  <style>
    body { margin:0; font-family: "Segoe UI", sans-serif; background:#f0f2f5; display:flex; height:100vh; }
    .phone { width:400px; margin:auto; background:#e5ddd5; border-radius:24px; box-shadow:0 12px 40px rgba(0,0,0,.25); overflow:hidden; border:8px solid #111; }
    .top { background:#075E54; color:#fff; padding:14px; font-weight:600; }
    .chat { padding:16px; height:520px; overflow-y:auto; background:url('https://i.imgur.com/4sVQ0u5.png'); }
    .bubble { max-width:70%; padding:10px 12px; border-radius:12px; margin:6px 0; line-height:1.4; box-shadow:0 1px 2px rgba(0,0,0,.15); }
    .me { margin-left:auto; background:#DCF8C6; }
    .bot { margin-right:auto; background:#fff; }
    .input { display:flex; gap:8px; padding:12px; background:#f7f7f7; border-top:1px solid #ddd; }
    input, button { font-size:15px; }
    input { flex:1; padding:10px; border:1px solid #ccc; border-radius:8px; }
    button { background:#25D366; color:#fff; border:none; padding:10px 14px; border-radius:8px; cursor:pointer; font-weight:600; }
    button:disabled { background:#9adab5; cursor:not-allowed; }
    small { color:#555; }
  </style>
</head>
<body>
  <div class="phone">
    <div class="top">Sandbox WhatsApp</div>
    <div class="chat" id="chat"></div>
    <div class="input">
      <input id="text" type="text" placeholder="Écrire un message..." />
      <button id="send">Envoyer</button>
    </div>
    <div style="padding:8px 12px;"><small>Les messages restent en mémoire de session seulement.</small></div>
  </div>
  <script>
    const chat = document.getElementById('chat');
    const input = document.getElementById('text');
    const btn = document.getElementById('send');
    const fromNumber = 'sandbox-user';

    function addBubble(text, me=false) {
      const div = document.createElement('div');
      div.className = 'bubble ' + (me ? 'me' : 'bot');
      div.textContent = text;
      chat.appendChild(div);
      chat.scrollTop = chat.scrollHeight;
    }

    async function send() {
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      addBubble(text, true);
      btn.disabled = true;
      try {
        const res = await fetch('/sandbox/send', {
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ from: fromNumber, text })
        });
        const data = await res.json();
        if (data?.reply) {
          addBubble(data.reply, false);
        } else {
          addBubble('Erreur: ' + (data.error || 'réponse vide'), false);
        }
      } catch (e) {
        addBubble('Erreur réseau', false);
      } finally {
        btn.disabled = false;
        input.focus();
      }
    }
    btn.onclick = send;
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
    input.focus();
  </script>
</body>
</html>`;
}
const server = createServer(async (req, res) => {
    try {
        const tenantReq = req;
        attachTenant(tenantReq);
        const method = req.method || "GET";
        const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
        const pathname = url.pathname;
        if (method === "GET" && pathname === "/health") {
            sendJson(res, 200, { ok: true, service: "whatsapp-ai-saas" });
            return;
        }
        if (method === "GET" && pathname === "/sandbox/chat") {
            res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
            res.end(renderSandboxHtml());
            return;
        }
        if (method === "POST" && pathname === "/sandbox/send") {
            const body = await parseJsonBody(req);
            const text = String(body.text || "").trim();
            const from = String(body.from || "sandbox-user").trim();
            const phoneNumberId = env.waPhoneNumberId || "sandbox";
            if (!text) {
                sendJson(res, 400, { error: "missing_text" });
                return;
            }
            const result = await whatsAppService.processInboundMessage({ phoneNumberId, from, text });
            sendJson(res, 200, { reply: result.reply, data: result });
            return;
        }
        if (method === "GET" && pathname === "/admin") {
            try {
                const html = await readFile("public/admin.html", "utf-8");
                res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
                res.end(html);
            }
            catch (err) {
                sendJson(res, 500, { error: "admin_ui_not_found", details: String(err) });
            }
            return;
        }
        if (method === "GET" && pathname === "/api/companies") {
            const list = await companiesService.list();
            sendJson(res, 200, { data: list });
            return;
        }
        if (method === "POST" && pathname === "/api/companies") {
            const body = await parseJsonBody(req);
            try {
                const created = await companiesService.create({
                    name: String(body.name || ""),
                    whatsappNumber: typeof body.whatsappNumber === "string" ? body.whatsappNumber : undefined,
                    phoneNumberId: typeof body.phoneNumberId === "string" ? body.phoneNumberId : undefined,
                    waAccessToken: typeof body.waAccessToken === "string" ? body.waAccessToken : undefined,
                    businessType: typeof body.businessType === "string" ? body.businessType : undefined,
                });
                sendJson(res, 201, { data: created });
            }
            catch (error) {
                const message = error instanceof Error ? error.message : "create_company_failed";
                sendJson(res, 400, { error: message });
            }
            return;
        }
        if (method === "POST" && pathname === "/api/auth/login") {
            await loginController(req, res);
            return;
        }
        if (method === "GET" && pathname === "/api/products") {
            const companyId = requireTenant(req, res);
            if (!companyId) {
                return;
            }
            const products = await productsService.list(companyId);
            sendJson(res, 200, { data: products });
            return;
        }
        if (method === "GET" && pathname === "/api/customers") {
            const companyId = requireTenant(req, res);
            if (!companyId)
                return;
            const customers = await customersService.list(companyId);
            sendJson(res, 200, { data: customers });
            return;
        }
        if (method === "POST" && pathname === "/api/customers") {
            const companyId = requireTenant(req, res);
            if (!companyId)
                return;
            const body = await parseJsonBody(req);
            const created = await customersService.create(companyId, {
                phone: String(body.phone || "").trim(),
                name: typeof body.name === "string" ? body.name : undefined,
                email: typeof body.email === "string" ? body.email : undefined,
            });
            sendJson(res, 201, { data: created });
            return;
        }
        if (method === "POST" && pathname === "/api/products") {
            const companyId = requireTenant(req, res);
            if (!companyId) {
                return;
            }
            const body = await parseJsonBody(req);
            const created = await productsService.create(companyId, {
                name: String(body.name || "").trim(),
                description: typeof body.description === "string" ? body.description : undefined,
                category: typeof body.category === "string" ? body.category : undefined,
                imageUrl: typeof body.imageUrl === "string" ? body.imageUrl : undefined,
                price: Number(body.price),
            });
            sendJson(res, 201, { data: created });
            return;
        }
        if (method === "PATCH" && pathname.startsWith("/api/products/")) {
            const companyId = requireTenant(req, res);
            if (!companyId) {
                return;
            }
            const productId = parseIdFromPath(pathname, "/api/products/");
            if (!productId) {
                sendJson(res, 400, { error: "invalid_product_id" });
                return;
            }
            const body = await parseJsonBody(req);
            const updated = await productsService.update(companyId, productId, {
                name: typeof body.name === "string" ? body.name : undefined,
                description: typeof body.description === "string" ? body.description : undefined,
                category: typeof body.category === "string" ? body.category : undefined,
                imageUrl: typeof body.imageUrl === "string" ? body.imageUrl : undefined,
                isAvailable: typeof body.isAvailable === "boolean" ? body.isAvailable : undefined,
                price: typeof body.price === "number" ? body.price : undefined,
            });
            if (!updated) {
                sendJson(res, 404, { error: "product_not_found" });
                return;
            }
            sendJson(res, 200, { data: updated });
            return;
        }
        if (method === "DELETE" && pathname.startsWith("/api/products/")) {
            const companyId = requireTenant(req, res);
            if (!companyId) {
                return;
            }
            const productId = parseIdFromPath(pathname, "/api/products/");
            if (!productId) {
                sendJson(res, 400, { error: "invalid_product_id" });
                return;
            }
            const deleted = await productsService.remove(companyId, productId);
            if (!deleted) {
                sendJson(res, 404, { error: "product_not_found" });
                return;
            }
            sendJson(res, 200, { deleted: true });
            return;
        }
        if (method === "GET" && pathname === "/api/orders") {
            const companyId = requireTenant(req, res);
            if (!companyId) {
                return;
            }
            const orders = await ordersService.list(companyId);
            sendJson(res, 200, { data: orders });
            return;
        }
        if (method === "GET" && pathname === "/api/conversations") {
            const companyId = requireTenant(req, res);
            if (!companyId)
                return;
            const conversations = await conversationsService.list(companyId);
            sendJson(res, 200, { data: conversations });
            return;
        }
        if (method === "GET" && pathname.startsWith("/api/conversations/") && pathname.endsWith("/messages")) {
            const companyId = requireTenant(req, res);
            if (!companyId)
                return;
            const rawId = parseIdFromPath(pathname, "/api/conversations/");
            if (!rawId) {
                sendJson(res, 400, { error: "invalid_conversation_id" });
                return;
            }
            const conversationId = rawId.replace("/messages", "");
            const messages = await conversationsService.getMessages(companyId, conversationId);
            sendJson(res, 200, { data: messages });
            return;
        }
        if (method === "POST" && pathname === "/api/orders") {
            const companyId = requireTenant(req, res);
            if (!companyId) {
                return;
            }
            const body = await parseJsonBody(req);
            const items = Array.isArray(body.items) ? body.items : [];
            const createdOrder = await ordersService.create(companyId, {
                customerId: String(body.customerId || "").trim(),
                conversationId: typeof body.conversationId === "string" ? body.conversationId.trim() : undefined,
                notes: typeof body.notes === "string" ? body.notes : undefined,
                items: items.map((item) => ({
                    productId: String(item.productId || "").trim(),
                    quantity: Number(item.quantity),
                })),
            });
            sendJson(res, 201, { data: createdOrder });
            return;
        }
        if (method === "GET" && pathname === "/webhooks/whatsapp") {
            const verifyToken = url.searchParams.get("hub.verify_token");
            const challenge = url.searchParams.get("hub.challenge");
            if (verifyToken !== env.webhookVerifyToken) {
                sendJson(res, 403, { error: "invalid_verify_token" });
                return;
            }
            res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
            res.end(challenge || "ok");
            return;
        }
        if (method === "POST" && pathname === "/webhooks/whatsapp") {
            const { raw, json } = await parseJsonBodyWithRaw(req);
            const signature = req.headers["x-hub-signature-256"];
            if (!verifyWebhookSignature(raw, signature)) {
                sendJson(res, 401, { error: "invalid_signature" });
                return;
            }
            const messages = extractInboundMessages(json);
            const results = [];
            for (const message of messages) {
                const result = await whatsAppService.processInboundMessage(message);
                results.push(result);
            }
            sendJson(res, 200, { processed: results.length, results });
            return;
        }
        if (method === "POST" && pathname === "/webhooks/twilio-whatsapp") {
            const { raw, form } = await parseFormBodyWithRaw(req);
            const signature = req.headers["x-twilio-signature"];
            const fullUrl = `https://${req.headers.host}${pathname}`;
            if (!verifyTwilioSignature(raw, fullUrl, signature)) {
                sendJson(res, 401, { error: "invalid_twilio_signature" });
                return;
            }
            const messages = extractTwilioInbound(form);
            const results = [];
            for (const message of messages) {
                const result = await whatsAppService.processInboundMessage(message);
                results.push(result);
            }
            sendJson(res, 200, { processed: results.length, results });
            return;
        }
        sendJson(res, 404, { error: "not_found" });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "internal_server_error";
        sendJson(res, 400, { error: message });
    }
});
server.listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port}`);
});
//# sourceMappingURL=app.js.map