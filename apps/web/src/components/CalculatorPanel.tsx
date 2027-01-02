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
    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-400/10 border border-gold-400/25 text-gold-400 shadow-inner">
      {variant === "sun" && (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
        </svg>
      )}
      {variant === "orbit" && (
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <ellipse cx="12" cy="12" rx="8" ry="3.5" transform="rotate(-28 12 12)" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" />
        </svg>
      )}
      {variant === "name" && (
        <span className="text-xl font-bold tracking-tight">Aa</span>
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
      <div className="rounded-[32px] border border-white/10 bg-white/[0.02] p-8 sm:p-14 text-center space-y-4 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gold-400/10 border border-gold-400/25 text-gold-400">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">Enter Your Birth Date Above</h3>
        <p className="text-sm sm:text-base text-mist-300 max-w-lg mx-auto leading-relaxed">
          Please select your Date of Birth in the card above and click <span className="font-semibold text-white">&quot;Show Results&quot;</span> to unlock your Mulank, Bhagyank, and Chaldean Vedic profile.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[28px] border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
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
    <div className="space-y-8">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0A0D12] shadow-2xl">
        <div className="relative min-h-[180px] sm:min-h-[220px] md:min-h-[260px] w-full flex flex-col justify-end p-6 sm:p-8 md:p-10">
          <img
            src="/banners/banner-calculator-triad.webp"
            alt="Vedic and Chaldean Calculation Engine"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/70 to-[#090B0E]/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090B0E]/90 via-[#090B0E]/40 to-transparent" />

          <div className="relative z-10 max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-md">
              Vedic &amp; Chaldean Synthesis
            </span>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
              The Sacred Triad: Driver, Conductor &amp; Namank
            </h1>
            <p className="text-xs sm:text-sm text-mist-200 leading-relaxed font-normal max-w-xl">
              Mathematical vibration analysis of birth driver, destiny conductor, and Chaldean acoustic frequencies.
            </p>
          </div>
        </div>
      </section>

      {/* 1. Indian (Vedic) — Frosted Obsidian Cards */}
      {indian && (
        <section className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-3">
            {/* Mulank Card */}
            <article className="rounded-[26px] border border-white/10 bg-[#0E1014]/90 p-6 sm:p-7 text-center transition hover:border-white/20 shadow-xl backdrop-blur-xl">
              <OrbIcon variant="sun" />
              <p className="mt-4 text-xs font-medium text-mist-400">
                {messages.results.mulank}
              </p>
              <p className="mt-2 text-5xl sm:text-6xl font-extrabold leading-none tracking-tight tabular-nums text-white">
                {indian.mulank.formatted}
              </p>
              <p className="mt-3 text-base sm:text-lg font-semibold text-white">
                {indian.mulankPlanet.sanskrit} · {indian.mulankPlanet.english}
              </p>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-mist-300">
                {indian.mulankPlanet.motif}
              </p>
            </article>

            {/* Bhagyank Card */}
            <article className="rounded-[26px] border border-white/10 bg-[#0E1014]/90 p-6 sm:p-7 text-center transition hover:border-white/20 shadow-xl backdrop-blur-xl">
              <OrbIcon variant="orbit" />
              <p className="mt-4 text-xs font-medium text-mist-400">
                {messages.results.bhagyank}
              </p>
              <p className="mt-2 text-5xl sm:text-6xl font-extrabold leading-none tracking-tight tabular-nums text-white">
                {indian.bhagyank.formatted}
              </p>
              <p className="mt-3 text-base sm:text-lg font-semibold text-white">
                {indian.bhagyankPlanet.sanskrit} · {indian.bhagyankPlanet.english}
              </p>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-mist-300">
                {indian.bhagyankPlanet.motif}
              </p>
            </article>

            {/* Namank Card */}
            <article className="rounded-[26px] border border-white/10 bg-[#0E1014]/90 p-6 sm:p-7 text-center transition hover:border-white/20 shadow-xl backdrop-blur-xl">
              <OrbIcon variant="name" />
              <p className="mt-4 text-xs font-medium text-mist-400">
                {messages.results.namank}
              </p>
              <p className="mt-2 text-5xl sm:text-6xl font-extrabold leading-none tracking-tight tabular-nums text-white">
                {indian.namank ? indian.namank.formatted : "—"}
              </p>
              <p className="mt-3 text-base sm:text-lg font-semibold text-white">
                {indian.namank ? `${messages.results.compound} ${indian.namank.compound}` : "Chaldean Name"}
              </p>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-mist-300">
                {indian.namank
                  ? `${messages.results.root} ${indian.namank.root} (Sacred 9 unassigned)`
                  : messages.form.fullNamePlaceholder}
              </p>
            </article>
          </div>

          {/* Mathematical Trace Box */}
          <div className="rounded-[26px] border border-white/10 bg-[#0E1014]/60 p-6 sm:p-8 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {messages.results.indianTitle}
              </h2>
              <span className="rounded-full bg-white/[0.06] border border-white/10 px-3.5 py-1 font-mono text-xs tabular-nums text-mist-200">
                {indian.dob.iso}
              </span>
            </div>
            {indian.theme && (
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-mist-300">
                {indian.theme}
              </p>
            )}
            <TraceTable
              steps={indian.trace}
              title={messages.results.traceTitle}
              showLabel={messages.results.showTrace}
              hideLabel={messages.results.hideTrace}
              defaultOpen={false}
            />
          </div>
        </section>
      )}

      {/* 2. Chaldean + Pythagorean Dual Grid */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Chaldean Matrix */}
        <section className="rounded-[32px] border border-white/10 bg-white/[0.02] p-6 sm:p-8 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  {messages.results.chaldeanTitle}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-mist-300">
                  {messages.results.chaldeanNote}
                </p>
              </div>
              <span className="rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-xs font-semibold text-gold-300">
                {messages.results.unassignedNotice}
              </span>
            </div>

            {chaldean ? (
              <>
                <div className="mt-6 flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-6 py-5">
                  <div>
                    <p className="font-mono text-xs tracking-widest text-mist-400 uppercase">
                      {chaldean.normalizedName}
                    </p>
                    <p className="mt-1 text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums text-white">
                      {chaldean.formatted}
                    </p>
                  </div>
                  <div className="text-right text-xs sm:text-sm space-y-1">
                    <p className="text-mist-300">
                      {messages.results.compound}{" "}
                      <span className="font-mono font-bold text-white">
                        {chaldean.compound}
                      </span>
                    </p>
                    <p className="text-mist-300">
                      {messages.results.root}{" "}
                      <span className="font-mono font-bold text-gold-400">
                        {chaldean.value}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {chaldean.letterBreakdown.map((item, idx) => (
                    <span
                      key={`${item.letter}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-xs tabular-nums"
                    >
                      <span className="font-semibold text-white">{item.letter}</span>
                      <span className="text-gold-400">{item.value}</span>
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-5 rounded-2xl bg-black/40 p-4 text-xs text-mist-400">
                {messages.form.fullNamePlaceholder}
              </p>
            )}

            {/* Rounded 1–8 + unassigned 9 frequency matrix */}
            <div className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-9">
              {chaldeanRows.map((row) => (
                <div
                  key={row.digit}
                  className={`rounded-2xl border px-2 py-3 text-center ${
                    row.digit === 9
                      ? "border-dashed border-gold-400/40 bg-gold-400/5"
                      : "border-white/10 bg-black/40"
                  }`}
                >
                  <div
                    className={`font-mono text-xs font-bold tabular-nums ${
                      row.digit === 9 ? "text-gold-400" : "text-white"
                    }`}
                  >
                    {row.digit}
                  </div>
                  <div className="mt-1 font-mono text-[10px] leading-tight text-mist-400">
                    {row.digit === 9 ? "—" : row.letters.join(" ")}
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
              defaultOpen={false}
            />
          )}
        </section>

        {/* Pythagorean System */}
        <section className="rounded-[32px] border border-white/10 bg-white/[0.02] p-6 sm:p-8 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">
                  {messages.results.pythagoreanTitle}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-mist-300">
                  Western classical numerological reduction system
                </p>
              </div>
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-black/40 px-3.5 py-1.5">
                <span id="master-switch-label" className="text-xs font-medium text-mist-200">
                  Preserve Master 11/22/33
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-labelledby="master-switch-label"
                  aria-checked={preserveMaster}
                  onClick={() => onToggleMaster(!preserveMaster)}
                  className={`relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition duration-200 ${
                    preserveMaster ? "bg-gold-400" : "bg-white/20"
                  }`}
                >
                  <span
                    className={`inline-block h-[18px] w-[18px] transform rounded-full bg-obsidian shadow-sm transition duration-200 ${
                      preserveMaster ? "translate-x-[18px]" : "translate-x-[2px]"
                    }`}
                  />
                </button>
              </div>
            </div>

            {pythagorean && (
              <div className="mt-6 divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                {[
                  { label: messages.results.lifePath, item: pythagorean.lifePath },
                  { label: messages.results.expression, item: pythagorean.expression },
                  { label: messages.results.soulUrge, item: pythagorean.soulUrge },
                  { label: messages.results.personality, item: pythagorean.personality },
                ].map(({ label, item }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-4 px-6 py-4"
                  >
                    <div>
                      <p className="text-sm sm:text-base font-medium text-white">{label}</p>
                      <p className="mt-0.5 text-xs text-mist-400">
                        {item
                          ? item.isMaster
                            ? `Master Number Preserved · Root ${item.root}`
                            : `${messages.results.compound} ${item.compound}`
                          : "—"}
                      </p>
                    </div>
                    <span
                      className={`flex h-12 min-w-[48px] items-center justify-center rounded-xl px-3 font-mono text-xl font-bold tabular-nums ${
                        item?.isMaster
                          ? "bg-gold-400/20 text-gold-300 border border-gold-400/30"
                          : "bg-white/[0.06] text-white"
                      }`}
                    >
                      {item ? item.value : "—"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {pythagorean && (
            <TraceTable
              steps={pythagorean.trace}
              title={messages.results.traceTitle}
              showLabel={messages.results.showTrace}
              hideLabel={messages.results.hideTrace}
              defaultOpen={false}
            />
          )}
        </section>
      </div>
    </div>
  );
}
