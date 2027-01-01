"use client";

import type { Messages } from "@divitech/data";
import type { CompatibilityResult, NumerologyRulePack } from "@divitech/numerology";
import { TraceTable } from "./TraceTable";

interface CompatibilityPanelProps {
  messages: Messages;
  rulePack: NumerologyRulePack;
  partnerName: string;
  partnerDob: string;
  onPartnerNameChange: (val: string) => void;
  onPartnerDobChange: (val: string) => void;
  result: CompatibilityResult | null;
  error: string | null;
}

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function CompatibilityPanel({
  messages,
  rulePack,
  partnerName,
  partnerDob,
  onPartnerNameChange,
  onPartnerDobChange,
  result,
  error,
}: CompatibilityPanelProps) {
  return (
    <div className="space-y-10">
      <section>
        <div className="border-b border-ink-700/50 pb-3">
          <h2 className="text-base font-semibold tracking-[-0.015em] text-mist-50">
            {messages.compatibility.title}
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-mist-400">
            {messages.compatibility.subtitle}
          </p>
        </div>

        {/* Minimal inline Partner B controls */}
        <div className="grid gap-4 border-b border-ink-700/40 py-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="partner-name"
              className="block text-[11px] font-medium text-mist-400"
            >
              {messages.form.partnerName}
            </label>
            <input
              id="partner-name"
              type="text"
              value={partnerName}
              onChange={(e) => onPartnerNameChange(e.target.value)}
              placeholder="e.g. Meera Roy"
              className="field-input mt-1.5 w-full rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="partner-dob"
              className="block text-[11px] font-medium text-mist-400"
            >
              {messages.form.partnerDob}
            </label>
            <input
              id="partner-dob"
              type="date"
              value={partnerDob}
              onChange={(e) => onPartnerDobChange(e.target.value)}
              className="field-input mt-1.5 w-full rounded-md px-3 py-2 font-mono text-sm"
            />
          </div>
        </div>

        {error && (
          <p className="mt-4 border-l-2 border-skysoft/70 bg-ink-950/60 px-3 py-2 text-xs text-mist-200">
            {error}
          </p>
        )}

        {result && (
          <>
            <div className="grid divide-y divide-ink-700/45 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="py-6 sm:pr-6">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.overallScore}
                </p>
                <p className="mt-2 text-5xl font-semibold tracking-[-0.04em] tabular-nums text-mist-50">
                  {result.overallScore}
                  <span className="ml-0.5 text-lg font-normal text-mist-400/70">
                    /100
                  </span>
                </p>
                <p className="mt-2 text-xs font-medium text-skysoft">
                  {result.band}
                </p>
              </div>

              <div className="py-6 sm:px-6">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.mulankPair}
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] tabular-nums text-mist-50">
                  {result.mulankScore}
                </p>
                <p className="mt-2 font-mono text-[11px] text-mist-400">
                  {result.personA.mulank} ↔ {result.personB.mulank}
                </p>
              </div>

              <div className="py-6 sm:px-6">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.bhagyankPair}
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] tabular-nums text-mist-50">
                  {result.bhagyankScore}
                </p>
                <p className="mt-2 font-mono text-[11px] text-mist-400">
                  {result.personA.bhagyank} ↔ {result.personB.bhagyank}
                </p>
              </div>

              <div className="py-6 sm:pl-6">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.crossPair}
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] tabular-nums text-mist-50">
                  {Math.round((result.crossABScore + result.crossBAScore) / 2)}
                </p>
                <p className="mt-2 font-mono text-[11px] text-mist-400">
                  {result.crossABScore} / {result.crossBAScore}
                </p>
              </div>
            </div>

            <TraceTable
              steps={result.trace}
              title={messages.results.traceTitle}
              showLabel={messages.results.showTrace}
              hideLabel={messages.results.hideTrace}
            />
          </>
        )}
      </section>

      {/* Clean hairline 9×9 Reference Matrix */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-700/50 pb-3">
          <h3 className="text-sm font-semibold text-mist-50">
            {messages.compatibility.matrixTitle}
          </h3>
          <div className="flex items-center gap-4 text-[11px] text-mist-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-royal-500" />
              Mulank pair
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full border border-skysoft" />
              Bhagyank pair
            </span>
            <span className="font-mono text-mist-400/70">
              v{rulePack.version}
            </span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-center font-mono text-xs">
            <thead>
              <tr className="border-b border-ink-700/50">
                <th className="py-2 pr-2 text-left text-[11px] font-normal text-mist-400/70">
                  A \ B
                </th>
                {DIGITS.map((col) => (
                  <th
                    key={col}
                    className="py-2 text-[11px] font-medium text-mist-400"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-700/30">
              {DIGITS.map((row) => (
                <tr key={row}>
                  <th className="border-r border-ink-700/40 py-2 pr-3 text-left text-[11px] font-medium text-mist-400">
                    {row}
                  </th>
                  {DIGITS.map((col) => {
                    const score =
                      rulePack.compatibilityMatrix[String(row)]?.[String(col)] ??
                      0;
                    const isMulankHit =
                      result?.personA.mulank === row &&
                      result?.personB.mulank === col;
                    const isBhagyankHit =
                      result?.personA.bhagyank === row &&
                      result?.personB.bhagyank === col;

                    // Restrained tonal scale
                    const bgStyle =
                      score >= 85
                        ? "rgba(47, 85, 232, 0.22)"
                        : score >= 75
                          ? "rgba(47, 85, 232, 0.11)"
                          : score >= 58
                            ? "rgba(18, 20, 24, 0.55)"
                            : "transparent";

                    return (
                      <td
                        key={`${row}-${col}`}
                        style={{ backgroundColor: bgStyle }}
                        className={`relative px-2 py-2.5 tabular-nums transition-colors hover:bg-ink-900 ${
                          isMulankHit
                            ? "font-semibold text-mist-50 ring-1 ring-inset ring-royal-500"
                            : isBhagyankHit
                              ? "font-semibold text-skysoft ring-1 ring-inset ring-skysoft/80"
                              : score >= 75
                                ? "text-mist-50"
                                : score >= 58
                                  ? "text-mist-200"
                                  : "text-mist-400/75"
                        }`}
                        title={`(${row}, ${col}) = ${score}/100`}
                      >
                        {score}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
