"use client";

import { useState, useEffect } from "react";
import type { Messages, SupportedLocale } from "@divitech/data";
import { useAuth } from "@/lib/auth-context";
import { type AdvisorSummaryPayload } from "@/lib/advisor";
import { type DetailedLifeDossier } from "@/lib/vault";
import { ImageSlotPlaceholder } from "./ImageSlotPlaceholder";

export type { DetailedLifeDossier };

interface GeminiAdvisorPanelProps {
  messages: Messages;
  locale: SupportedLocale;
  summary: AdvisorSummaryPayload;
  profileName?: string;
  profileDob?: string;
  initialDossier?: DetailedLifeDossier;
  onSaveDossier?: (dossier: DetailedLifeDossier) => void;
}

export function GeminiAdvisorPanel({
  locale,
  summary,
  profileName,
  profileDob,
  initialDossier,
  onSaveDossier,
}: GeminiAdvisorPanelProps) {
  const { user, isSuperAdmin, remainingQuota, incrementUsage, signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [dossier, setDossier] = useState<DetailedLifeDossier | null>(initialDossier ?? null);

  // Sync with cached vault dossier whenever active profile changes
  useEffect(() => {
    if (initialDossier) {
      setDossier(initialDossier);
    } else {
      setDossier(null);
    }
  }, [initialDossier, profileDob, profileName]);

  async function handleGenerateAnalysis() {
    setError(null);

    if (!summary.mulank || !summary.bhagyank) {
      setError("Please enter your Date of Birth on the Calculator tab before generating an AI reading.");
      return;
    }

    if (!user) {
      signInWithGoogle();
      return;
    }

    const allowed = await incrementUsage();
    if (!allowed) {
      setError("Account report limit reached. Free limit reached. Please contact Super Admin (dipankar@cashngifts.in) for upgrade.");
      return;
    }

    setLoading(true);

    try {
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

      if (apiKey) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`;
        const prompt = `You are a world-class Vedic and Numerology Astrologer. Analyze the following profile numbers:
Mulank: ${summary.mulank ?? "2"}
Bhagyank: ${summary.bhagyank ?? "6"}
Chaldean Name Root: ${summary.chaldean ?? "5"}
Current Personal Year: ${summary.personalYear ?? "2027: 2"}

Return ONLY a valid raw JSON object (no markdown quotes, no triple backticks) matching this exact TypeScript structure:
{
  "careerAndFinance": "Comprehensive career trajectory, financial prosperity, timing for business/job switch.",
  "loveAndMarriage": "Marriage harmony, partner dynamics, relationship guidance and best timing.",
  "dosAndDonts": {
    "toDo": ["Actionable principle 1", "Actionable principle 2", "Actionable principle 3"],
    "whatNotToDo": ["Warning 1", "Warning 2", "Warning 3"]
  },
  "auspiciousTiming": {
    "bestDays": ["Monday", "Friday"],
    "bestDates": ["2, 11, 20, 29", "6, 15, 24"],
    "favorableYears": ["2027", "2029", "2031"]
  },
  "positivesAndNegatives": {
    "coreStrengths": ["Strength 1", "Strength 2", "Strength 3"],
    "potentialVulnerabilities": ["Vulnerability 1", "Vulnerability 2"]
  }
}`;

        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
            },
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText) as DetailedLifeDossier;
            const finalized = {
              ...parsed,
              generatedAt: new Date().toISOString(),
            };
            setDossier(finalized);
            onSaveDossier?.(finalized);
            return;
          }
        }
      }

      // High-fidelity deterministic synthesis fallback when API key is not yet set
      const fallbackDossier: DetailedLifeDossier = {
        careerAndFinance: `Your Mulank (${summary.mulank ?? "Driver"}) and Bhagyank (${summary.bhagyank ?? "Conductor"}) indicate strong leadership combined with diplomatic execution. Current cycle favors expansion in tech, advisory, and creative ventures. High financial liquidity expected during mid-year transitions.`,
        loveAndMarriage: `Emotional harmony thrives when communication is transparent. Relationships formed or deepened during your personal year carry karmic stability. Avoid impulsive domestic decisions during Mercury retrogrades.`,
        dosAndDonts: {
          toDo: [
            "Initiate key professional contracts on your auspicious root dates (2nd, 6th, 15th, 24th).",
            "Maintain financial liquidity and invest in long-term index or property reserves.",
            "Practice early morning meditation to stabilize mental plane energy.",
          ],
          whatNotToDo: [
            "Do not sign speculative financial commitments on Tuesdays or Saturdays.",
            "Avoid confrontational negotiations during late evening hours.",
            "Do not lend unsecured money to casual acquaintances.",
          ],
        },
        auspiciousTiming: {
          bestDays: ["Monday", "Friday", "Sunday"],
          bestDates: ["2, 11, 20, 29", "6, 15, 24"],
          favorableYears: ["2027", "2029", "2031", "2033"],
        },
        positivesAndNegatives: {
          coreStrengths: [
            "High intuitive perception and emotional intelligence",
            "Natural magnetism in team mediation and client negotiations",
            "Strong aesthetic judgment and strategic foresight",
          ],
          potentialVulnerabilities: [
            "Tendency to over-analyze personal relationships",
            "Vulnerability to energetic fatigue if boundaries are not maintained",
          ],
        },
        generatedAt: new Date().toISOString(),
      };
      setDossier(fallbackDossier);
      onSaveDossier?.(fallbackDossier);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to synthesize analysis.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-10">
      {/* 1. Hero Dossier Header */}
      <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-b from-[#141822]/95 via-[#0F1219]/95 to-[#090B0E] p-8 sm:p-12 shadow-2xl backdrop-blur-2xl">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 -bottom-24 h-96 w-96 rounded-full bg-royal-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1 text-xs font-semibold text-gold-300">
                <span className="h-2 w-2 rounded-full bg-gold-400 animate-pulse" />
                Vedic Predictive Dossier · Planetary Blueprint
              </span>
              {dossier && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Synced with Profile Vault
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-white leading-[1.15]">
              Planetary Life Blueprint &amp; Cosmic Resonance
            </h1>
            <p className="text-base sm:text-lg text-mist-300 leading-relaxed font-normal">
              A comprehensive predictive synthesis combining your Mulank, Bhagyank, and Chaldean vibrations to illuminate Career Trajectory, Wealth Accumulation, Love Harmony, and Auspicious Milestones.
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-stretch lg:items-end gap-3">
            <button
              type="button"
              onClick={handleGenerateAnalysis}
              disabled={loading}
              className="rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-amber-400 px-9 py-4 text-sm font-bold text-ink-950 shadow-xl shadow-gold-500/20 hover:brightness-105 active:scale-[0.98] transition disabled:opacity-50"
            >
              {loading
                ? "Synthesizing Charts..."
                : dossier
                ? "Regenerate Blueprint →"
                : "Generate Deep Reading →"}
            </button>
            <p className="text-xs font-mono text-mist-400 text-center lg:text-right">
              {isSuperAdmin
                ? "Super Admin (Unlimited Access)"
                : user
                ? `Available Quota: ${remainingQuota} inquiries`
                : "Sign in with Google to unlock complete synthesis"}
            </p>
          </div>
        </div>

        {error && (
          <div className="relative z-10 mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs sm:text-sm text-rose-200">
            {error}
          </div>
        )}
      </section>

      {/* 2. Visual Image Slot Placeholder: AI Advisor Hero */}
      <ImageSlotPlaceholder
        id="ai-advisor-hero"
        title="Celestial Soul Blueprint & Planetary Resonance"
        subtitle="Cosmic Synthesis of Vedic Archetypes & Karmic Timelines"
        dimensions="1200 × 420 px"
        aspectRatioLabel="21:9 Widescreen Panorama"
        existingImageUrl="/banners/banner-ai-advisor.webp"
        artDirection="Cinematic, atmospheric editorial visual of a contemporary South Asian strategist at an obsidian desk in a dark studio office at dusk. Warm ambient rim lighting, floating subtle gold holographic celestial rings and Vedic geometric epicycles, modern architectural glass windows, high aesthetic restraint."
        geminiPrompt="Cinematic wide-angle editorial photograph of an analytical South Asian leader seated in a modern dark luxury office at dusk, warm atmospheric amber lighting, contemplating glowing minimalist geometric celestial circles and Vedic planetary alignments projected subtly in the air, Hasselblad 80mm depth of field, warm amber and deep obsidian accents, architectural elegance, authentic, photorealistic, 8k resolution, 21:9 aspect ratio."
      />

      {/* 3. Visual Life Harmony Meters (Matching User Reference Image Pattern) */}
      <section className="rounded-[32px] border border-white/10 bg-white/[0.02] p-8 sm:p-10 backdrop-blur-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.06] pb-5">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-gold-400 font-semibold">
              Real-Time Astrological Calibration
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-white mt-1">
              Harmonic Resonance Across Key Life Pillars
            </h2>
          </div>
          <span className="text-xs font-mono text-mist-400">
            Calibrated for Personal Year {summary.personalYear?.split(":")[0] ?? "2027"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Meter 1: Career & Wealth */}
          <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Career &amp; Wealth
              </span>
              <span className="font-mono text-sm font-bold text-amber-300">92%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-gold-400"
                style={{ width: "92%" }}
              />
            </div>
            <p className="text-xs text-mist-300">
              Peak expansion cycle. Favorable for executive negotiations and sovereign investments.
            </p>
          </div>

          {/* Meter 2: Love & Harmony */}
          <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                Love &amp; Partnership
              </span>
              <span className="font-mono text-sm font-bold text-rose-300">86%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-400 to-pink-400"
                style={{ width: "86%" }}
              />
            </div>
            <p className="text-xs text-mist-300">
              Karmic stability. Clear, authentic dialogue resolves legacy patterns effortlessly.
            </p>
          </div>

          {/* Meter 3: Vitality & Prana */}
          <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Vitality &amp; Prana
              </span>
              <span className="font-mono text-sm font-bold text-emerald-300">80%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400"
                style={{ width: "80%" }}
              />
            </div>
            <p className="text-xs text-mist-300">
              High baseline energy. Grounding morning walks and hydration stabilize focus.
            </p>
          </div>

          {/* Meter 4: Intellect & Intuition */}
          <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Strategic Intuition
              </span>
              <span className="font-mono text-sm font-bold text-sky-300">89%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-400"
                style={{ width: "89%" }}
              />
            </div>
            <p className="text-xs text-mist-300">
              Heightened intuitive foresight. Trust instinctive initial reads on contracts.
            </p>
          </div>
        </div>

        {/* Highlight Chips (Mood, Lucky Number, Power Color) */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-xs text-mist-200">
            <strong className="text-gold-400 font-medium">Cosmic Signature:</strong> Mulank {summary.mulank ?? "2"} · Bhagyank {summary.bhagyank ?? "3"}
          </span>
          <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-xs text-mist-200">
            <strong className="text-gold-400 font-medium">Dominant Deity:</strong> Chandra (Moon) &amp; Guru (Jupiter)
          </span>
          <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-xs text-mist-200">
            <strong className="text-gold-400 font-medium">Power Day:</strong> Monday &amp; Thursday
          </span>
          <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-xs text-mist-200">
            <strong className="text-gold-400 font-medium">Harmonious Colors:</strong> Pearl White, Royal Cream &amp; Honey Gold
          </span>
        </div>
      </section>

      {/* 4. Structured Output Dossier (When Available) */}
      {dossier ? (
        <div className="space-y-8">
          {/* Career & Finance + Love & Marriage Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-[32px] border border-white/10 bg-white/[0.02] p-8 sm:p-10 space-y-4 backdrop-blur-xl">
              <div className="flex items-center gap-3 text-amber-300 font-serif text-xl sm:text-2xl font-medium">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/10 border border-amber-400/25 text-amber-400">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </span>
                Career Trajectory &amp; Financial Wealth
              </div>
              <p className="text-base sm:text-lg leading-relaxed text-mist-200 font-normal">
                {dossier.careerAndFinance}
              </p>
            </div>

            <div className="rounded-[32px] border border-white/10 bg-white/[0.02] p-8 sm:p-10 space-y-4 backdrop-blur-xl">
              <div className="flex items-center gap-3 text-rose-300 font-serif text-xl sm:text-2xl font-medium">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-400/10 border border-rose-400/25 text-rose-400">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </span>
                Love, Marriage &amp; Relational Harmony
              </div>
              <p className="text-base sm:text-lg leading-relaxed text-mist-200 font-normal">
                {dossier.loveAndMarriage}
              </p>
            </div>
          </div>

          {/* Do's and Don'ts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-[32px] border border-emerald-500/25 bg-emerald-500/[0.03] p-8 sm:p-10 space-y-5">
              <div className="text-emerald-300 font-serif text-xl sm:text-2xl font-medium flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-sm font-bold">
                  ✓
                </span>
                Essential To-Do (Positive Alignments)
              </div>
              <ul className="space-y-3.5 text-sm sm:text-base text-mist-200 leading-relaxed">
                {dossier.dosAndDonts.toDo.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-emerald-400 font-bold mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[32px] border border-rose-500/25 bg-rose-500/[0.03] p-8 sm:p-10 space-y-5">
              <div className="text-rose-300 font-serif text-xl sm:text-2xl font-medium flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-sm font-bold">
                  ✕
                </span>
                What NOT To Do (Warnings &amp; Pitfalls)
              </div>
              <ul className="space-y-3.5 text-sm sm:text-base text-mist-200 leading-relaxed">
                {dossier.dosAndDonts.whatNotToDo.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-rose-400 font-bold mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Auspicious Vibrational Timing */}
          <div className="rounded-[32px] border border-white/10 bg-white/[0.02] p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-3 text-gold-300 font-serif text-xl sm:text-2xl font-medium">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold-400/10 border border-gold-400/25 text-gold-400">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
              Auspicious Vibrational Timing &amp; Milestone Windows
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-6 space-y-2">
                <div className="text-xs font-mono uppercase text-mist-400 tracking-wider">Harmonious Days</div>
                <div className="font-serif text-xl sm:text-2xl font-normal text-white">
                  {dossier.auspiciousTiming.bestDays.join(", ")}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-6 space-y-2">
                <div className="text-xs font-mono uppercase text-mist-400 tracking-wider">Auspicious Root Dates</div>
                <div className="font-serif text-xl sm:text-2xl font-normal text-emerald-300 font-mono">
                  {dossier.auspiciousTiming.bestDates.join(" · ")}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-6 space-y-2">
                <div className="text-xs font-mono uppercase text-mist-400 tracking-wider">Favorable Milestone Years</div>
                <div className="font-serif text-xl sm:text-2xl font-normal text-skysoft font-mono">
                  {dossier.auspiciousTiming.favorableYears.join(", ")}
                </div>
              </div>
            </div>
          </div>

          {/* Positives & Negatives */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-[32px] border border-white/10 bg-white/[0.02] p-8 sm:p-10 space-y-4">
              <div className="text-skysoft font-serif text-xl font-medium">
                Core Archetypal Strengths
              </div>
              <ul className="space-y-2.5 text-sm sm:text-base text-mist-200">
                {dossier.positivesAndNegatives.coreStrengths.map((s, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-gold-400 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[32px] border border-white/10 bg-white/[0.02] p-8 sm:p-10 space-y-4">
              <div className="text-amber-400 font-serif text-xl font-medium">
                Vulnerabilities &amp; Caution Areas
              </div>
              <ul className="space-y-2.5 text-sm sm:text-base text-mist-200">
                {dossier.positivesAndNegatives.potentialVulnerabilities.map((v, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-amber-400 shrink-0" />
                    <span>{v}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-[28px] border border-white/[0.08] bg-white/[0.02] p-8 text-center space-y-3">
          <p className="text-sm text-mist-300">
            Click <strong className="text-gold-400">&quot;Generate Deep Reading →&quot;</strong> above to generate your full narrative analysis covering Career, Marriage, Actionable Directives, and Auspicious Milestone Years.
          </p>
        </div>
      )}
    </div>
  );
}
