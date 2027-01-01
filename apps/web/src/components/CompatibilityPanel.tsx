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
    <div className="space-y-6">
      <section className="card-surface rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-mist-50">
          {messages.compatibility.title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-mist-400">
          {messages.compatibility.subtitle}
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="partner-name"
              className="block text-xs font-medium text-mist-200"
            >
              {messages.form.partnerName}
            </label>
            <input
              id="partner-name"
              type="text"
              value={partnerName}
              onChange={(e) => onPartnerNameChange(e.target.value)}
              placeholder="e.g. Meera Roy"
              className="input-surface mt-1.5 w-full rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="partner-dob"
              className="block text-xs font-medium text-mist-200"
            >
              {messages.form.partnerDob}
            </label>
            <input
              id="partner-dob"
              type="date"
              value={partnerDob}
              onChange={(e) => onPartnerDobChange(e.target.value)}
              className="input-surface mt-1.5 w-full rounded-lg px-3 py-2 text-sm font-mono"
            />
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-amber-500/40 bg-obsidian/70 px-3 py-2 text-xs text-mist-200">
            {error}
          </p>
        )}

        {result && (
          <>
            <div className="mt-5 grid gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-royal-500/50 bg-royal-500/15 p-4 sm:col-span-1">
                <p className="text-xs font-medium text-skysoft">
                  {messages.compatibility.overallScore}
                </p>
                <p className="mt-2 text-4xl font-bold tabular-nums text-mist-50">
                  {result.overallScore}
                  <span className="text-base font-normal text-mist-400">/100</span>
                </p>
                <p className="mt-1 text-xs font-medium text-mist-200">{result.band}</p>
              </div>

              <div className="rounded-xl border border-ink-700/70 bg-obsidian/70 p-4">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.mulankPair}
                </p>
                <p className="mt-2 text-2xl font-bold tabular-nums text-mist-50">
                  {result.mulankScore}
                </p>
                <p className="mt-1 font-mono text-[11px] text-skysoft">
                  {result.personA.mulank} ↔ {result.personB.mulank}
                </p>
              </div>

              <div className="rounded-xl border border-ink-700/70 bg-obsidian/70 p-4">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.bhagyankPair}
                </p>
                <p className="mt-2 text-2xl font-bold tabular-nums text-mist-50">
                  {result.bhagyankScore}
                </p>
                <p className="mt-1 font-mono text-[11px] text-skysoft">
                  {result.personA.bhagyank} ↔ {result.personB.bhagyank}
                </p>
              </div>

              <div className="rounded-xl border border-ink-700/70 bg-obsidian/70 p-4">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.crossPair}
                </p>
                <p className="mt-2 text-2xl font-bold tabular-nums text-mist-50">
                  {Math.round((result.crossABScore + result.crossBAScore) / 2)}
                </p>
                <p className="mt-1 font-mono text-[11px] text-skysoft">
                  {result.crossABScore} / {result.crossBAScore}
                </p>
              </div>
            </div>

            <TraceTable
              steps={result.trace}
              title={messages.results.traceTitle}
              showLabel={messages.results.showTrace}
              hideLabel={messages.results.hideTrace}
              defaultOpen
            />
          </>
        )}
      </section>

      {/* Interactive 9×9 Matrix */}
      <section className="card-surface rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-mist-50">
            {messages.compatibility.matrixTitle}
          </h3>
          <span className="font-mono text-[11px] text-mist-400">
            v{rulePack.version} • symmetric 0–100
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] border-separate border-spacing-1 text-center font-mono text-xs">
            <thead>
              <tr>
                <th className="p-1.5 text-mist-400">A \ B</th>
                {DIGITS.map((col) => (
                  <th key={col} className="p-1.5 text-skysoft">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DIGITS.map((row) => (
                <tr key={row}>
                  <th className="p-1.5 text-skysoft">{row}</th>
                  {DIGITS.map((col) => {
                    const score = rulePack.compatibilityMatrix[String(row)]?.[String(col)] ?? 0;
                    const isMulankHit =
                      result?.personA.mulank === row && result?.personB.mulank === col;
                    const isBhagyankHit =
                      result?.personA.bhagyank === row && result?.personB.bhagyank === col;
                    const isHighlight = isMulankHit || isBhagyankHit;
                    const tone =
                      score >= 82
                        ? "bg-royal-500/25 text-mist-50"
                        : score >= 62
                          ? "bg-ink-900 text-mist-200"
                          : "bg-obsidian text-mist-400";

                    return (
                      <td
                        key={`${row}-${col}`}
                        className={`rounded-md border px-2 py-1.5 tabular-nums transition ${tone} ${
                          isHighlight
                            ? "border-skysoft ring-1 ring-skysoft"
                            : "border-ink-700/40"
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
