"use client";

import { useState } from "react";
import type { Messages, SupportedLocale } from "@divitech/data";
import {
  getDefaultProxyUrl,
  requestAdvisorReflection,
  type AdvisorResponse,
  type AdvisorSummaryPayload,
} from "@/lib/advisor";

interface GeminiAdvisorPanelProps {
  messages: Messages;
  locale: SupportedLocale;
  summary: AdvisorSummaryPayload;
}

export function GeminiAdvisorPanel({
  messages,
  locale,
  summary,
}: GeminiAdvisorPanelProps) {
  const [proxyUrl, setProxyUrl] = useState<string>(() => getDefaultProxyUrl());
  const [question, setQuestion] = useState<string>("");
  const [consent, setConsent] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AdvisorResponse | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!proxyUrl.trim()) {
      setError(messages.advisor.noProxyError);
      return;
    }
    if (!consent) {
      setError(messages.advisor.noConsentError);
      return;
    }
    if (!question.trim()) {
      return;
    }

    setLoading(true);
    try {
      const response = await requestAdvisorReflection({
        proxyUrl,
        consent,
        locale,
        question,
        summary,
      });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach proxy.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card-surface rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-mist-50">
            {messages.advisor.title}
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-mist-400">
            {messages.advisor.subtitle}
          </p>
        </div>
        <span className="rounded-full border border-skysoft/30 bg-ink-950 px-2.5 py-1 text-[11px] font-medium text-skysoft">
          No Client API Keys
        </span>
      </div>

      {!proxyUrl.trim() && (
        <div className="mt-4 rounded-lg border border-ink-700/70 bg-obsidian/70 px-3.5 py-2.5 text-xs text-mist-400">
          {messages.advisor.notConfigured}
        </div>
      )}

      {/* Preview of outgoing summary payload */}
      <div className="mt-4 flex flex-wrap gap-2">
        {Object.entries(summary).map(([key, value]) =>
          value !== undefined && value !== "" ? (
            <span
              key={key}
              className="rounded-md border border-ink-700/70 bg-obsidian px-2 py-1 font-mono text-[11px] text-mist-200"
            >
              {key}: <span className="text-skysoft">{String(value)}</span>
            </span>
          ) : null
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="advisor-proxy-url"
            className="block text-xs font-medium text-mist-200"
          >
            {messages.advisor.proxyLabel}
          </label>
          <input
            id="advisor-proxy-url"
            type="url"
            value={proxyUrl}
            onChange={(e) => setProxyUrl(e.target.value)}
            placeholder={messages.advisor.proxyPlaceholder}
            className="input-surface mt-1.5 w-full rounded-lg px-3 py-2 font-mono text-xs"
          />
        </div>

        <div>
          <label
            htmlFor="advisor-question"
            className="block text-xs font-medium text-mist-200"
          >
            {messages.advisor.questionLabel}
          </label>
          <textarea
            id="advisor-question"
            rows={3}
            maxLength={600}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={messages.advisor.questionPlaceholder}
            className="input-surface mt-1.5 w-full rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink-700/70 bg-obsidian/70 p-3.5 text-xs leading-relaxed text-mist-200">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-royal-500"
          />
          <span>{messages.advisor.consentLabel}</span>
        </label>

        {error && (
          <p className="rounded-lg border border-amber-500/40 bg-obsidian px-3 py-2 text-xs text-mist-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !consent || !question.trim()}
          className="inline-flex items-center justify-center rounded-lg bg-royal-500 px-4 py-2 text-sm font-medium text-mist-50 transition hover:bg-royal-600 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {loading ? messages.advisor.sending : messages.advisor.submit}
        </button>
      </form>

      {result && (
        <div className="mt-6 rounded-xl border border-skysoft/35 bg-obsidian/80 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-mist-50">
              {messages.advisor.responseTitle}
            </h3>
            <span className="font-mono text-[10px] text-skysoft">
              {result.model}
            </span>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-mist-200">
            {result.reply}
          </p>
          <p className="mt-3 border-t border-ink-700/50 pt-2 text-[11px] text-mist-400">
            {result.disclaimer}
          </p>
        </div>
      )}
    </section>
  );
}
