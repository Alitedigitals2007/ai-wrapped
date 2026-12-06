import { analyzeWithLLM } from "./llm";
import { AnalysisConfigError } from "./types";
import type { Analysis } from "./types";

export type AnalysisEngine = "groq" | "openai" | "anthropic" | "deepseek" | "perplexity" | "google" | "xai" | "together" | "mistral" | "cerebras";

export async function analyzeResponse(input: {
  username: string;
  aiUsed: string;
  text: string;
}): Promise<{ analysis: Analysis; engine: AnalysisEngine }> {
  const llmResult = await analyzeWithLLM(input);
  if (!llmResult) {
    throw new AnalysisConfigError("No AI provider API keys configured. Add one in the admin dashboard (AI Keys tab).");
  }
  return {
    analysis: {
      ...llmResult.analysis,
      profile: { ...llmResult.analysis.profile, engine: llmResult.provider },
    },
    engine: llmResult.provider,
  };
}