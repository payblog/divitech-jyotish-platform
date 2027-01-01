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
      <div className="border-l-2 border-skysoft/70 bg-ink-950/60 px-4 py-3 text-sm text-mist-200">
        {error}
      </div>
    );
  }

  // Group Chaldean letters by digits 1..8; 9 remains strictly unassigned
  const chaldeanRows = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => ({
    digit,
    letters: Object.entries(rulePack.chaldean)
      .filter(([, val]) => val === digit)
      .map(([letter]) => letter)
      .sort(),
  }));

  return (
    <div className="space-y-10">
      {/* Indian (Vedic) primary reading */}
      {indian && (
        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-700/50 pb-3">
            <h2 className="text-base font-semibold tracking-[-0.015em] text-mist-50">
              {messages.results.indianTitle}
            </h2>
            <span className="font-mono text-xs tabular-nums text-mist-400">
              {indian.dob.iso}
            </span>
          </div>

          <div className="grid divide-y divide-ink-700/45 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="py-6 sm:pr-6">
              <p className="text-xs text-mist-400">{messages.results.mulank}</p>
              <p className="mt-2 text-5xl font-semibold tracking-[-0.04em] tabular-nums text-mist-50">
                {indian.mulank.formatted}
              </p>
              <p className="mt-3 text-xs text-mist-200">
                {indian.mulankPlanet.sanskrit}
                <span className="text-mist-400">
                  {" "}
                  · {indian.mulankPlanet.english}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-mist-400/80">
                {indian.mulankPlanet.motif}
              </p>
            </div>

            <div className="py-6 sm:px-6">
              <p className="text-xs text-mist-400">
                {messages.results.bhagyank}
              </p>
              <p className="mt-2 text-5xl font-semibold tracking-[-0.04em] tabular-nums text-mist-50">
                {indian.bhagyank.formatted}
              </p>
              <p className="mt-3 text-xs text-mist-200">
                {indian.bhagyankPlanet.sanskrit}
                <span className="text-mist-400">
                  {" "}
                  · {indian.bhagyankPlanet.english}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-mist-400/80">
                {indian.bhagyankPlanet.motif}
              </p>
            </div>

            <div className="py-6 sm:pl-6">
              <p className="text-xs text-mist-400">{messages.results.namank}</p>
              <p className="mt-2 text-5xl font-semibold tracking-[-0.04em] tabular-nums text-mist-50">
                {indian.namank ? indian.namank.formatted : "—"}
              </p>
              <p className="mt-3 text-xs text-mist-200">
                {indian.namank
                  ? `${messages.results.compound} ${indian.namank.compound}`
                  : "No Latin name entered"}
              </p>
              <p className="mt-0.5 text-xs text-mist-400/80">
                {indian.namank
                  ? `${messages.results.root} ${indian.namank.root} · Chaldean`
                  : messages.form.fullNamePlaceholder}
              </p>
            </div>
          </div>

          {indian.theme && (
            <p className="border-t border-ink-700/35 pt-4 text-[13px] leading-relaxed text-mist-200/90">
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

      {/* Chaldean & Pythagorean side-by-side ledger */}
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
        {/* Chaldean */}
        <section className="flex flex-col">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-700/50 pb-3">
            <h2 className="text-base font-semibold tracking-[-0.015em] text-mist-50">
              {messages.results.chaldeanTitle}
            </h2>
            <span className="text-[11px] text-mist-400">
              {messages.results.unassignedNotice}
            </span>
          </div>

          {chaldean ? (
            <>
              <div className="flex items-baseline justify-between gap-4 py-5">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.08em] text-mist-400">
                    {chaldean.normalizedName}
                  </p>
                  <p className="mt-1 text-4xl font-semibold tracking-[-0.03em] tabular-nums text-mist-50">
                    {chaldean.formatted}
                  </p>
                </div>
                <div className="text-right font-mono text-xs tabular-nums text-mist-400">
                  <p>
                    {messages.results.compound}{" "}
                    <span className="text-mist-50">{chaldean.compound}</span>
                  </p>
                  <p className="mt-0.5">
                    {messages.results.root}{" "}
                    <span className="text-skysoft">{chaldean.value}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-2.5 gap-y-1.5 border-y border-ink-700/35 py-3 font-mono text-xs">
                {chaldean.letterBreakdown.map((item, idx) => (
                  <span key={`${item.letter}-${idx}`} className="tabular-nums">
                    <span className="text-mist-200">{item.letter}</span>
                    <sub className="ml-0.5 text-[10px] text-mist-400">
                      {item.value}
                    </sub>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p className="py-5 text-xs text-mist-400">
              {messages.form.fullNamePlaceholder}
            </p>
          )}

          {/* Clean Chaldean 1–9 table */}
          <div className="mt-4">
            <p className="mb-2 text-[11px] text-mist-400/80">
              {messages.results.chaldeanNote}
            </p>
            <div className="grid grid-cols-3 border-t border-l border-ink-700/45 sm:grid-cols-9">
              {chaldeanRows.map((row) => (
                <div
                  key={row.digit}
                  className={`border-r border-b border-ink-700/45 px-1.5 py-2 text-center ${
                    row.digit === 9 ? "bg-ink-950/90" : ""
                  }`}
                >
                  <div
                    className={`font-mono text-[11px] font-medium tabular-nums ${
                      row.digit === 9 ? "text-mist-400/60" : "text-mist-200"
                    }`}
                  >
                    {row.digit}
                  </div>
                  <div
                    className={`mt-1 text-[10px] leading-tight ${
                      row.digit === 9
                        ? "italic text-mist-400/50"
                        : "text-mist-400"
                    }`}
                  >
                    {row.digit === 9 ? "none" : row.letters.join(" ")}
                  </div>
                </div>
              ))}
            </div>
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
        <section className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-700/50 pb-3">
            <h2 className="text-base font-semibold tracking-[-0.015em] text-mist-50">
              {messages.results.pythagoreanTitle}
            </h2>
            <div className="inline-flex items-center gap-2 text-xs text-mist-400">
              <span id="master-toggle-label" className="select-none">
                Master 11/22/33
              </span>
              <button
                type="button"
                role="switch"
                aria-labelledby="master-toggle-label"
                aria-checked={preserveMaster}
                onClick={() => onToggleMaster(!preserveMaster)}
                className={`relative inline-flex h-[18px] w-8 shrink-0 items-center rounded-full border transition ${
                  preserveMaster
                    ? "border-royal-500 bg-royal-500"
                    : "border-ink-700 bg-ink-950"
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-mist-50 transition ${
                    preserveMaster ? "translate-x-[15px]" : "translate-x-[2px]"
                  }`}
                />
              </button>
            </div>
          </div>

          {pythagorean && (
            <>
              <div className="divide-y divide-ink-700/35">
                {[
                  {
                    label: messages.results.lifePath,
                    item: pythagorean.lifePath,
                  },
                  {
                    label: messages.results.expression,
                    item: pythagorean.expression,
                  },
                  {
                    label: messages.results.soulUrge,
                    item: pythagorean.soulUrge,
                  },
                  {
                    label: messages.results.personality,
                    item: pythagorean.personality,
                  },
                ].map(({ label, item }) => (
                  <div
                    key={label}
                    className="flex items-baseline justify-between gap-4 py-4"
                  >
                    <div>
                      <p className="text-[13px] text-mist-200">{label}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-mist-400/80">
                        {item
                          ? item.isMaster
                            ? `Master preserved · root ${item.root}`
                            : `${messages.results.compound} ${item.compound}`
                          : "—"}
                      </p>
                    </div>
                    <span
                      className={`text-3xl font-semibold tracking-[-0.03em] tabular-nums ${
                        item?.isMaster ? "text-skysoft" : "text-mist-50"
                      }`}
                    >
                      {item ? item.value : "—"}
                    </span>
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
