"use client";

import type { Messages } from "@divitech/data";
import type { PersonalYearEntry } from "@divitech/numerology";
import { TraceTable } from "./TraceTable";

interface PersonalYearPanelProps {
  messages: Messages;
  startYear: number;
  onStartYearChange: (year: number) => void;
  cycle: PersonalYearEntry[];
}

export function PersonalYearPanel({
  messages,
  startYear,
  onStartYearChange,
  cycle,
}: PersonalYearPanelProps) {
  const firstEntry = cycle[0];

  return (
    <div className="space-y-8">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0A0D12] shadow-2xl">
        <div className="relative min-h-[200px] sm:min-h-[240px] md:min-h-[280px] w-full flex flex-col justify-end p-6 sm:p-8 md:p-10">
          <img
            src="/banners/banner-9year-cycle.webp"
            alt="The 9-Year Dharmic Epicycle & Evolutionary Waves"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/75 to-[#090B0E]/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090B0E]/90 via-[#090B0E]/40 to-transparent" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-md">
                Vedic Epicycles &amp; Dharmic Waves
              </span>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
                {messages.cycle.title}
              </h1>
              <p className="text-xs sm:text-sm text-mist-200 leading-relaxed font-normal">
                {messages.cycle.subtitle}
              </p>
            </div>

            <div className="w-full sm:w-44 space-y-1.5 shrink-0">
              <label
                htmlFor="cycle-start-year"
                className="block text-xs font-medium text-mist-300"
              >
                {messages.form.referenceYear}
              </label>
              <input
                id="cycle-start-year"
                type="number"
                min={1900}
                max={2190}
                value={startYear}
                onChange={(e) => {
                  const parsed = Number(e.target.value);
                  if (Number.isInteger(parsed) && parsed >= 1900 && parsed <= 2190) {
                    onStartYearChange(parsed);
                  }
                }}
                className="ios-input w-full rounded-2xl px-4 py-2 font-mono text-sm tabular-nums bg-black/60 border-white/20 focus:border-white"
              />
            </div>
          </div>
        </div>
      </section>

      {/* The 9-Year Cards Grid */}
      <section className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-3">
          {cycle.map((entry, index) => {
            const active = index === 0;
            return (
              <article
                key={entry.year}
                className={`rounded-[28px] p-6 sm:p-7 transition-all ${
                  active
                    ? "border-2 border-gold-400/60 bg-gradient-to-b from-[#1E2330]/95 via-[#141822]/95 to-[#0E1015] shadow-2xl shadow-gold-500/10"
                    : "border border-white/10 bg-white/[0.02] hover:border-white/20"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      active ? "text-gold-300" : "text-mist-400"
                    }`}
                  >
                    {entry.year}
                    {active && (
                      <span className="ml-2 rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] font-mono text-gold-300 font-bold">
                        ACTIVE
                      </span>
                    )}
                  </span>
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl font-mono text-lg font-bold tabular-nums shadow-inner ${
                      active
                        ? "bg-gradient-to-br from-amber-300 to-gold-500 text-ink-950 shadow-gold-400/30"
                        : "border border-white/10 bg-white/[0.04] text-white"
                    }`}
                  >
                    {entry.value}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-bold tracking-tight text-white">
                  {entry.theme.title}
                </h3>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-mist-300 font-normal">
                  {entry.theme.focus}
                </p>

                {/* Progress bar */}
                <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      active
                        ? "bg-gradient-to-r from-amber-300 via-gold-400 to-amber-400 shadow-sm"
                        : "bg-white/30"
                    }`}
                    style={{ width: `${Math.round((entry.value / 9) * 100)}%` }}
                  />
                </div>
              </article>
            );
          })}
        </div>

        {firstEntry && (
          <TraceTable
            steps={firstEntry.trace}
            title={`${messages.results.traceTitle} (${firstEntry.year})`}
            showLabel={messages.results.showTrace}
            hideLabel={messages.results.hideTrace}
            defaultOpen={false}
          />
        )}
      </section>
    </div>
  );
}
