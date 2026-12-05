import OpenAI from "openai";
import { ANALYSIS_SYSTEM_PROMPT, buildAnalysisUserPrompt } from "./prompt";
import type { Analysis } from "./types";
import { mergeAnalysis } from "./types";
import { prisma } from "@/lib/prisma";
import { decryptApiKey } from "@/lib/crypto/keys";
import type { ChatCompletionMessageParam } from "openai/resources";

export type EngineProvider = "groq" | "openai" | "anthropic" | "deepseek" | "perplexity" | "google" | "xai" | "together" | "mistral";

interface ProviderConfig {
  baseURL?: string;
  model: string;
  headers?: (key: string) => Record<string, string>;
}

const PROVIDER_CONFIGS: Record<EngineProvider, ProviderConfig> = {
  groq: { baseURL: "https://api.groq.com/openai/v1", model: "llama-3.3-70b-versatile" },
  openai: { model: "gpt-4o-mini" },
  anthropic: {
    model: "claude-3-haiku-20240307",
    headers: (key) => ({
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    }),
  },
  deepseek: { baseURL: "https://api.deepseek.com/v1", model: "deepseek-chat" },
  perplexity: {
    model: "sonar",
    headers: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  google: { model: "gemini-1.5-flash" },
  xai: { baseURL: "https://api.x.ai/v1", model: "grok-beta" },
  together: { baseURL: "https://api.together.xyz/v1", model: "meta-llama/Llama-3.3-70B-Instruct-Turbo" },
  mistral: { baseURL: "https://api.mistral.ai/v1", model: "mistral-large-latest" },
};

async function getApiKey(provider: EngineProvider): Promise<string | null> {
  const keyRecord = await prisma.aiProviderKey.findUnique({
    where: { provider },
  });
  if (!keyRecord || !keyRecord.isActive) return null;
  return decryptApiKey(keyRecord.encryptedKey);
}

function createClient(provider: EngineProvider, apiKey: string) {
  const config = PROVIDER_CONFIGS[provider];
  const baseURL = config.baseURL;
  const defaultHeaders: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "content-type": "application/json",
  };

  if (provider === "anthropic") {
    defaultHeaders["x-api-key"] = apiKey;
    defaultHeaders["anthropic-version"] = "2023-06-01";
    delete defaultHeaders.Authorization;
  } else if (provider === "google") {
    delete defaultHeaders.Authorization;
  }

  return new OpenAI({
    apiKey: provider === "google" ? "dummy" : apiKey,
    baseURL,
    defaultHeaders,
  });
}

function buildMessages(systemPrompt: string, userPrompt: string, provider: EngineProvider): ChatCompletionMessageParam[] {
  if (provider === "anthropic") {
    return [
      { role: "user", content: systemPrompt },
      { role: "user", content: userPrompt },
    ];
  }
  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];
}

function buildRequestBody(temperature = 0.4) {
  return {
    temperature,
    max_tokens: 2500,
    response_format: { type: "json_object" as const },
  };
}

async function tryAnalyze(provider: EngineProvider, apiKey: string, input: { username: string; aiUsed: string; text: string }): Promise<{ analysis: Analysis; provider: EngineProvider } | null> {
  const config = PROVIDER_CONFIGS[provider];

  try {
    const client = createClient(provider, apiKey);
    const model = config.model;
    const messages = buildMessages(ANALYSIS_SYSTEM_PROMPT, buildAnalysisUserPrompt(input), provider);
    const body = buildRequestBody();

    // For Google, append API key to URL
    const url = provider === "google"
      ? `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent?key=${apiKey}`
      : undefined;

    const completion = await (provider === "google"
      ? fetch(url!, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: ANALYSIS_SYSTEM_PROMPT + "\n\n" + buildAnalysisUserPrompt(input) }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 2500, responseMimeType: "application/json" },
          }),
          signal: AbortSignal.timeout(60_000),
        }).then(r => r.json())
      : client.chat.completions.create({
          model: config.model,
          ...body,
          messages,
        }, { signal: AbortSignal.timeout(60_000) })
    );

    let raw: string | null = null;
    if (provider === "google") {
      raw = completion.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
    } else {
      raw = completion.choices?.[0]?.message?.content ?? null;
    }

    if (!raw) return null;

    const cleaned = raw
      .replace(/^```(?:json)?/i, "")
      .replace(/```$/i, "")
      .trim();

    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1) return null;

    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    const withProfile = {
      ...parsed,
      profile: {
        username: input.username,
        aiUsed: input.aiUsed,
        generatedDate: new Date().toISOString(),
      },
    };
    return { analysis: mergeAnalysis(withProfile as Partial<Analysis>), provider };
  } catch (error) {
    const status = (error as { status?: number })?.status;
    const message = error instanceof Error ? error.message : String(error);
    console.error(`LLM analysis failed (${provider}, ${status ?? "unknown status"}): ${message}`);
    return null;
  }
}

export async function analyzeWithLLM(input: {
  username: string;
  aiUsed: string;
  text: string;
}): Promise<{ analysis: Analysis; provider: EngineProvider } | null> {
  const availableProviders: EngineProvider[] = ["groq", "openai", "anthropic", "deepseek", "perplexity", "google", "xai", "together", "mistral"];

  for (const provider of availableProviders) {
    const apiKey = await getApiKey(provider);
    if (!apiKey) continue;

    const result = await tryAnalyze(provider, apiKey, input);
    if (result) return result;
  }

  return null;
}