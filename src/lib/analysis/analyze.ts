import { analyzeWithLLM } from "./llm";
import type { Analysis } from "./types";

export type AnalysisEngine = "groq" | "openai" | "anthropic" | "deepseek" | "perplexity" | "google" | "xai" | "together" | "mistral";

export async function analyzeResponse(input: {
  username: string;
  aiUsed: string;
  text: string;
}): Promise<{ analysis: Analysis; engine: AnalysisEngine }> {
  const llmResult = await analyzeWithLLM(input);
  if (!llmResult) {
    throw new Error("No AI provider API keys configured. Please configure at least one AI provider API key in the admin dashboard.");
  }
  return {
    analysis: {
      ...llmResult.analysis,
      profile: { ...llmResult.analysis.profile, engine: llmResult.provider },
    },
    engine: llmResult.provider,
  };
}