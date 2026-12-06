import OpenAI from "openai";
import { ANALYSIS_SYSTEM_PROMPT, buildAnalysisUserPrompt } from "./prompt";
import type { Analysis } from "./types";
import { AnalysisConfigError, mergeAnalysis } from "./types";
import { prisma } from "@/lib/prisma";
import { decryptApiKey } from "@/lib/crypto/keys";
import type { ChatCompletionMessageParam } from "openai/resources";
import type { ChatCompletion } from "openai/resources/chat/completions";

export type EngineProvider = "groq" | "openai" | "anthropic" | "deepseek" | "perplexity" | "google" | "xai" | "together" | "mistral" | "cerebras";

interface ProviderConfig {
  baseURL?: string;
  model: string;
  fallbackModels?: string[];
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
  mistral: {
    baseURL: "https://api.mistral.ai/v1",
    model: "mistral-small-latest",
    fallbackModels: ["open-mistral-nemo", "mistral-large-latest"],
  },
  cerebras: {
    baseURL: "https://api.cerebras.ai/v1",
    model: "llama-3.3-70b",
    fallbackModels: ["llama3.1-8b"],
  },
};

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
    const userPrompt = buildAnalysisUserPrompt(input);
    let raw: string | null = null;

    if (provider === "google") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: ANALYSIS_SYSTEM_PROMPT + "\n\n" + userPrompt }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 2500, responseMimeType: "application/json" },
          }),
          signal: AbortSignal.timeout(60_000),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message ?? `Google HTTP ${res.status}`);
      raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
    } else if (provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: config.model,
          max_tokens: 2500,
          temperature: 0.4,
          system: ANALYSIS_SYSTEM_PROMPT,
          messages: [{ role: "user", content: userPrompt }],
        }),
        signal: AbortSignal.timeout(60_000),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message ?? `Anthropic HTTP ${res.status}`);
      raw = data?.content?.[0]?.text ?? null;
    } else {
      const client = createClient(provider, apiKey);
      const messages = buildMessages(ANALYSIS_SYSTEM_PROMPT, userPrompt, provider);
      const models = [config.model, ...(config.fallbackModels ?? [])];

      let completion: ChatCompletion | null = null;
      let lastError: unknown = null;

      for (const model of models) {
        try {
          completion = await client.chat.completions.create(
            { model, ...buildRequestBody(), messages },
            { signal: AbortSignal.timeout(60_000) }
          );
          break;
        } catch (error) {
          const status = (error as { status?: number })?.status;
          lastError = error;
          console.error(
            `LLM model ${model} failed (${provider}, ${status ?? "unknown status"}): ${
              error instanceof Error ? error.message : String(error)
            }`
          );
          const providerBody = (error as { error?: unknown })?.error;
          if (providerBody) console.error("Provider error body:", JSON.stringify(providerBody));
          if (status === 400 || status === 403 || status === 404) continue;
          throw error;
        }
      }

      if (!completion) throw lastError ?? new Error("No completion returned");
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

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function analyzeWithLLM(input: {
  username: string;
  aiUsed: string;
  text: string;
}): Promise<{ analysis: Analysis; provider: EngineProvider } | null> {
  const availableProviders: EngineProvider[] = ["groq", "openai", "anthropic", "deepseek", "perplexity", "google", "xai", "together", "mistral", "cerebras"];

  const allKeys = await prisma.aiProviderKey.findMany();
  const knownKeys = allKeys.filter((k) => (availableProviders as string[]).includes(k.provider));
  if (knownKeys.length === 0) return null;

  const activeKeys = knownKeys.filter((k) => k.isActive);
  if (activeKeys.length === 0) {
    throw new AnalysisConfigError(
      "AI provider keys exist but are inactive. Activate one in the admin dashboard (AI Keys tab)."
    );
  }

  const failedKeys: string[] = [];

  for (const keyRecord of shuffle(activeKeys)) {
    const provider = keyRecord.provider as EngineProvider;
    const displayName = keyRecord.label?.trim() || provider;
    try {
      const apiKey = await decryptApiKey(keyRecord.encryptedKey);
      const result = await tryAnalyze(provider, apiKey, input);
      if (result) return result;
      failedKeys.push(displayName);
    } catch (error) {
      console.error(`AI key "${displayName}" (${provider}) error:`, error);
      failedKeys.push(displayName);
    }
  }

  throw new AnalysisConfigError(
    `AI analysis failed with all configured keys (${failedKeys.join(", ")}). Check them in the admin dashboard and try again.`
  );
}