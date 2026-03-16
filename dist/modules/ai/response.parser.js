export function parseAIResponse(json, fallbackModel = "gemini-1.5-flash") {
    const candidates = json?.candidates;
    const content = candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof content === "string" && content.trim()) {
        return { text: content.trim(), usedModel: json?.model || fallbackModel };
    }
    return null;
}
//# sourceMappingURL=response.parser.js.map