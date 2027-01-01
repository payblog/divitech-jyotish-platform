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
      <section className="ios-card rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.025em] text-mist-50">
              {messages.compatibility.title}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-mist-400">
              {messages.compatibility.subtitle}
            </p>
          </div>
          <span className="rounded-full bg-mist-50/10 px-3 py-1 font-mono text-[11px] text-skysoft">
            v{rulePack.version}
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="partner-name"
              className="block pl-1 text-[11px] font-medium text-mist-400"
            >
              {messages.form.partnerName}
            </label>
            <input
              id="partner-name"
              type="text"
              value={partnerName}
              onChange={(e) => onPartnerNameChange(e.target.value)}
              placeholder="e.g. Meera Roy"
              className="ios-input mt-1.5 w-full rounded-2xl px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="partner-dob"
              className="block pl-1 text-[11px] font-medium text-mist-400"
            >
              {messages.form.partnerDob}
            </label>
            <input
              id="partner-dob"
              type="date"
              value={partnerDob}
              onChange={(e) => onPartnerDobChange(e.target.value)}
              className="ios-input mt-1.5 w-full rounded-2xl px-4 py-2.5 font-mono text-sm"
            />
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-2xl border border-skysoft/30 bg-obsidian/70 px-4 py-2.5 text-xs text-mist-200">
            {error}
          </p>
        )}

        {result && (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-4">
              <div className="ios-card-light flex flex-col justify-between rounded-[24px] p-5 text-center">
                <p className="text-xs font-semibold text-ink-700">
                  {messages.compatibility.overallScore}
                </p>
                <p className="mt-2 text-5xl font-bold tracking-[-0.04em] tabular-nums text-obsidian">
                  {result.overallScore}
                </p>
                <span className="mx-auto mt-2 inline-flex rounded-full bg-royal-500 px-3 py-0.5 text-[11px] font-semibold text-mist-50">
                  {result.band}
                </span>
              </div>

              <div className="rounded-[24px] border border-ink-700/45 bg-obsidian/75 p-5 text-center">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.mulankPair}
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-mist-50">
                  {result.mulankScore}
                </p>
                <p className="mt-2 font-mono text-xs text-skysoft">
                  {result.personA.mulank} ↔ {result.personB.mulank}
                </p>
              </div>

              <div className="rounded-[24px] border border-ink-700/45 bg-obsidian/75 p-5 text-center">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.bhagyankPair}
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-mist-50">
                  {result.bhagyankScore}
                </p>
                <p className="mt-2 font-mono text-xs text-skysoft">
                  {result.personA.bhagyank} ↔ {result.personB.bhagyank}
                </p>
              </div>

              <div className="rounded-[24px] border border-ink-700/45 bg-obsidian/75 p-5 text-center">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.crossPair}
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-mist-50">
                  {Math.round((result.crossABScore + result.crossBAScore) / 2)}
                </p>
                <p className="mt-2 font-mono text-xs text-skysoft">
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

      {/* Rounded 9×9 Matrix */}
      <section className="ios-card rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-mist-50">
            {messages.compatibility.matrixTitle}
          </h3>
          <div className="flex items-center gap-3 text-[11px] text-mist-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-royal-500" />
              Mulank
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-skysoft" />
              Bhagyank
            </span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] border-separate border-spacing-1.5 text-center font-mono text-xs">
            <thead>
              <tr>
                <th className="p-1.5 text-[11px] font-normal text-mist-400">
                  A \ B
                </th>
                {DIGITS.map((col) => (
                  <th key={col} className="p-1.5 text-xs font-semibold text-skysoft">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DIGITS.map((row) => (
                <tr key={row}>
                  <th className="p-1.5 text-xs font-semibold text-skysoft">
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

                    const bg = isMulankHit
                      ? "bg-royal-500 text-mist-50 font-bold shadow-md"
                      : score >= 85
                        ? "bg-royal-500/25 text-mist-50"
                        : score >= 75
                          ? "bg-royal-500/12 text-mist-200"
                          : score >= 58
                            ? "bg-ink-900 text-mist-200"
                            : "bg-obsidian/80 text-mist-400/75";

                    return (
                      <td
                        key={`${row}-${col}`}
                        className={`rounded-xl py-2 tabular-nums transition ${bg} ${
                          isBhagyankHit && !isMulankHit
                            ? "font-bold text-skysoft ring-2 ring-inset ring-skysoft"
                            : ""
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
