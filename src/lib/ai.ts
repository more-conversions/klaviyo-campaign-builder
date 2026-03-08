import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import type { AIGenerateRequest, AIGenerateResponse, LLMProvider } from "@/types";

let openaiClient: OpenAI | null = null;
let anthropicClient: Anthropic | null = null;

function getOpenAI() {
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });
  }
  return openaiClient;
}

function getAnthropic() {
  if (!anthropicClient) {
    anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });
  }
  return anthropicClient;
}

// ===== System Prompts =====

const SYSTEM_PROMPT = `Du bist ein erfahrener E-Mail-Marketing-Experte, spezialisiert auf Klaviyo-Kampagnen.
Du schreibst überzeugende, markengerechte Texte für E-Mail-Kampagnen.
Deine Vorschläge sind kreativ, aber professionell und konversionsorientiert.
Antworte immer auf Deutsch, es sei denn, die Brand kommuniziert auf Englisch.
Gib deine Antworten als JSON-Array zurück.`;

function buildPrompt(req: AIGenerateRequest): string {
  const { type, context, count = 3 } = req;
  const similar = context.similarCampaigns
    ?.map(
      (sc) =>
        `- "${sc.campaign.subjectLine}" (Open Rate: ${(sc.campaign.openRate || 0 * 100).toFixed(1)}%)`
    )
    .join("\n");

  const baseContext = `
Brand: ${context.brandName}
Tonalität: ${context.tonality}
Kampagnentyp: ${context.campaignType}
${context.goal ? `Ziel: ${context.goal}` : ""}
${similar ? `\nÄhnliche vergangene Kampagnen:\n${similar}` : ""}
${context.existingCopy ? `\nBestehender Text: ${context.existingCopy}` : ""}
`;

  switch (type) {
    case "subject_line":
      return `${baseContext}\n\nGeneriere ${count} verschiedene Subject Lines für diese E-Mail-Kampagne.
Jede Subject Line sollte maximal 60 Zeichen lang sein und zur Tonalität der Brand passen.
Berücksichtige Best Practices: Neugier wecken, Dringlichkeit, Personalisierung, klare Botschaft.
Antworte als JSON: { "suggestions": ["..."], "reasoning": "..." }`;

    case "preview_text":
      return `${baseContext}\n\nGeneriere ${count} verschiedene Preview-Texte für diese E-Mail-Kampagne.
Der Preview-Text sollte maximal 90 Zeichen lang sein und die Subject Line ergänzen.
Antworte als JSON: { "suggestions": ["..."], "reasoning": "..." }`;

    case "body_copy":
      return `${baseContext}\n\nSchreibe ${count} Varianten für den Haupttext der E-Mail.
Jede Variante sollte 2-4 Sätze lang sein, überzeugend und call-to-action-orientiert.
Antworte als JSON: { "suggestions": ["..."], "reasoning": "..." }`;

    case "cta":
      return `${baseContext}\n\nGeneriere ${count} verschiedene CTA-Texte (Call-to-Action Button-Texte).
Jeder CTA sollte maximal 25 Zeichen lang, aktiv formuliert und dringend sein.
Antworte als JSON: { "suggestions": ["..."], "reasoning": "..." }`;

    case "headline":
      return `${baseContext}\n\nGeneriere ${count} verschiedene Headlines für den Hero-Bereich der E-Mail.
Jede Headline sollte maximal 40 Zeichen lang, aufmerksamkeitsstark und markengerecht sein.
Antworte als JSON: { "suggestions": ["..."], "reasoning": "..." }`;

    case "subheadline":
      return `${baseContext}\n\nGeneriere ${count} verschiedene Subheadlines für den Hero-Bereich der E-Mail.
Die Subheadline ergänzt die Headline und liefert zusätzlichen Kontext oder einen Benefit.
Jede Subheadline sollte maximal 80 Zeichen lang, informativ und unterstützend zur Headline sein.
${context.existingCopy ? `Die aktuelle Headline lautet: "${context.existingCopy}"` : ""}
Antworte als JSON: { "suggestions": ["..."], "reasoning": "..." }`;

    default:
      return `${baseContext}\n\nGeneriere ${count} kreative Vorschläge.
Antworte als JSON: { "suggestions": ["..."], "reasoning": "..." }`;
  }
}

// ===== Generate with OpenAI =====

async function generateWithOpenAI(prompt: string): Promise<AIGenerateResponse> {
  const openai = getOpenAI();
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.8,
  });

  const content = response.choices[0]?.message?.content || "{}";
  return JSON.parse(content) as AIGenerateResponse;
}

// ===== Generate with Anthropic =====

async function generateWithAnthropic(prompt: string): Promise<AIGenerateResponse> {
  const anthropic = getAnthropic();
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: SYSTEM_PROMPT + "\nAntworte immer in validem JSON.",
    messages: [{ role: "user", content: prompt }],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "{}";
  // Extract JSON from potential markdown code blocks
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text];
  return JSON.parse(jsonMatch[1]!.trim()) as AIGenerateResponse;
}

// ===== Public API =====

export async function generateCopy(
  req: AIGenerateRequest,
  provider?: LLMProvider
): Promise<AIGenerateResponse> {
  const llmProvider = provider || (process.env.LLM_PROVIDER as LLMProvider) || "openai";
  const prompt = buildPrompt(req);

  if (llmProvider === "anthropic") {
    return generateWithAnthropic(prompt);
  }
  return generateWithOpenAI(prompt);
}

export async function analyzeCampaignTonality(
  campaigns: Array<{ name: string; subjectLine?: string }>,
  provider?: LLMProvider
): Promise<{ tonality: string; patterns: string[]; recommendations: string[] }> {
  const llmProvider = provider || (process.env.LLM_PROVIDER as LLMProvider) || "openai";

  const campaignList = campaigns
    .map((c) => `- ${c.name}: "${c.subjectLine || "N/A"}"`)
    .join("\n");

  const prompt = `Analysiere die folgenden E-Mail-Kampagnen und identifiziere:
1. Die allgemeine Tonalität (z.B. professionell, locker, humorvoll, luxuriös)
2. Wiederkehrende Muster in den Subject Lines
3. Empfehlungen für zukünftige Kampagnen

Kampagnen:
${campaignList}

Antworte als JSON: { "tonality": "...", "patterns": ["..."], "recommendations": ["..."] }`;

  let result: string;
  if (llmProvider === "anthropic") {
    const anthropic = getAnthropic();
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });
    result = response.content[0].type === "text" ? response.content[0].text : "{}";
  } else {
    const openai = getOpenAI();
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });
    result = response.choices[0]?.message?.content || "{}";
  }

  const jsonMatch = result.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, result];
  return JSON.parse(jsonMatch[1]!.trim());
}
