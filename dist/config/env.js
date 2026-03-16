import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env", quiet: true });
function readEnv(key, fallback = "") {
    return process.env[key]?.trim() || fallback;
}
export const env = {
    nodeEnv: readEnv("NODE_ENV", "development"),
    port: Number(readEnv("PORT", "3000")),
    webhookVerifyToken: readEnv("WA_VERIFY_TOKEN", "dev-verify-token"),
    jwtSecret: readEnv("JWT_SECRET", "dev-secret"),
    waAccessToken: readEnv("WA_ACCESS_TOKEN", ""),
    waAppSecret: readEnv("WA_APP_SECRET", ""),
    waPhoneNumberId: readEnv("WA_PHONE_NUMBER_ID", ""),
    waApiVersion: readEnv("WA_API_VERSION", "v19.0"),
    geminiApiKey: readEnv("GEMINI_API_KEY", ""),
    whatsappProvider: readEnv("WHATSAPP_PROVIDER", "sandbox"), // sandbox | meta | twilio
    twilioAccountSid: readEnv("TWILIO_ACCOUNT_SID", ""),
    twilioAuthToken: readEnv("TWILIO_AUTH_TOKEN", ""),
    twilioWhatsappFrom: readEnv("TWILIO_WHATSAPP_FROM", ""),
    twilioWebhookToken: readEnv("TWILIO_WEBHOOK_TOKEN", ""),
};
//# sourceMappingURL=env.js.map