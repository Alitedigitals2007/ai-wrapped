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
  groq: {
    baseURL: "https://api.groq.com/openai/v1",
    model: "openai/gpt-oss-120b",
    fallbackModels: ["openai/gpt-oss-20b"],
  },
  openai: { model: "gpt-4o-mini", fallbackModels: ["gpt-4.1-mini"] },
  anthropic: {
    model: "claude-haiku-4-5",
    fallbackModels: ["claude-sonnet-4-5"],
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
  google: {
    model: "gemini-3.5-flash-lite",
    fallbackModels: ["gemini-4-hydrogen", "gemini-3.8-flash"],
  },
  xai: { baseURL: "https://api.x.ai/v1", model: "grok-3-mini", fallbackModels: ["grok-3"] },
  together: { baseURL: "https://api.together.xyz/v1", model: "meta-llama/Llama-3.3-70B-Instruct-Turbo" },
  mistral: {
    baseURL: "https://api.mistral.ai/v1",
    model: "mistral-small-latest",
    fallbackModels: ["open-mistral-nemo"],
  },
  cerebras: {
    baseURL: "https://api.cerebras.ai/v1",
    model: "gpt-oss-120b",
    fallbackModels: ["qwen-3.8-27b"],
  },
};

const MODEL_CACHE = new Map<string, string[]>();

const MODEL_EXCLUDE =
  /embed|whisper|tts|audio|image|vision|ocr|rerank|moderation|guard|orpheus|lyria|dall|stable-diffusion|transcribe|live|veo|genie|omni|robotics|decision|computer|deep-research|antigravity/i;
const MODEL_PREFER =
  /gpt-oss|gpt-4|gpt-5|llama-3|llama3|llama-4|qwen|kimi|mistral|deepseek|sonar|mixtral|gemma|grok|claude/i;

function statusOf(error: unknown): number | undefined {
  return (error as { status?: number })?.status;
}

function httpError(message: string, status: number): Error & { status: number } {
  const error = new Error(message) as Error & { status: number };
  error.status = status;
  return error;
}

function googleModelScore(id: string): number {
  if (/flash-lite/i.test(id)) return 0;
  if (/hydrogen/i.test(id)) return 1;
  if (/flash/i.test(id)) return 2;
  return 3;
}

function rankModels(ids: string[]): string[] {
  const usable = ids.filter((id) => !MODEL_EXCLUDE.test(id));
  const preferred = usable.filter((id) => MODEL_PREFER.test(id));
  const rest = usable.filter((id) => !MODEL_PREFER.test(id));
  return [...preferred, ...rest];
}

async function discoverModels(
  provider: EngineProvider,
  apiKey: string,
  client?: OpenAI
): Promise<string[]> {
  const cached = MODEL_CACHE.get(provider);
  if (cached) return cached;

  let ids: string[] = [];

  try {
    if (provider === "google") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
      );
      const data = await res.json();
      ids = (data?.models ?? [])
        .filter((m: { supportedGenerationMethods?: string[] }) =>
          m.supportedGenerationMethods?.includes("generateContent")
        )
        .map((m: { name: string }) => String(m.name).replace(/^models\//, ""))
        .filter((id: string) => /gemini/i.test(id));
      ids.sort((a, b) => googleModelScore(a) - googleModelScore(b));
    } else if (provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/models?limit=20", {
        headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      });
      const data = await res.json();
      ids = (data?.data ?? []).map((m: { id: string }) => m.id);
    } else if (client) {
      const res = await client.models.list();
      ids = res.data.map((m) => m.id);
    }
  } catch (error) {
    console.error(`Model discovery failed for ${provider}:`, error);
    return [];
  }

  const ranked = provider === "google" ? ids : rankModels(ids);
  if (ranked.length > 0) MODEL_CACHE.set(provider, ranked);
  return ranked;
}

function createClient(provider: EngineProvider, apiKey: string) {
  const config = PROVIDER_CONFIGS[provider];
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
    baseURL: config.baseURL,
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

async function googleCompletion(apiKey: string, userPrompt: string): Promise<string | null> {
  const config = PROVIDER_CONFIGS.google;
  const queue = [config.model, ...(config.fallbackModels ?? [])];
  let discovered = false;
  let lastError: unknown;

  for (let i = 0; i < queue.length; i++) {
    const model = queue[i];
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: ANALYSIS_SYSTEM_PROMPT + "\n\n" + userPrompt }] }],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 2500,
              responseMimeType: "application/json",
            },
          }),
          signal: AbortSignal.timeout(60_000),
        }
      );
      const data = await res.json();
      if (!res.ok) throw httpError(data?.error?.message ?? `Google HTTP ${res.status}`, res.status);
      return data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
    } catch (error) {
      lastError = error;
      console.error(
        `LLM model ${model} failed (google, ${statusOf(error) ?? "unknown status"}): ${
          error instanceof Error ? error.message : String(error)
        }`
      );
      if (statusOf(error) === 404 && !discovered) {
        discovered = true;
        const found = await discoverModels("google", apiKey);
        queue.push(...found.filter((m) => !queue.includes(m)).slice(0, 4));
      }
      const status = statusOf(error);
      if (status === 400 || status === 403 || status === 404) continue;
      throw error;
    }
  }

  throw lastError ?? new Error("Google analysis failed");
}

async function anthropicCompletion(apiKey: string, userPrompt: string): Promise<string | null> {
  const config = PROVIDER_CONFIGS.anthropic;
  const queue = [config.model, ...(config.fallbackModels ?? [])];
  let discovered = false;
  let lastError: unknown;

  for (let i = 0; i < queue.length; i++) {
    const model = queue[i];
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model,
          max_tokens: 2500,
          temperature: 0.4,
          system: ANALYSIS_SYSTEM_PROMPT,
          messages: [{ role: "user", content: userPrompt }],
        }),
        signal: AbortSignal.timeout(60_000),
      });
      const data = await res.json();
      if (!res.ok) throw httpError(data?.error?.message ?? `Anthropic HTTP ${res.status}`, res.status);
      return data?.content?.[0]?.text ?? null;
    } catch (error) {
      lastError = error;
      console.error(
        `LLM model ${model} failed (anthropic, ${statusOf(error) ?? "unknown status"}): ${
          error instanceof Error ? error.message : String(error)
        }`
      );
      if (statusOf(error) === 404 && !discovered) {
        discovered = true;
        const found = await discoverModels("anthropic", apiKey);
        queue.push(...found.filter((m) => !queue.includes(m)).slice(0, 4));
      }
      const status = statusOf(error);
      if (status === 400 || status === 403 || status === 404) continue;
      throw error;
    }
  }

  throw lastError ?? new Error("Anthropic analysis failed");
}

async function compatibleCompletion(
  provider: EngineProvider,
  apiKey: string,
  userPrompt: string
): Promise<string | null> {
  const config = PROVIDER_CONFIGS[provider];
  const client = createClient(provider, apiKey);
  const messages = buildMessages(ANALYSIS_SYSTEM_PROMPT, userPrompt, provider);
  const queue = [config.model, ...(config.fallbackModels ?? [])];
  let discovered = false;
  let lastError: unknown;

  for (let i = 0; i < queue.length; i++) {
    const model = queue[i];
    try {
      const completion = await client.chat.completions.create(
        { model, ...buildRequestBody(), messages },
        { signal: AbortSignal.timeout(60_000) }
      );
      return completion.choices?.[0]?.message?.content ?? null;
    } catch (error) {
      lastError = error;
      const status = statusOf(error);
      console.error(
        `LLM model ${model} failed (${provider}, ${status ?? "unknown status"}): ${
          error instanceof Error ? error.message : String(error)
        }`
      );
      const providerBody = (error as { error?: unknown })?.error;
      if (providerBody) console.error("Provider error body:", JSON.stringify(providerBody));
      if (status === 404 && !discovered) {
        discovered = true;
        const found = await discoverModels(provider, apiKey, client);
        queue.push(...found.filter((m) => !queue.includes(m)).slice(0, 3));
      }
      if (status === 400 || status === 403 || status === 404) continue;
      throw error;
    }
  }

  throw lastError ?? new Error(`${provider} analysis failed`);
}

async function tryAnalyze(
  provider: EngineProvider,
  apiKey: string,
  input: { username: string; aiUsed: string; text: string }
): Promise<{ analysis: Analysis; provider: EngineProvider }> {
  const userPrompt = buildAnalysisUserPrompt(input);

  let raw: string | null = null;
  if (provider === "google") {
    raw = await googleCompletion(apiKey, userPrompt);
  } else if (provider === "anthropic") {
    raw = await anthropicCompletion(apiKey, userPrompt);
  } else {
    raw = await compatibleCompletion(provider, apiKey, userPrompt);
  }

  if (!raw) throw new Error(`${provider} returned an empty response`);

  const cleaned = raw
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error(`${provider} returned non-JSON output`);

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
      return await tryAnalyze(provider, apiKey, input);
    } catch (error) {
      const status = statusOf(error);
      const message = error instanceof Error ? error.message : String(error);
      console.error(
        `AI key "${displayName}" (${provider}) failed${status ? ` (${status})` : ""}: ${message}`
      );
      failedKeys.push(status ? `${displayName} (${status})` : displayName);
    }
  }

  throw new AnalysisConfigError(
    `AI analysis failed with all configured keys (${failedKeys.join(", ")}). Check them in the admin dashboard and try again.`
  );
}
