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

function OrbIcon({ variant }: { variant: "sun" | "orbit" | "name" }) {
  return (
    <span className="brand-orb mx-auto flex h-12 w-12 items-center justify-center rounded-full text-mist-50">
      {variant === "sun" && (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
        </svg>
      )}
      {variant === "orbit" && (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <ellipse cx="12" cy="12" rx="8" ry="3.5" transform="rotate(-28 12 12)" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" />
        </svg>
      )}
      {variant === "name" && (
        <span className="text-[17px] font-semibold tracking-tight">Aa</span>
      )}
    </span>
  );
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
  if (error && error.includes("Invalid date of birth \"\"")) {
    return (
      <div className="ios-card rounded-[28px] p-8 sm:p-12 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-royal-500/10 text-royal-400">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-mist-50">Enter Your Birth Date Above</h3>
        <p className="text-sm text-mist-400 max-w-md mx-auto">
          Please select your Date of Birth in the card above and click <span className="font-semibold text-skysoft">&quot;Show My Results&quot;</span> to unlock your Mulank, Bhagyank, and Chaldean Vedic profile.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ios-card rounded-[24px] p-5 text-sm text-mist-200">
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
    <div className="space-y-6">
      {/* Indian (Vedic) — Signature High-Contrast Light Bento Cards */}
      {indian && (
        <section>
          <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
            <article className="ios-card-light rounded-[26px] px-5 py-7 text-center transition hover:-translate-y-0.5">
              <OrbIcon variant="sun" />
              <p className="mt-4 text-xs font-semibold tracking-[0.01em] text-ink-700">
                {messages.results.mulank}
              </p>
              <p className="mt-1.5 text-[46px] font-bold leading-none tracking-[-0.04em] tabular-nums text-obsidian">
                {indian.mulank.formatted}
              </p>
              <p className="mt-3 text-sm font-semibold text-obsidian">
                {indian.mulankPlanet.sanskrit} · {indian.mulankPlanet.english}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-700">
                {indian.mulankPlanet.motif}
              </p>
            </article>

            <article className="ios-card-light rounded-[26px] px-5 py-7 text-center transition hover:-translate-y-0.5">
              <OrbIcon variant="orbit" />
              <p className="mt-4 text-xs font-semibold tracking-[0.01em] text-ink-700">
                {messages.results.bhagyank}
              </p>
              <p className="mt-1.5 text-[46px] font-bold leading-none tracking-[-0.04em] tabular-nums text-obsidian">
                {indian.bhagyank.formatted}
              </p>
              <p className="mt-3 text-sm font-semibold text-obsidian">
                {indian.bhagyankPlanet.sanskrit} · {indian.bhagyankPlanet.english}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-700">
                {indian.bhagyankPlanet.motif}
              </p>
            </article>

            <article className="ios-card-light rounded-[26px] px-5 py-7 text-center transition hover:-translate-y-0.5">
              <OrbIcon variant="name" />
              <p className="mt-4 text-xs font-semibold tracking-[0.01em] text-ink-700">
                {messages.results.namank}
              </p>
              <p className="mt-1.5 text-[46px] font-bold leading-none tracking-[-0.04em] tabular-nums text-obsidian">
                {indian.namank ? indian.namank.formatted : "—"}
              </p>
              <p className="mt-3 text-sm font-semibold text-obsidian">
                {indian.namank ? `${messages.results.compound} ${indian.namank.compound}` : "Chaldean Name"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-700">
                {indian.namank
                  ? `${messages.results.root} ${indian.namank.root} (9 unassigned)`
                  : messages.form.fullNamePlaceholder}
              </p>
            </article>
          </div>

          {/* Dark Trace Container */}
          <div className="ios-card mt-5 rounded-[26px] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold tracking-[-0.02em] text-mist-50">
                {messages.results.indianTitle}
              </h2>
              <span className="rounded-full bg-mist-50/10 px-3 py-1 font-mono text-[11px] tabular-nums text-skysoft">
                {indian.dob.iso}
              </span>
            </div>
            {indian.theme && (
              <p className="mt-2.5 text-[13px] leading-relaxed text-mist-400">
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
          </div>
        </section>
      )}

      {/* Chaldean + Pythagorean iOS Dark Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Chaldean */}
        <section className="ios-card flex flex-col rounded-[26px] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-mist-50">
                {messages.results.chaldeanTitle}
              </h2>
              <p className="mt-1 text-xs text-mist-400">
                {messages.results.chaldeanNote}
              </p>
            </div>
            <span className="rounded-full border border-skysoft/25 bg-royal-500/12 px-2.5 py-1 text-[10px] font-semibold text-skysoft">
              {messages.results.unassignedNotice}
            </span>
          </div>

          {chaldean ? (
            <>
              <div className="mt-5 flex items-center justify-between rounded-[20px] border border-ink-700/45 bg-obsidian/70 px-5 py-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.12em] text-mist-400">
                    {chaldean.normalizedName}
                  </p>
                  <p className="mt-1 text-4xl font-bold tracking-[-0.03em] tabular-nums text-mist-50">
                    {chaldean.formatted}
                  </p>
                </div>
                <div className="text-right text-xs">
                  <p className="text-mist-400">
                    {messages.results.compound}{" "}
                    <span className="font-mono font-semibold text-mist-50">
                      {chaldean.compound}
                    </span>
                  </p>
                  <p className="mt-1 text-mist-400">
                    {messages.results.root}{" "}
                    <span className="font-mono font-semibold text-skysoft">
                      {chaldean.value}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {chaldean.letterBreakdown.map((item, idx) => (
                  <span
                    key={`${item.letter}-${idx}`}
                    className="inline-flex items-center gap-1 rounded-full border border-ink-700/55 bg-ink-950 px-2.5 py-1 font-mono text-xs tabular-nums"
                  >
                    <span className="font-medium text-mist-200">{item.letter}</span>
                    <span className="text-skysoft">{item.value}</span>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-4 rounded-[18px] bg-obsidian/60 p-4 text-xs text-mist-400">
              {messages.form.fullNamePlaceholder}
            </p>
          )}

          {/* Rounded 1–8 + unassigned 9 tiles */}
          <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-9">
            {chaldeanRows.map((row) => (
              <div
                key={row.digit}
                className={`rounded-2xl border px-1.5 py-2.5 text-center ${
                  row.digit === 9
                    ? "border-dashed border-skysoft/35 bg-royal-500/10"
                    : "border-ink-700/45 bg-obsidian/70"
                }`}
              >
                <div
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    row.digit === 9 ? "text-skysoft" : "text-mist-50"
                  }`}
                >
                  {row.digit}
                </div>
                <div className="mt-1 text-[10px] leading-tight text-mist-400">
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

        {/* Pythagorean — iOS Settings-inspired inset rows */}
        <section className="ios-card flex flex-col rounded-[26px] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-mist-50">
              {messages.results.pythagoreanTitle}
            </h2>
            <div className="inline-flex items-center gap-2.5 rounded-full border border-ink-700/50 bg-obsidian/70 px-3 py-1.5">
              <span id="master-switch-label" className="text-[11px] font-medium text-mist-200">
                Master 11/22/33
              </span>
              <button
                type="button"
                role="switch"
                aria-labelledby="master-switch-label"
                aria-checked={preserveMaster}
                onClick={() => onToggleMaster(!preserveMaster)}
                className={`relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition duration-200 ${
                  preserveMaster ? "bg-royal-500" : "bg-ink-700/70"
                }`}
              >
                <span
                  className={`inline-block h-[18px] w-[18px] transform rounded-full bg-mist-50 shadow-sm transition duration-200 ${
                    preserveMaster ? "translate-x-[18px]" : "translate-x-[2px]"
                  }`}
                />
              </button>
            </div>
          </div>

          {pythagorean && (
            <>
              <div className="mt-5 divide-y divide-ink-700/40 overflow-hidden rounded-[22px] border border-ink-700/45 bg-obsidian/70">
                {[
                  { label: messages.results.lifePath, item: pythagorean.lifePath },
                  { label: messages.results.expression, item: pythagorean.expression },
                  { label: messages.results.soulUrge, item: pythagorean.soulUrge },
                  { label: messages.results.personality, item: pythagorean.personality },
                ].map(({ label, item }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-mist-50">{label}</p>
                      <p className="mt-0.5 text-xs text-mist-400">
                        {item
                          ? item.isMaster
                            ? `Master preserved · root ${item.root}`
                            : `${messages.results.compound} ${item.compound}`
                          : "—"}
                      </p>
                    </div>
                    <span
                      className={`flex h-11 min-w-[44px] items-center justify-center rounded-2xl px-3 font-mono text-xl font-bold tabular-nums ${
                        item?.isMaster
                          ? "bg-royal-500/20 text-skysoft"
                          : "bg-ink-900 text-mist-50"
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
