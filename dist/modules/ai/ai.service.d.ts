import type { AIPromptContext, AIResponse } from "./ai.types.js";
export declare class AIService {
    generate(context: AIPromptContext): Promise<AIResponse | null>;
}
export declare const aiService: AIService;
//# sourceMappingURL=ai.service.d.ts.map