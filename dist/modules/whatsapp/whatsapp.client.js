import { env } from "../../config/env.js";
const baseUrl = `https://graph.facebook.com/${env.waApiVersion}`;
async function sendViaMeta(to, body) {
    if (!env.waAccessToken || !env.waPhoneNumberId) {
        return { sent: false, reason: "missing_whatsapp_meta_credentials" };
    }
    const url = `${baseUrl}/${env.waPhoneNumberId}/messages`;
    const payload = {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body },
    };
    const response = await fetch(url, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${env.waAccessToken}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        const errorText = await response.text();
        return { sent: false, provider: "meta", reason: `wa_api_error_${response.status}`, details: errorText };
    }
    const json = await response.json();
    return { sent: true, provider: "meta", messageId: json.messages?.[0]?.id };
}
async function sendViaTwilio(to, body) {
    if (!env.twilioAccountSid || !env.twilioAuthToken || !env.twilioWhatsappFrom) {
        return { sent: false, reason: "missing_twilio_credentials" };
    }
    let client;
    try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const twilio = require("twilio");
        client = twilio.default ? twilio.default(env.twilioAccountSid, env.twilioAuthToken) : twilio(env.twilioAccountSid, env.twilioAuthToken);
    }
    catch {
        return { sent: false, reason: "twilio_sdk_not_installed" };
    }
    try {
        const msg = await client.messages.create({
            from: env.twilioWhatsappFrom,
            to: to.startsWith("whatsapp:") ? to : `whatsapp:${to}`,
            body,
        });
        return { sent: true, provider: "twilio", messageId: msg.sid };
    }
    catch (error) {
        const reason = error instanceof Error ? error.message : "twilio_send_error";
        return { sent: false, provider: "twilio", reason };
    }
}
export async function sendWhatsAppText(to, body) {
    const provider = env.whatsappProvider.toLowerCase();
    if (provider === "sandbox") {
        return { sent: true, provider: "sandbox", messageId: "local-simulated" };
    }
    if (provider === "twilio") {
        return sendViaTwilio(to, body);
    }
    return sendViaMeta(to, body);
}
//# sourceMappingURL=whatsapp.client.js.map