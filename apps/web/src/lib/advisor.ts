import type { SupportedLocale } from "@divitech/data";

export interface AdvisorSummaryPayload {
  mulank?: string;
  bhagyank?: string;
  chaldean?: string;
  lifePath?: string;
  personalYear?: string;
  compatibilityScore?: number;
}

export interface AdvisorResponse {
  model: string;
  locale: SupportedLocale;
  disclaimer: string;
  reply: string;
}

export function getDefaultProxyUrl(): string {
  return (process.env.NEXT_PUBLIC_GEMINI_PROXY_URL ?? "").trim();
}

/**
 * Consent-gated client for the Cloudflare Worker Gemini proxy.
 * Never embeds API keys in the browser bundle.
 */
export async function requestAdvisorReflection(params: {
  proxyUrl: string;
  consent: boolean;
  locale: SupportedLocale;
  question: string;
  summary: AdvisorSummaryPayload;
}): Promise<AdvisorResponse> {
  const { proxyUrl, consent, locale, question, summary } = params;

  if (!consent) {
    throw new Error("Explicit privacy consent is required before sending any request.");
  }

  const trimmedUrl = proxyUrl.trim();
  if (!trimmedUrl) {
    throw new Error("Configure a proxy endpoint URL before sending a request.");
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmedUrl);
  } catch {
    throw new Error("Proxy endpoint URL must be a valid https:// (or http://localhost) URL.");
  }

  const isLocal =
    parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  if (parsed.protocol !== "https:" && !isLocal) {
    throw new Error("Proxy endpoint URL must use HTTPS.");
  }

  const response = await fetch(parsed.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Divitech-Consent": "granted",
    },
    body: JSON.stringify({
      consent: true,
      locale,
      question: question.trim(),
      summary,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as Partial<AdvisorResponse> & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error ?? `Proxy returned HTTP ${response.status}.`);
  }

  if (!data.reply) {
    throw new Error("Proxy returned an empty response.");
  }

  return {
    model: data.model ?? "gemini",
    locale: data.locale ?? locale,
    disclaimer:
      data.disclaimer ??
      "Cultural and reflective exploration only — not medical, psychological, scientific, or investment advice.",
    reply: data.reply,
  };
}
