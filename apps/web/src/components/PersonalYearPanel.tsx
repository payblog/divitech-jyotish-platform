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
    <section className="card-surface rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-mist-50">
            {messages.cycle.title}
          </h2>
          <p className="mt-1 text-xs text-mist-400">{messages.cycle.subtitle}</p>
        </div>

        <div className="w-40">
          <label
            htmlFor="cycle-start-year"
            className="block text-[11px] font-medium text-mist-400"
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
            className="input-surface mt-1 w-full rounded-lg px-3 py-1.5 font-mono text-sm tabular-nums"
          />
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {cycle.map((entry, index) => (
          <div
            key={entry.year}
            className={`rounded-xl border p-4 transition ${
              index === 0
                ? "border-royal-500/70 bg-royal-500/12"
                : "border-ink-700/70 bg-obsidian/70 hover:border-ink-700"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-mist-400">
                {entry.year}
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-ink-900 font-mono text-sm font-bold tabular-nums text-skysoft">
                {entry.value}
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-mist-50">
              {entry.theme.title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-mist-400">
              {entry.theme.focus}
            </p>
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-ink-900">
              <div
                className="h-full rounded-full bg-royal-500"
                style={{ width: `${Math.round((entry.value / 9) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {firstEntry && (
        <TraceTable
          steps={firstEntry.trace}
          title={`${messages.results.traceTitle} (${firstEntry.year})`}
          showLabel={messages.results.showTrace}
          hideLabel={messages.results.hideTrace}
          defaultOpen
        />
      )}
    </section>
  );
}
