import type { AIPromptContext } from "./ai.types.js";

export function buildPrompt(context: AIPromptContext): string {
  const catalog =
    context.products.length > 0
      ? context.products.map((p) => `${p.name} (${p.price})`).join(", ")
      : "Aucun produit renseigné.";

  return [
    `Tu es un assistant commercial pour l'entreprise ${context.companyName}.`,
    `Message client: "${context.customerMessage}"`,
    `Produits disponibles: ${catalog}`,
    "Réponds en français, ton poli, concis (max 3 phrases).",
  ].join("\n");
}
