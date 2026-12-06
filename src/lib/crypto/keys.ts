import { createCipheriv, createDecipheriv, randomBytes, scrypt } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const SALT_LENGTH = 16;
const KEY_LENGTH = 32;

function masterSecret(): string {
  return (
    process.env.API_KEY_MASTER_KEY ||
    process.env.SESSION_SECRET ||
    "dev-master-key-change-in-production"
  );
}

async function deriveKey(salt: Buffer): Promise<Buffer> {
  return scryptAsync(masterSecret() + ":ai-provider-keys", salt, KEY_LENGTH) as Promise<Buffer>;
}

export async function encryptApiKey(plaintext: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const iv = randomBytes(IV_LENGTH);
  const key = await deriveKey(salt);

  const cipher = createCipheriv(ALGORITHM, key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return Buffer.concat([salt, iv, authTag, ciphertext]).toString("base64");
}

async function decryptWith(secret: string, data: Buffer): Promise<string> {
  const salt = data.subarray(0, SALT_LENGTH);
  const iv = data.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const authTag = data.subarray(SALT_LENGTH + IV_LENGTH, SALT_LENGTH + IV_LENGTH + 16);
  const ciphertext = data.subarray(SALT_LENGTH + IV_LENGTH + 16);

  const key = (await scryptAsync(secret, salt, KEY_LENGTH)) as Buffer;

  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);

  return plaintext.toString("utf8");
}

export async function decryptApiKey(encrypted: string): Promise<string> {
  const data = Buffer.from(encrypted, "base64");
  const secrets = [
    masterSecret() + ":ai-provider-keys",
    process.env.API_KEY_MASTER_KEY ?? "dev-master-key-change-in-production",
  ];

  let lastError: unknown;
  for (const secret of secrets) {
    try {
      return await decryptWith(secret, data);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

const PROVIDER_CONFIG: Record<string, { testUrl: string; testMethod: "GET" | "POST"; testHeaders?: (key: string) => Record<string, string>; testBody?: (key: string) => unknown }> = {
  openai: {
    testUrl: "https://api.openai.com/v1/models",
    testMethod: "GET",
    testHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  anthropic: {
    testUrl: "https://api.anthropic.com/v1/messages",
    testMethod: "POST",
    testHeaders: (key) => ({
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    }),
    testBody: () => ({
      model: "claude-3-haiku-20240307",
      max_tokens: 5,
      messages: [{ role: "user", content: "test" }],
    }),
  },
  groq: {
    testUrl: "https://api.groq.com/openai/v1/models",
    testMethod: "GET",
    testHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  deepseek: {
    testUrl: "https://api.deepseek.com/v1/models",
    testMethod: "GET",
    testHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  perplexity: {
    testUrl: "https://api.perplexity.ai/chat/completions",
    testMethod: "POST",
    testHeaders: (key) => ({
      Authorization: `Bearer ${key}`,
      "content-type": "application/json",
    }),
    testBody: () => ({
      model: "sonar",
      messages: [{ role: "user", content: "test" }],
      max_tokens: 5,
    }),
  },
  google: {
    testUrl: "https://generativelanguage.googleapis.com/v1beta/models?key=",
    testMethod: "GET",
  },
  xai: {
    testUrl: "https://api.x.ai/v1/models",
    testMethod: "GET",
    testHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  together: {
    testUrl: "https://api.together.xyz/v1/models",
    testMethod: "GET",
    testHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  mistral: {
    testUrl: "https://api.mistral.ai/v1/models",
    testMethod: "GET",
    testHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  cerebras: {
    testUrl: "https://api.cerebras.ai/v1/models",
    testMethod: "GET",
    testHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
};

export function getProviderConfig(provider: string) {
  return PROVIDER_CONFIG[provider.toLowerCase()];
}

export async function testApiKey(provider: string, key: string): Promise<{ success: boolean; error?: string }> {
  const config = getProviderConfig(provider);
  if (!config) {
    return { success: false, error: `Unknown provider: ${provider}` };
  }

  try {
    const url = config.testUrl + (provider.toLowerCase() === "google" ? key : "");
    const headers: Record<string, string> = {
      "content-type": "application/json",
      ...(config.testHeaders ? config.testHeaders(key) : {}),
    };

    const response = await fetch(url, {
      method: config.testMethod,
      headers,
      body: config.testBody ? JSON.stringify(config.testBody(key)) : undefined,
      signal: AbortSignal.timeout(10000),
    });

    if (response.ok) {
      return { success: true };
    }

    const errorData = await response.json().catch(() => ({}));
    return {
      success: false,
      error: `API test failed: ${response.status} ${response.statusText} - ${errorData.error?.message ?? JSON.stringify(errorData)}`,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Connection test failed",
    };
  }
}