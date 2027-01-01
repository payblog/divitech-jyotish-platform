"use client";

import type { Messages } from "@divitech/data";
import type {
  ChaldeanResult,
  IndianNumerologyResult,
  NumerologyRulePack,
  PythagoreanResult,
} from "@divitech/numerology";
import { TraceTable } from "./TraceTable";

interface CalculatorPanelProps {
  messages: Messages;
  rulePack: NumerologyRulePack;
  indian: IndianNumerologyResult | null;
  chaldean: ChaldeanResult | null;
  pythagorean: PythagoreanResult | null;
  preserveMaster: boolean;
  onToggleMaster: (next: boolean) => void;
  error: string | null;
}

export function CalculatorPanel({
  messages,
  rulePack,
  indian,
  chaldean,
  pythagorean,
  preserveMaster,
  onToggleMaster,
  error,
}: CalculatorPanelProps) {
  if (error) {
    return (
      <div className="rounded-xl border border-amber-500/40 bg-ink-900 p-4 text-sm text-mist-200">
        {error}
      </div>
    );
  }

  // Group Chaldean letters by digits 1..8 (and explicitly show 9 unassigned)
  const chaldeanRows = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => ({
    digit,
    letters: Object.entries(rulePack.chaldean)
      .filter(([, val]) => val === digit)
      .map(([letter]) => letter)
      .sort(),
  }));

  return (
    <div className="space-y-6">
      {/* Indian (Vedic) Card */}
      {indian && (
        <section className="card-surface rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-mist-50">
                {messages.results.indianTitle}
              </h2>
              <p className="mt-0.5 text-xs text-mist-400">
                DOB: <span className="font-mono text-mist-200">{indian.dob.iso}</span>
              </p>
            </div>
            <span className="rounded-full border border-skysoft/25 bg-royal-500/15 px-2.5 py-1 font-mono text-[11px] text-skysoft">
              Mulank {indian.mulank.formatted} • Bhagyank {indian.bhagyank.formatted}
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-ink-700/70 bg-obsidian/70 p-4">
              <p className="text-xs font-medium text-mist-400">
                {messages.results.mulank}
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums text-mist-50">
                  {indian.mulank.formatted}
                </span>
              </div>
              <p className="mt-2 text-xs text-skysoft">
                {indian.mulankPlanet.sanskrit} ({indian.mulankPlanet.english})
              </p>
              <p className="mt-1 text-[11px] text-mist-400">
                {indian.mulankPlanet.motif}
              </p>
            </div>

            <div className="rounded-xl border border-ink-700/70 bg-obsidian/70 p-4">
              <p className="text-xs font-medium text-mist-400">
                {messages.results.bhagyank}
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums text-mist-50">
                  {indian.bhagyank.formatted}
                </span>
              </div>
              <p className="mt-2 text-xs text-skysoft">
                {indian.bhagyankPlanet.sanskrit} ({indian.bhagyankPlanet.english})
              </p>
              <p className="mt-1 text-[11px] text-mist-400">
                {indian.bhagyankPlanet.motif}
              </p>
            </div>

            <div className="rounded-xl border border-ink-700/70 bg-obsidian/70 p-4">
              <p className="text-xs font-medium text-mist-400">
                {messages.results.namank}
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums text-mist-50">
                  {indian.namank ? indian.namank.formatted : "—"}
                </span>
              </div>
              <p className="mt-2 text-xs text-mist-400">
                {indian.namank
                  ? `${messages.results.compound} ${indian.namank.compound} → ${messages.results.root} ${indian.namank.root}`
                  : messages.form.fullNamePlaceholder}
              </p>
            </div>
          </div>

          {indian.theme && (
            <p className="mt-4 rounded-lg border border-ink-700/50 bg-ink-950/60 px-3.5 py-2.5 text-xs leading-relaxed text-mist-200">
              {indian.theme}
            </p>
          )}

          <TraceTable
            steps={indian.trace}
            title={messages.results.traceTitle}
            showLabel={messages.results.showTrace}
            hideLabel={messages.results.hideTrace}
            defaultOpen
          />
        </section>
      )}

      {/* Chaldean + Pythagorean Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Chaldean */}
        <section className="card-surface flex flex-col rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-mist-50">
                {messages.results.chaldeanTitle}
              </h2>
              <p className="mt-1 text-xs text-mist-400">
                {messages.results.chaldeanNote}
              </p>
            </div>
            <span className="rounded-full border border-skysoft/30 bg-ink-950 px-2.5 py-1 text-[11px] font-medium text-skysoft">
              {messages.results.unassignedNotice}
            </span>
          </div>

          {chaldean ? (
            <>
              <div className="mt-4 flex items-center gap-4 rounded-xl border border-ink-700/70 bg-obsidian/70 p-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-mist-400">
                    {chaldean.normalizedName}
                  </p>
                  <p className="mt-1 text-3xl font-bold tabular-nums text-mist-50">
                    {chaldean.formatted}
                  </p>
                </div>
                <div className="ml-auto text-right text-xs text-mist-400">
                  <p>
                    {messages.results.compound}:{" "}
                    <span className="font-mono font-semibold text-mist-200">
                      {chaldean.compound}
                    </span>
                  </p>
                  <p className="mt-0.5">
                    {messages.results.root}:{" "}
                    <span className="font-mono font-semibold text-skysoft">
                      {chaldean.value}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {chaldean.letterBreakdown.map((item, idx) => (
                  <span
                    key={`${item.letter}-${idx}`}
                    className="inline-flex items-center gap-1 rounded-md border border-ink-700/70 bg-ink-950 px-2 py-1 font-mono text-xs"
                  >
                    <span className="text-mist-200">{item.letter}</span>
                    <span className="text-skysoft">{item.value}</span>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-4 rounded-xl border border-ink-700/50 bg-obsidian/50 p-4 text-xs text-mist-400">
              {messages.form.fullNamePlaceholder}
            </p>
          )}

          {/* Reference 1-8 + Unassigned 9 Grid */}
          <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-9">
            {chaldeanRows.map((row) => (
              <div
                key={row.digit}
                className={`rounded-lg border px-1.5 py-2 text-center ${
                  row.digit === 9
                    ? "border-dashed border-skysoft/40 bg-royal-500/10"
                    : "border-ink-700/60 bg-obsidian/60"
                }`}
              >
                <div className="font-mono text-xs font-semibold text-skysoft">
                  {row.digit}
                </div>
                <div className="mt-1 text-[10px] tracking-tight text-mist-200">
                  {row.digit === 9 ? "—" : row.letters.join(" ")}
                </div>
              </div>
            ))}
          </div>

          {chaldean && (
            <TraceTable
              steps={chaldean.trace}
              title={messages.results.traceTitle}
              showLabel={messages.results.showTrace}
              hideLabel={messages.results.hideTrace}
            />
          )}
        </section>

        {/* Pythagorean */}
        <section className="card-surface flex flex-col rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 className="text-lg font-semibold text-mist-50">
              {messages.results.pythagoreanTitle}
            </h2>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-ink-700/70 bg-obsidian/80 px-2.5 py-1.5 text-xs text-mist-200">
              <input
                type="checkbox"
                checked={preserveMaster}
                onChange={(e) => onToggleMaster(e.target.checked)}
                className="h-3.5 w-3.5 accent-royal-500"
              />
              <span>Master 11/22/33</span>
            </label>
          </div>

          {pythagorean && (
            <>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  { label: messages.results.lifePath, item: pythagorean.lifePath },
                  { label: messages.results.expression, item: pythagorean.expression },
                  { label: messages.results.soulUrge, item: pythagorean.soulUrge },
                  { label: messages.results.personality, item: pythagorean.personality },
                ].map(({ label, item }) => (
                  <div
                    key={label}
                    className={`rounded-xl border p-3.5 ${
                      item?.isMaster
                        ? "border-skysoft/50 bg-royal-500/12"
                        : "border-ink-700/70 bg-obsidian/70"
                    }`}
                  >
                    <p className="text-[11px] font-medium text-mist-400">{label}</p>
                    <p className="mt-1.5 text-2xl font-bold tabular-nums text-mist-50">
                      {item ? item.value : "—"}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-mist-400">
                      {item
                        ? item.isMaster
                          ? `Master • root ${item.root}`
                          : `${messages.results.compound} ${item.compound}`
                        : "—"}
                    </p>
                  </div>
                ))}
              </div>

              <TraceTable
                steps={pythagorean.trace}
                title={messages.results.traceTitle}
                showLabel={messages.results.showTrace}
                hideLabel={messages.results.hideTrace}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
