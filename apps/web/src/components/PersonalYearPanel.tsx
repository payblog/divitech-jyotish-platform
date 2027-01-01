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
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink-700/50 pb-4">
        <div>
          <h2 className="text-base font-semibold tracking-[-0.015em] text-mist-50">
            {messages.cycle.title}
          </h2>
          <p className="mt-1 text-xs text-mist-400">{messages.cycle.subtitle}</p>
        </div>

        <div className="w-32">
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
            className="field-input mt-1 w-full rounded-md px-2.5 py-1.5 font-mono text-sm tabular-nums"
          />
        </div>
      </div>

      {/* Almanac-style hairline ledger timeline */}
      <ol className="divide-y divide-ink-700/40">
        {cycle.map((entry, index) => {
          const isCurrent = index === 0;
          return (
            <li
              key={entry.year}
              className={`grid grid-cols-[64px_48px_1fr] items-baseline gap-4 py-4 transition-colors sm:grid-cols-[80px_56px_150px_1fr] ${
                isCurrent ? "rounded-md bg-ink-950/75 px-3 -mx-3" : ""
              }`}
            >
              <span
                className={`font-mono text-sm tabular-nums ${
                  isCurrent ? "font-semibold text-mist-50" : "text-mist-400"
                }`}
              >
                {entry.year}
              </span>

              <span
                className={`font-mono text-2xl font-semibold tabular-nums leading-none ${
                  isCurrent ? "text-skysoft" : "text-mist-200"
                }`}
              >
                {entry.value}
              </span>

              <span className="col-span-1 text-sm font-medium text-mist-50">
                {entry.theme.title}
              </span>

              <span className="col-span-3 text-xs leading-relaxed text-mist-400 sm:col-span-1">
                {entry.theme.focus}
              </span>
            </li>
          );
        })}
      </ol>

      {firstEntry && (
        <TraceTable
          steps={firstEntry.trace}
          title={`${messages.results.traceTitle} (${firstEntry.year})`}
          showLabel={messages.results.showTrace}
          hideLabel={messages.results.hideTrace}
        />
      )}
    </section>
  );
}
