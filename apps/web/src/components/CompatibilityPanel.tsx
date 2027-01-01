"use client";

import { useMemo } from "react";
import type { Messages } from "@divitech/data";
import type { CompatibilityResult, NumerologyRulePack } from "@divitech/numerology";
import { TraceTable } from "./TraceTable";
import { synthesizeCompatibilityAnalysis } from "@/lib/compatibility-analysis";

interface CompatibilityPanelProps {
  messages: Messages;
  rulePack: NumerologyRulePack;
  primaryName?: string;
  primaryDob?: string;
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
  primaryName = "",
  primaryDob = "",
  partnerName,
  partnerDob,
  onPartnerNameChange,
  onPartnerDobChange,
  result,
  error,
}: CompatibilityPanelProps) {
  const isInputReady = Boolean(primaryDob.trim() && partnerDob.trim());

  const deepAnalysis = useMemo(() => {
    if (!result || !isInputReady) return null;
    return synthesizeCompatibilityAnalysis(
      primaryName || "Partner A",
      primaryDob,
      result.personA.mulank,
      result.personA.bhagyank,
      partnerName || "Partner B",
      partnerDob,
      result.personB.mulank,
      result.personB.bhagyank,
      result.overallScore
    );
  }, [result, isInputReady, primaryName, primaryDob, partnerName, partnerDob]);

  return (
    <div className="space-y-6">
      <section className="ios-card rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.025em] text-mist-50">
              {messages.compatibility.title}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-mist-400">
              Symmetric 0–100 Vedic &amp; Chaldean synergy analysis combining Driver (Mulank), Destiny (Bhagyank), and cross-planetary harmonies.
            </p>
          </div>
          <span className="rounded-full bg-mist-50/10 px-3 py-1 font-mono text-[11px] text-skysoft">
            v{rulePack.version}
          </span>
        </div>

        {/* Partner B Input Bar */}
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
              placeholder="e.g. Partner / Spouse Name"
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

        {/* Prompt when primary or partner DOB is empty */}
        {!isInputReady && (
          <div className="mt-5 rounded-2xl border border-dashed border-ink-700/60 bg-obsidian/40 p-6 text-center">
            <p className="text-xs text-mist-300">
              {!primaryDob.trim()
                ? "Please enter your Date of Birth in the top bar above and Partner Date of Birth here to calculate compatibility."
                : "Please select Partner Date of Birth above to calculate relationship compatibility."}
            </p>
          </div>
        )}

        {error && isInputReady && (
          <p className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </p>
        )}

        {result && isInputReady && (
          <>
            {/* Core Score Grid */}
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

            {/* Deep Comprehensive Analysis Sections */}
            {deepAnalysis && (
              <div className="mt-8 space-y-6 border-t border-ink-800/80 pt-6">
                {/* 1. Takeaway & Dynamic */}
                <div className="rounded-2xl border border-ink-700/60 bg-ink-950/70 p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-royal-500/20 text-xs font-bold text-skysoft">
                      1
                    </span>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-skysoft">
                      Executive Takeaway &amp; Relationship Dynamic
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-mist-100">
                    {deepAnalysis.takeaway}
                  </p>
                  <p className="text-xs leading-relaxed text-mist-300">
                    {deepAnalysis.compatibilityDynamic}
                  </p>
                </div>

                {/* 2. Charts & Surnames Harmony */}
                <div className="rounded-2xl border border-ink-700/60 bg-ink-950/70 p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-royal-500/20 text-xs font-bold text-skysoft">
                      2
                    </span>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-skysoft">
                      Why Your Charts &amp; Surnames Complement Each Other
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-mist-200">
                    {deepAnalysis.whyChartsAndSurnamesComplement}
                  </p>
                </div>

                {/* 3. Combined Lo Shu Grid Overview */}
                <div className="rounded-2xl border border-ink-700/60 bg-ink-950/70 p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-royal-500/20 text-xs font-bold text-skysoft">
                      3
                    </span>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-skysoft">
                      Combined Lo Shu Grid &amp; Plane Harmony
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-ink-800 bg-obsidian/60 p-4">
                      <h4 className="text-xs font-semibold text-mist-100 mb-2">Activated Joint Planes</h4>
                      <ul className="space-y-1.5 text-xs text-mist-300">
                        {deepAnalysis.combinedLoShuOverview.jointStrengths.map((s, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-emerald-400 mt-0.5">✓</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-ink-800 bg-obsidian/60 p-4">
                      <h4 className="text-xs font-semibold text-mist-100 mb-2">Planetary Numbers Present</h4>
                      <div className="flex items-center gap-2 text-xs text-mist-300">
                        <span className="font-semibold text-skysoft">{primaryName || "Partner A"}:</span>
                        <span className="font-mono text-mist-100">[{deepAnalysis.combinedLoShuOverview.personAPresence.join(", ")}]</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-mist-300 mt-1">
                        <span className="font-semibold text-skysoft">{partnerName || "Partner B"}:</span>
                        <span className="font-mono text-mist-100">[{deepAnalysis.combinedLoShuOverview.personBPresence.join(", ")}]</span>
                      </div>
                      <p className="text-[11px] text-mist-400 mt-2">
                        Missing from union: {deepAnalysis.combinedLoShuOverview.missingCombined.length > 0 ? deepAnalysis.combinedLoShuOverview.missingCombined.join(", ") : "None — Full 9-grid coverage achieved."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 4. Best Wedding Years, Months & Dates (Bengali Panjika) */}
                <div className="rounded-2xl border border-royal-500/30 bg-royal-500/[0.04] p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-royal-500 text-xs font-bold text-white">
                      4
                    </span>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-skysoft">
                      Best Wedding Years, Months &amp; Dates (Numerology + Bengali Panjika)
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl border border-ink-800 bg-obsidian/80 p-3.5">
                      <span className="text-[11px] uppercase tracking-wider text-mist-400 font-semibold">Recommended Years</span>
                      <p className="text-lg font-bold text-mist-50 mt-1 font-mono">
                        {deepAnalysis.bestWeddingTiming.years.join(" · ")}
                      </p>
                    </div>

                    <div className="rounded-xl border border-ink-800 bg-obsidian/80 p-3.5">
                      <span className="text-[11px] uppercase tracking-wider text-mist-400 font-semibold">Harmonious Calendar Dates</span>
                      <p className="text-sm font-semibold text-skysoft mt-1 font-mono">
                        {deepAnalysis.bestWeddingTiming.auspiciousDates.map(d => `${d}th`).join(", ")}
                      </p>
                    </div>

                    <div className="rounded-xl border border-ink-800 bg-obsidian/80 p-3.5">
                      <span className="text-[11px] uppercase tracking-wider text-mist-400 font-semibold">Auspicious Panjika Months</span>
                      <p className="text-xs text-mist-200 mt-1">
                        Agrahayan, Magh, Falgun, Boishakh
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-ink-800 bg-obsidian/60 p-4">
                    <h4 className="text-xs font-bold text-mist-100 mb-1">Practical Notes &amp; Panjika Guidelines</h4>
                    <p className="text-xs leading-relaxed text-mist-300">
                      {deepAnalysis.bestWeddingTiming.panjikaNotes}
                    </p>
                  </div>
                </div>

                {/* 5. Positives, Negatives & Remedies */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Positives */}
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.04] p-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
                      Core Strengths &amp; Positives
                    </h4>
                    <ul className="space-y-2 text-xs text-mist-200">
                      {deepAnalysis.positives.map((p, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-400 font-bold">✓</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Negatives */}
                  <div className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.04] p-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-3">
                      Points of Caution &amp; Growth
                    </h4>
                    <ul className="space-y-2 text-xs text-mist-200">
                      {deepAnalysis.negatives.map((n, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-rose-400 font-bold">!</span>
                          <span>{n}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Remedies */}
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.04] p-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-3">
                    Remedies &amp; Harmonization Practices
                  </h4>
                  <ul className="space-y-2 text-xs text-mist-200">
                    {deepAnalysis.remedies.map((r, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">✦</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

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
