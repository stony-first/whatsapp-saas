import { env } from "../../config/env.js";
import { buildPrompt } from "./prompt.builder.js";
import { parseAIResponse } from "./response.parser.js";
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";
export class AIService {
    async generate(context) {
        if (!env.geminiApiKey) {
            return null;
        }
        const prompt = buildPrompt(context);
        const res = await fetch(`${GEMINI_URL}?key=${env.geminiApiKey}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                safetySettings: [{ category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" }],
            }),
        });
        if (!res.ok) {
            return null;
        }
        const data = await res.json();
        return parseAIResponse(data);
    }
}
export const aiService = new AIService();
//# sourceMappingURL=ai.service.js.map