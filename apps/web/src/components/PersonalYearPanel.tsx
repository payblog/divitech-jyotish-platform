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
    <section className="ios-card rounded-[26px] p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-bold tracking-[-0.025em] text-mist-50">
            {messages.cycle.title}
          </h2>
          <p className="mt-1 text-xs text-mist-400">{messages.cycle.subtitle}</p>
        </div>

        <div className="w-36">
          <label
            htmlFor="cycle-start-year"
            className="block pl-1 text-[11px] font-medium text-mist-400"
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
            className="ios-input mt-1 w-full rounded-full px-4 py-1.5 font-mono text-sm tabular-nums"
          />
        </div>
      </div>

      <div className="mt-6 grid gap-3.5 sm:grid-cols-3">
        {cycle.map((entry, index) => {
          const active = index === 0;
          return (
            <article
              key={entry.year}
              className={`rounded-[22px] p-5 transition ${
                active
                  ? "ios-card-light"
                  : "border border-ink-700/45 bg-obsidian/75 hover:border-ink-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    active ? "text-ink-700" : "text-mist-400"
                  }`}
                >
                  {entry.year}
                </span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full font-mono text-sm font-bold tabular-nums ${
                    active
                      ? "brand-orb text-mist-50"
                      : "bg-ink-900 text-skysoft"
                  }`}
                >
                  {entry.value}
                </span>
              </div>

              <h3
                className={`mt-4 text-[15px] font-bold tracking-[-0.015em] ${
                  active ? "text-obsidian" : "text-mist-50"
                }`}
              >
                {entry.theme.title}
              </h3>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  active ? "text-ink-700" : "text-mist-400"
                }`}
              >
                {entry.theme.focus}
              </p>

              <div
                className={`mt-4 h-1.5 w-full overflow-hidden rounded-full ${
                  active ? "bg-mist-200" : "bg-ink-900"
                }`}
              >
                <div
                  className="h-full rounded-full bg-royal-500"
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
        />
      )}
    </section>
  );
}
