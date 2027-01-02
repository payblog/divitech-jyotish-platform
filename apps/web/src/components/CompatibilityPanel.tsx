"use client";

import { useMemo, useState } from "react";
import type { Messages, SupportedLocale } from "@divitech/data";
import type { CompatibilityResult, NumerologyRulePack } from "@divitech/numerology";
import type { VaultProfile } from "@/lib/vault";
import { TraceTable } from "./TraceTable";
import { synthesizeCompatibilityAnalysis } from "@/lib/compatibility-analysis";

interface CompatibilityPanelProps {
  messages: Messages;
  locale?: SupportedLocale;
  rulePack: NumerologyRulePack;
  profiles: VaultProfile[];
  primaryName?: string;
  primaryDob?: string;
  onPrimarySelect: (name: string, dob: string) => void;
  partnerName: string;
  partnerDob: string;
  onPartnerNameChange: (val: string) => void;
  onPartnerDobChange: (val: string) => void;
  result: CompatibilityResult | null;
  error: string | null;
  remainingQuota?: number;
  userTier?: "free" | "premium" | "admin";
  freeLimit?: number;
  premiumLimit?: number;
  isLoggedIn?: boolean;
  onSignIn?: () => void;
  onUpgradePrompt?: () => void;
}

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function CompatibilityPanel({
  messages,
  locale = "en",
  rulePack,
  profiles,
  primaryName = "",
  primaryDob = "",
  onPrimarySelect,
  partnerName,
  partnerDob,
  onPartnerNameChange,
  onPartnerDobChange,
  result,
  error,
  remainingQuota = 2,
  userTier = "free",
  freeLimit = 2,
  premiumLimit = 15,
  isLoggedIn = false,
  onSignIn,
}: CompatibilityPanelProps) {
  const [selectedProfileId, setSelectedProfileId] = useState<string>("custom");
  const [selectedPartnerProfileId, setSelectedPartnerProfileId] = useState<string>("custom");

  // Only consider quota exceeded if user is logged in and has 0 remaining quota
  const isQuotaExceeded = isLoggedIn && userTier !== "admin" && remainingQuota <= 0;
  const isInputReady = Boolean(primaryDob.trim() && partnerDob.trim());

  // Prevent comparing the exact same profile / person
  const isSamePerson = useMemo(() => {
    if (!isInputReady) return false;
    // Both selected same non-custom profile from dropdown
    if (
      selectedProfileId !== "custom" &&
      selectedPartnerProfileId !== "custom" &&
      selectedProfileId === selectedPartnerProfileId
    ) {
      return true;
    }
    // Both have identical DOB
    if (primaryDob.trim() === partnerDob.trim()) {
      const normA = primaryName.trim().toLowerCase().replace(/\s+/g, " ");
      const normB = partnerName.trim().toLowerCase().replace(/\s+/g, " ");
      // If names match, or if either is empty/missing, consider it same person
      if (!normA || !normB || normA === normB) {
        return true;
      }
    }
    return false;
  }, [isInputReady, selectedProfileId, selectedPartnerProfileId, primaryDob, partnerDob, primaryName, partnerName]);

  const deepAnalysis = useMemo(() => {
    if (!result || !isInputReady || isQuotaExceeded || isSamePerson) return null;
    return synthesizeCompatibilityAnalysis(
      primaryName || "1st Person",
      primaryDob,
      result.personA.mulank,
      result.personA.bhagyank,
      partnerName || "2nd Person",
      partnerDob,
      result.personB.mulank,
      result.personB.bhagyank,
      result.overallScore,
      locale
    );
  }, [result, isInputReady, isQuotaExceeded, isSamePerson, primaryName, primaryDob, partnerName, partnerDob, locale]);

  function handleSelectPrimaryProfile(profileId: string) {
    setSelectedProfileId(profileId);
    if (profileId === "custom") {
      onPrimarySelect("", "");
    } else {
      const found = profiles.find((p) => p.id === profileId);
      if (found) {
        onPrimarySelect(found.fullName || found.label, found.dob);
      }
    }
  }

  function handleSelectPartnerProfile(profileId: string) {
    setSelectedPartnerProfileId(profileId);
    if (profileId === "custom") {
      onPartnerNameChange("");
      onPartnerDobChange("");
    } else {
      const found = profiles.find((p) => p.id === profileId);
      if (found) {
        onPartnerNameChange(found.fullName || found.label);
        onPartnerDobChange(found.dob);
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Panoramic Page Banner for Relationship Compatibility */}
      <div className="relative overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#0E1014] shadow-2xl">
        <div className="relative min-h-[170px] sm:h-56 md:h-64 w-full">
          <img
            src="/banners/banner-compatibility.webp"
            alt="Relationship Compatibility"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08090B]/95 via-[#08090B]/60 to-transparent sm:via-[#08090B]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-[#08090B]/20 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 md:p-10">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-medium tracking-[0.24em] uppercase text-gold-400">
                9×9 Vedic Matrix
              </span>
              <span className="text-white/20">/</span>
              <span className="text-xs text-sand-300/70 tracking-wide">
                Ashtakoota &amp; Guna Milan
              </span>
            </div>
            <h1 className="mt-1.5 text-xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
              {messages.compatibility.title}
            </h1>
            <p className="mt-1 max-w-xl text-xs sm:text-sm text-sand-300/80 leading-relaxed line-clamp-2 sm:line-clamp-none">
              Select who you want to calculate compatibility for (1st Person) and enter their partner or companion (2nd Person).
            </p>
          </div>
        </div>
      </div>

      <section className="ios-card rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Dual Profile Selection
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-sand-300/80">
              Select who you want to calculate compatibility for (1st Person) and enter their partner or companion (2nd Person).
            </p>
          </div>
        </div>

        {/* Quota Exceeded Block */}
        {isQuotaExceeded && (
          <div className="mt-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-center">
            <h3 className="text-sm font-bold text-amber-300">Free Inquiries Limit Reached</h3>
            <p className="mt-1 text-xs text-mist-200 max-w-md mx-auto">
              You have used your {freeLimit} free compatibility {freeLimit === 1 ? "inquiry" : "inquiries"}. To unlock {premiumLimit} detailed reports or unlimited calculations, please upgrade to Premium.
            </p>
            <div className="mt-3">
              <a
                href="mailto:support@cashngifts.in?subject=Upgrade%20to%20Premium%20-%20Divitech%20Jyotish"
                className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-5 py-2 text-xs font-semibold text-black shadow-md hover:bg-gold-300 transition tracking-wide"
              >
                Purchase Premium · Contact support@cashngifts.in
              </a>
            </div>
          </div>
        )}

        {/* Dual Profile Selectors */}
        <div className="mt-6 grid gap-6 md:grid-cols-2 border-t border-white/[0.06] pt-6">
          {/* 1st Profile (Primary / You / Family member from DB) */}
          <div className="rounded-2xl border border-white/[0.06] bg-[#0E1014]/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-0.5 text-[11px] font-medium text-gold-300">
                1st Person (Main Profile)
              </span>
              {profiles.length > 0 && (
                <span className="text-[11px] text-mist-400">
                  {profiles.length} saved in database
                </span>
              )}
            </div>

            {profiles.length > 0 ? (
              <div>
                <label className="block text-[11px] font-medium text-mist-400 mb-1">
                  Choose from your saved profiles:
                </label>
                <select
                  value={selectedProfileId}
                  onChange={(e) => handleSelectPrimaryProfile(e.target.value)}
                  className="ios-input w-full rounded-2xl px-4 py-2.5 text-xs font-medium"
                >
                  <option value="custom">-- Enter Custom / New Person --</option>
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#0E1014] text-white">
                      {p.label}: {p.fullName || "Unnamed"} ({p.dob})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-[11px] text-mist-400 italic">
                No saved profiles found in database. Enter name and date below:
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[11px] font-medium text-mist-400">Full Name</label>
                <input
                  type="text"
                  value={primaryName}
                  onChange={(e) => {
                    setSelectedProfileId("custom");
                    onPrimarySelect(e.target.value, primaryDob);
                  }}
                  placeholder="e.g. Your Name"
                  className="ios-input mt-1 w-full rounded-2xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-mist-400">Date of Birth</label>
                <input
                  type="date"
                  value={primaryDob}
                  onChange={(e) => {
                    setSelectedProfileId("custom");
                    onPrimarySelect(primaryName, e.target.value);
                  }}
                  className="ios-input mt-1 w-full rounded-2xl px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>
          </div>

          {/* 2nd Profile (Companion / Partner) */}
          <div className="rounded-2xl border border-white/[0.06] bg-[#0E1014]/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-0.5 text-[11px] font-medium text-sand-200">
                2nd Person (Companion / Partner)
              </span>
              {profiles.length > 0 && (
                <span className="text-[11px] text-mist-400">
                  {profiles.length} saved in database
                </span>
              )}
            </div>

            {profiles.length > 0 ? (
              <div>
                <label className="block text-[11px] font-medium text-mist-400 mb-1">
                  Choose from your saved profiles:
                </label>
                <select
                  value={selectedPartnerProfileId}
                  onChange={(e) => handleSelectPartnerProfile(e.target.value)}
                  className="ios-input w-full rounded-2xl px-4 py-2.5 text-xs font-medium"
                >
                  <option value="custom">-- Enter Custom / New Person --</option>
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#0E1014] text-white">
                      {p.label}: {p.fullName || "Unnamed"} ({p.dob})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-[11px] text-mist-400 italic">
                Enter companion details to calculate compatibility:
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[11px] font-medium text-mist-400">Partner Name</label>
                <input
                  type="text"
                  value={partnerName}
                  onChange={(e) => {
                    setSelectedPartnerProfileId("custom");
                    onPartnerNameChange(e.target.value);
                  }}
                  placeholder="e.g. Partner / Spouse Name"
                  className="ios-input mt-1 w-full rounded-2xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-mist-400">Date of Birth</label>
                <input
                  type="date"
                  value={partnerDob}
                  onChange={(e) => {
                    setSelectedPartnerProfileId("custom");
                    onPartnerDobChange(e.target.value);
                  }}
                  className="ios-input mt-1 w-full rounded-2xl px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>
            <p className="text-[11px] text-mist-400">
              Enter companion details to calculate their Vedic compatibility and wedding dates.
            </p>
          </div>
        </div>

        {/* Prompt when primary or partner DOB is empty */}
        {!isInputReady && !isQuotaExceeded && (
          <div className="mt-5 rounded-2xl border border-dashed border-ink-700/60 bg-obsidian/40 p-6 text-center">
            <p className="text-xs text-mist-300">
              {!primaryDob.trim()
                ? "Please enter or select Date of Birth for the 1st Person to begin compatibility calculation."
                : "Please select Date of Birth for the 2nd Person to view their compatibility report."}
            </p>
          </div>
        )}

        {error && isInputReady && (
          <p className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </p>
        )}

        {/* Warning when both 1st Person and 2nd Person are the same */}
        {isSamePerson && (
          <div className="mt-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-center space-y-1">
            <h3 className="text-sm font-semibold text-amber-200">Different Individuals Required</h3>
            <p className="text-xs text-mist-200 max-w-lg mx-auto leading-relaxed">
              Both fields cannot have the same person. You cannot calculate compatibility with the same person. Please select another person for the 2nd tab.
            </p>
          </div>
        )}

        {/* Prompt when not logged in */}
        {isInputReady && !isSamePerson && !isLoggedIn && (
          <div className="mt-5 rounded-2xl border border-royal-500/40 bg-royal-500/10 p-6 text-center">
            <h3 className="text-sm font-bold text-skysoft">Sign In to View Compatibility Analysis</h3>
            <p className="mt-1 text-xs text-mist-200 max-w-md mx-auto">
              Please sign in with your Google account to reveal Vedic & Chaldean compatibility scores, detailed partner analysis, and wedding date recommendations.
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-2 rounded-full bg-royal-500 px-6 py-2.5 text-xs font-semibold text-white shadow-lg shadow-royal-500/25 hover:bg-royal-600 transition"
              >
                Sign In with Google
              </button>
            </div>
          </div>
        )}

        {result && isInputReady && !isSamePerson && isLoggedIn && !isQuotaExceeded && (
          <>
            {/* Core Score Grid */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
              <div className="ios-card-light flex flex-col justify-between rounded-[24px] p-5 text-center">
                <p className="text-xs font-semibold text-ink-700">
                  {messages.compatibility.overallScore}
                </p>
                <p className="mt-2 text-5xl font-bold tracking-[-0.04em] tabular-nums text-obsidian">
                  {result.overallScore}
                </p>
                <span className="mx-auto mt-2 inline-flex rounded-full bg-royal-500 px-3 py-0.5 text-[11px] font-semibold text-mist-50">
                  {result.band}
                </span>
              </div>

              <div className="rounded-[24px] border border-ink-700/45 bg-obsidian/75 p-5 text-center">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.mulankPair}
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-mist-50">
                  {result.mulankScore}
                </p>
                <p className="mt-2 font-mono text-xs text-skysoft">
                  {result.personA.mulank} ↔ {result.personB.mulank}
                </p>
              </div>

              <div className="rounded-[24px] border border-ink-700/45 bg-obsidian/75 p-5 text-center">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.bhagyankPair}
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-mist-50">
                  {result.bhagyankScore}
                </p>
                <p className="mt-2 font-mono text-xs text-skysoft">
                  {result.personA.bhagyank} ↔ {result.personB.bhagyank}
                </p>
              </div>

              <div className="rounded-[24px] border border-ink-700/45 bg-obsidian/75 p-5 text-center">
                <p className="text-xs text-mist-400">
                  {messages.compatibility.crossPair}
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-mist-50">
                  {Math.round((result.crossABScore + result.crossBAScore) / 2)}
                </p>
                <p className="mt-2 font-mono text-xs text-skysoft">
                  {result.crossABScore} / {result.crossBAScore}
                </p>
              </div>
            </div>

            {/* Plain-Language Comprehensive Analysis Sections */}
            {deepAnalysis && (
              <div className="mt-8 space-y-6 border-t border-ink-800/80 pt-6">
                {/* 1. Takeaway & Dynamic */}
                <div className="rounded-2xl border border-ink-700/60 bg-ink-950/70 p-5 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-royal-500/20 text-xs font-bold text-skysoft">
                      1
                    </span>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-skysoft">
                      Summary &amp; Relationship Dynamic
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-mist-100 font-medium">
                    {deepAnalysis.takeaway}
                  </p>
                  <p className="text-xs leading-relaxed text-mist-300">
                    {deepAnalysis.compatibilityDynamic}
                  </p>
                </div>

                {/* 2. Charts & Names Compatibility */}
                <div className="rounded-2xl border border-ink-700/60 bg-ink-950/70 p-5 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-royal-500/20 text-xs font-bold text-skysoft">
                      2
                    </span>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-skysoft">
                      Why Your Numbers &amp; Personalities Work Together
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-mist-200">
                    {deepAnalysis.whyChartsAndSurnamesComplement}
                  </p>
                </div>

                {/* 3. Combined Lo Shu Grid Overview */}
                <div className="rounded-2xl border border-ink-700/60 bg-ink-950/70 p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-royal-500/20 text-xs font-bold text-skysoft">
                      3
                    </span>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-skysoft">
                      Combined Strengths (Lo Shu Grid)
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-ink-800 bg-obsidian/60 p-4">
                      <h4 className="text-xs font-semibold text-mist-100 mb-2">Key Areas Where You Connect</h4>
                      <ul className="space-y-2 text-xs text-mist-300">
                        {deepAnalysis.combinedLoShuOverview.jointStrengths.map((s, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-emerald-400 font-bold mt-0.5">✓</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-ink-800 bg-obsidian/60 p-4">
                      <h4 className="text-xs font-semibold text-mist-100 mb-2">Numbers in Your Union</h4>
                      <div className="flex items-center gap-2 text-xs text-mist-300">
                        <span className="font-semibold text-skysoft">{primaryName || "1st Person"}:</span>
                        <span className="font-mono text-mist-100">[{deepAnalysis.combinedLoShuOverview.personAPresence.join(", ")}]</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-mist-300 mt-1">
                        <span className="font-semibold text-skysoft">{partnerName || "2nd Person"}:</span>
                        <span className="font-mono text-mist-100">[{deepAnalysis.combinedLoShuOverview.personBPresence.join(", ")}]</span>
                      </div>
                      <p className="text-[11px] text-mist-400 mt-2">
                        {deepAnalysis.combinedLoShuOverview.missingCombined.length > 0
                          ? `Missing numbers: ${deepAnalysis.combinedLoShuOverview.missingCombined.join(", ")} (easy to balance with simple daily habits)`
                          : "Full coverage across all 9 grid numbers!"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 4. Best Wedding Years, Months & Dates */}
                <div className="rounded-2xl border border-royal-500/30 bg-royal-500/[0.04] p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-royal-500 text-xs font-bold text-white">
                      4
                    </span>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-skysoft">
                      Best Wedding Years, Months &amp; Dates (Bengali Panjika &amp; Numerology)
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl border border-ink-800 bg-obsidian/80 p-3.5">
                      <span className="text-[11px] uppercase tracking-wider text-mist-400 font-semibold">Recommended Years</span>
                      <p className="text-lg font-bold text-mist-50 mt-1 font-mono">
                        {deepAnalysis.bestWeddingTiming.years.join(" · ")}
                      </p>
                    </div>

                    <div className="rounded-xl border border-ink-800 bg-obsidian/80 p-3.5">
                      <span className="text-[11px] uppercase tracking-wider text-mist-400 font-semibold">Harmonious Calendar Dates</span>
                      <p className="text-sm font-semibold text-skysoft mt-1 font-mono">
                        {deepAnalysis.bestWeddingTiming.auspiciousDates.map(d => `${d}th`).join(", ")}
                      </p>
                    </div>

                    <div className="rounded-xl border border-ink-800 bg-obsidian/80 p-3.5">
                      <span className="text-[11px] uppercase tracking-wider text-mist-400 font-semibold">Auspicious Months</span>
                      <p className="text-xs text-mist-200 mt-1">
                        Agrahayan, Magh, Falgun, Boishakh
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-ink-800 bg-obsidian/60 p-4">
                    <h4 className="text-xs font-bold text-mist-100 mb-1">Traditional Panjika Advice</h4>
                    <p className="text-xs leading-relaxed text-mist-300">
                      {deepAnalysis.bestWeddingTiming.panjikaNotes}
                    </p>
                  </div>
                </div>

                {/* 5. Positives, Negatives & Remedies */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Positives */}
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.04] p-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3">
                      Main Strengths
                    </h4>
                    <ul className="space-y-2 text-xs text-mist-200">
                      {deepAnalysis.positives.map((p, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-400 font-bold">✓</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Negatives */}
                  <div className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.04] p-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-3">
                      Things to Be Careful About
                    </h4>
                    <ul className="space-y-2 text-xs text-mist-200">
                      {deepAnalysis.negatives.map((n, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-rose-400 font-bold">!</span>
                          <span>{n}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Remedies (Simple & Helpful) */}
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.04] p-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
                    Simple Remedies for Harmony &amp; Good Luck
                  </h4>
                  <p className="text-[11px] text-mist-400 mb-3">
                    Easy, everyday habits to keep positive energy and warmth in your relationship:
                  </p>
                  <ul className="space-y-2 text-xs text-mist-200">
                    {deepAnalysis.remedies.map((r, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">✦</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <TraceTable
              steps={result.trace}
              title={messages.results.traceTitle}
              showLabel={messages.results.showTrace}
              hideLabel={messages.results.hideTrace}
            />
          </>
        )}
      </section>

      {/* Rounded 9×9 Matrix */}
      <section className="ios-card rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-mist-50">
            {messages.compatibility.matrixTitle}
          </h3>
          <div className="flex items-center gap-3 text-[11px] text-mist-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-royal-500" />
              Mulank
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-skysoft" />
              Bhagyank
            </span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] border-separate border-spacing-1.5 text-center font-mono text-xs">
            <thead>
              <tr>
                <th className="p-1.5 text-[11px] font-normal text-mist-400">
                  A \ B
                </th>
                {DIGITS.map((col) => (
                  <th key={col} className="p-1.5 text-xs font-semibold text-skysoft">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DIGITS.map((row) => (
                <tr key={row}>
                  <th className="p-1.5 text-xs font-semibold text-skysoft">
                    {row}
                  </th>
                  {DIGITS.map((col) => {
                    const score =
                      rulePack.compatibilityMatrix[String(row)]?.[String(col)] ??
                      0;
                    const isMulankHit =
                      result?.personA.mulank === row &&
                      result?.personB.mulank === col;
                    const isBhagyankHit =
                      result?.personA.bhagyank === row &&
                      result?.personB.bhagyank === col;

                    const bg = isMulankHit
                      ? "bg-royal-500 text-mist-50 font-bold shadow-md"
                      : score >= 85
                        ? "bg-royal-500/25 text-mist-50"
                        : score >= 75
                          ? "bg-royal-500/12 text-mist-200"
                          : score >= 58
                            ? "bg-ink-900 text-mist-200"
                            : "bg-obsidian/80 text-mist-400/75";

                    return (
                      <td
                        key={`${row}-${col}`}
                        className={`rounded-xl py-2 tabular-nums transition ${bg} ${
                          isBhagyankHit && !isMulankHit
                            ? "font-bold text-skysoft ring-2 ring-inset ring-skysoft"
                            : ""
                        }`}
                        title={`(${row}, ${col}) = ${score}/100`}
                      >
                        {score}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
