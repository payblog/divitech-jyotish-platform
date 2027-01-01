/**
 * Minimal Cloudflare Worker template for free-tier Gemini API routing.
 * Divitech Technologies Private Limited (divitech.in | support@cashngifts.in)
 *
 * Security & privacy design:
 * - API key lives exclusively in Worker secrets (`wrangler secret put GEMINI_API_KEY`).
 * - Rejects requests without explicit `consent: true`.
 * - Enforces CORS origin allowlist via `env.ALLOWED_ORIGINS`.
 * - Enforces non-medical, non-psychological, non-scientific, non-investment system framing.
 * - Never persists user profiles or prompts.
 */

export interface Env {
  GEMINI_API_KEY: string;
  /** Comma-separated origins, e.g. "https://jyotish.divitech.in,http://localhost:3000" */
  ALLOWED_ORIGINS?: string;
  /** Optional Gemini model override */
  GEMINI_MODEL?: string;
}

interface AdvisorRequestBody {
  consent?: boolean;
  locale?: "en" | "bn" | "hi";
  question?: string;
  summary?: {
    mulank?: string;
    bhagyank?: string;
    chaldean?: string;
    lifePath?: string;
    personalYear?: string;
    compatibilityScore?: number;
  };
}

const MAX_BODY_BYTES = 8 * 1024;
const MAX_QUESTION_CHARS = 600;

const SYSTEM_INSTRUCTION = [
  "You are a cultural and reflective numerology commentary assistant for Divitech Jyotish (Divitech Technologies Private Limited).",
  "Frame all Vedic, Indian, Chaldean, and Pythagorean numerology insights strictly as traditional symbolic, cultural, and educational reflection.",
  "NEVER provide medical, psychological, psychiatric, legal, scientific, or financial/investment advice, diagnoses, or predictions of guaranteed outcomes.",
  "If a user asks for medical, mental health, legal, scientific, or investment guidance, politely decline and recommend a qualified professional.",
  "Keep responses concise (under 220 words), grounded, and transparent about the symbolic nature of number patterns.",
].join(" ");

function resolveCorsHeaders(request: Request, env: Env): HeadersInit {
  const origin = request.headers.get("Origin") ?? "";
  const allowedList = (env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const allowOrigin =
    allowedList.length === 0
      ? ""
      : allowedList.includes(origin)
        ? origin
        : allowedList[0] ?? "";

  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Divitech-Consent",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (allowOrigin) {
    headers["Access-Control-Allow-Origin"] = allowOrigin;
  }
  return headers;
}

function jsonResponse(
  payload: Record<string, unknown>,
  status: number,
  corsHeaders: HeadersInit
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...corsHeaders,
    },
  });
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLen);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const corsHeaders = resolveCorsHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed. Use POST." }, 405, corsHeaders);
    }

    if (!env.GEMINI_API_KEY) {
      return jsonResponse(
        { error: "Worker misconfigured: GEMINI_API_KEY secret is not set." },
        500,
        corsHeaders
      );
    }

    const contentLength = Number(request.headers.get("Content-Length") ?? "0");
    if (contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ error: "Payload too large." }, 413, corsHeaders);
    }

    let body: AdvisorRequestBody;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY_BYTES) {
        return jsonResponse({ error: "Payload too large." }, 413, corsHeaders);
      }
      body = JSON.parse(raw) as AdvisorRequestBody;
    } catch {
      return jsonResponse({ error: "Invalid JSON payload." }, 400, corsHeaders);
    }

    // Strict consent gate
    if (body.consent !== true || request.headers.get("X-Divitech-Consent") !== "granted") {
      return jsonResponse(
        { error: "Explicit user consent is required before forwarding to Gemini." },
        403,
        corsHeaders
      );
    }

    const question = sanitizeText(body.question, MAX_QUESTION_CHARS);
    if (!question) {
      return jsonResponse({ error: "Please provide a non-empty reflective question." }, 400, corsHeaders);
    }

    const locale = body.locale === "bn" || body.locale === "hi" ? body.locale : "en";
    const languageLabel =
      locale === "bn" ? "Bengali" : locale === "hi" ? "Hindi" : "English";

    const summary = body.summary ?? {};
    const contextLines = [
      summary.mulank ? `Mulank: ${sanitizeText(summary.mulank, 24)}` : "",
      summary.bhagyank ? `Bhagyank: ${sanitizeText(summary.bhagyank, 24)}` : "",
      summary.chaldean ? `Chaldean Name: ${sanitizeText(summary.chaldean, 24)}` : "",
      summary.lifePath ? `Pythagorean Life Path: ${sanitizeText(summary.lifePath, 24)}` : "",
      summary.personalYear ? `Personal Year: ${sanitizeText(summary.personalYear, 24)}` : "",
      typeof summary.compatibilityScore === "number"
        ? `Compatibility Score: ${Math.max(0, Math.min(100, Math.round(summary.compatibilityScore)))}/100`
        : "",
    ].filter(Boolean);

    const prompt = [
      `Respond in ${languageLabel}.`,
      contextLines.length > 0 ? `Numerology summary: ${contextLines.join(" | ")}` : "",
      `User reflection prompt: ${question}`,
      "Include one brief line reminding the user that this is cultural/reflective only.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const model = env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

    try {
      const upstream = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 450,
          },
        }),
      });

      if (!upstream.ok) {
        return jsonResponse(
          { error: `Upstream AI provider returned HTTP ${upstream.status}.` },
          502,
          corsHeaders
        );
      }

      const data = (await upstream.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };

      const text =
        data.candidates?.[0]?.content?.parts
          ?.map((part) => part.text ?? "")
          .join("")
          .trim() ?? "";

      if (!text) {
        return jsonResponse(
          { error: "No commentary was returned by the model." },
          502,
          corsHeaders
        );
      }

      return jsonResponse(
        {
          model,
          locale,
          disclaimer:
            "Cultural and reflective exploration only — not medical, psychological, scientific, or investment advice.",
          reply: text,
        },
        200,
        corsHeaders
      );
    } catch {
      return jsonResponse({ error: "Failed to reach Gemini API upstream." }, 502, corsHeaders);
    }
  },
};
