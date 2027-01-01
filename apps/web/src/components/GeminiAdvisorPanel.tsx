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

  const contextPairs = Object.entries(summary).filter(
    ([, value]) => value !== undefined && value !== ""
  );

  return (
    <section className="max-w-2xl">
      <div className="border-b border-ink-700/50 pb-4">
        <h2 className="text-base font-semibold tracking-[-0.015em] text-mist-50">
          {messages.advisor.title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-mist-400">
          {messages.advisor.subtitle}
        </p>
      </div>

      {!proxyUrl.trim() && (
        <p className="mt-4 border-l-2 border-ink-700 pl-3 text-xs leading-relaxed text-mist-400">
          {messages.advisor.notConfigured}
        </p>
      )}

      {/* Quiet monospace summary line */}
      {contextPairs.length > 0 && (
        <dl className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-b border-ink-700/35 pb-4 text-xs">
          {contextPairs.map(([key, value]) => (
            <div key={key} className="flex items-baseline gap-1.5">
              <dt className="text-mist-400/80">{key}</dt>
              <dd className="font-mono font-medium tabular-nums text-mist-50">
                {String(value)}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="advisor-proxy-url"
            className="block text-[11px] font-medium text-mist-400"
          >
            {messages.advisor.proxyLabel}
          </label>
          <input
            id="advisor-proxy-url"
            type="url"
            value={proxyUrl}
            onChange={(e) => setProxyUrl(e.target.value)}
            placeholder={messages.advisor.proxyPlaceholder}
            className="field-input mt-1.5 w-full rounded-md px-3 py-2 font-mono text-xs"
          />
        </div>

        <div>
          <label
            htmlFor="advisor-question"
            className="block text-[11px] font-medium text-mist-400"
          >
            {messages.advisor.questionLabel}
          </label>
          <textarea
            id="advisor-question"
            rows={4}
            maxLength={600}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={messages.advisor.questionPlaceholder}
            className="field-input mt-1.5 w-full rounded-md px-3 py-2 text-sm leading-relaxed"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-mist-400 transition hover:text-mist-200">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-royal-500"
          />
          <span>{messages.advisor.consentLabel}</span>
        </label>

        {error && (
          <p className="border-l-2 border-skysoft/70 pl-3 text-xs text-mist-200">
            {error}
          </p>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={loading || !consent || !question.trim()}
            className="rounded-md bg-royal-500 px-4 py-2 text-sm font-medium text-mist-50 transition hover:bg-royal-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? messages.advisor.sending : messages.advisor.submit}
          </button>
        </div>
      </form>

      {result && (
        <article className="mt-8 border-t border-ink-700/50 pt-6">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-mist-50">
              {messages.advisor.responseTitle}
            </h3>
            <span className="font-mono text-[11px] text-mist-400">
              {result.model}
            </span>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-mist-200">
            {result.reply}
          </p>
          <p className="mt-4 text-[11px] text-mist-400/75">
            {result.disclaimer}
          </p>
        </article>
      )}
    </section>
  );
}
