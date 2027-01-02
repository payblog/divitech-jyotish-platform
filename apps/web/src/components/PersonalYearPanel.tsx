"use client";

import type { Messages } from "@divitech/data";
import type { PersonalYearEntry } from "@divitech/numerology";
import { TraceTable } from "./TraceTable";
import { ImageSlotPlaceholder } from "./ImageSlotPlaceholder";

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
    <div className="space-y-10">
      {/* 1. Header & Control Bar */}
      <section className="rounded-[32px] border border-white/10 bg-gradient-to-b from-[#141822]/90 via-[#0F1219]/95 to-[#090B0E] p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1 text-xs font-semibold text-gold-300">
              <span className="h-2 w-2 rounded-full bg-gold-400 animate-pulse" />
              Vedic Epicycles &amp; Dharmic Waves
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {messages.cycle.title}
            </h2>
            <p className="text-sm sm:text-base text-mist-300 max-w-xl leading-relaxed">
              {messages.cycle.subtitle}
            </p>
          </div>

          <div className="w-full sm:w-48 space-y-1.5">
            <label
              htmlFor="cycle-start-year"
              className="block text-xs font-mono uppercase tracking-wider text-mist-400"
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
              className="ios-input w-full rounded-2xl px-4 py-2.5 font-mono text-base tabular-nums border-gold-400/30 focus:border-gold-400"
            />
          </div>
        </div>
      </section>

      {/* 2. Visual Image Slot Placeholder: 9-Year Dharmic Epicycle */}
      <ImageSlotPlaceholder
        id="personal-year-cycle"
        title="The 9-Year Dharmic Epicycle & Evolutionary Waves"
        subtitle="Cyclic Planetary Waves from Initiation (Year 1) to Sovereign Completion (Year 9)"
        dimensions="1200 × 380 px"
        aspectRatioLabel="21:9 Widescreen Panorama"
        existingImageUrl="/banners/banner-9year-cycle.webp"
        artDirection="Cinematic wide-angle visualization of an elegant celestial orbital wave showing nine glowing golden planetary nodes spaced across an obsidian starfield. Warm amber nebula dust, minimalist sacred geometry circles, authentic astronomical aesthetic, zero text clutter."
        geminiPrompt="Cinematic wide-angle visualization of an elegant celestial orbital path showing nine glowing golden planetary nodes spaced across an obsidian starfield, warm amber nebula dust, minimalist sacred geometry circles, photorealistic 3D depth of field, 8k resolution, Hasselblad aesthetic, 21:9 aspect ratio."
      />

      {/* 3. The 9-Year Cards Grid */}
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
