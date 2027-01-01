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
    <section className="ios-card rounded-[26px] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="brand-orb flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-mist-50">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
            </svg>
          </span>
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.025em] text-mist-50">
              {messages.advisor.title}
            </h2>
            <p className="mt-0.5 max-w-xl text-xs text-mist-400">
              {messages.advisor.subtitle}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-mist-50/10 px-3 py-1 text-[11px] font-semibold text-skysoft">
          No Client API Keys
        </span>
      </div>

      {!proxyUrl.trim() && (
        <div className="mt-5 rounded-2xl border border-ink-700/55 bg-obsidian/70 px-4 py-3 text-xs leading-relaxed text-mist-400">
          {messages.advisor.notConfigured}
        </div>
      )}

      {contextPairs.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {contextPairs.map(([key, value]) => (
            <span
              key={key}
              className="rounded-full border border-ink-700/55 bg-obsidian/80 px-3 py-1 font-mono text-[11px] text-mist-400"
            >
              {key}:{" "}
              <span className="font-semibold text-mist-50">{String(value)}</span>
            </span>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="advisor-proxy-url"
            className="block pl-1 text-[11px] font-medium text-mist-400"
          >
            {messages.advisor.proxyLabel}
          </label>
          <input
            id="advisor-proxy-url"
            type="url"
            value={proxyUrl}
            onChange={(e) => setProxyUrl(e.target.value)}
            placeholder={messages.advisor.proxyPlaceholder}
            className="ios-input mt-1.5 w-full rounded-2xl px-4 py-2.5 font-mono text-xs"
          />
        </div>

        <div>
          <label
            htmlFor="advisor-question"
            className="block pl-1 text-[11px] font-medium text-mist-400"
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
            className="ios-input mt-1.5 w-full rounded-[22px] px-4 py-3 text-sm leading-relaxed"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-[20px] border border-ink-700/50 bg-obsidian/70 p-4 text-xs leading-relaxed text-mist-200 transition hover:border-ink-700">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-royal-500"
          />
          <span>{messages.advisor.consentLabel}</span>
        </label>

        {error && (
          <p className="rounded-2xl border border-skysoft/30 bg-obsidian px-4 py-2.5 text-xs text-mist-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !consent || !question.trim()}
          className="rounded-full bg-royal-500 px-6 py-2.5 text-sm font-semibold text-mist-50 transition hover:bg-royal-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? messages.advisor.sending : messages.advisor.submit}
        </button>
      </form>

      {result && (
        <article className="ios-card-light mt-6 rounded-[24px] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-obsidian">
              {messages.advisor.responseTitle}
            </h3>
            <span className="rounded-full bg-obsidian/8 px-2.5 py-0.5 font-mono text-[10px] font-medium text-ink-700">
              {result.model}
            </span>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-obsidian/90">
            {result.reply}
          </p>
          <p className="mt-4 border-t border-mist-200 pt-3 text-[11px] text-ink-700">
            {result.disclaimer}
          </p>
        </article>
      )}
    </section>
  );
}
