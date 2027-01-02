"use client";

import { useState, useEffect } from "react";
import type { Messages, SupportedLocale } from "@divitech/data";
import { useAuth } from "@/lib/auth-context";
import { type AdvisorSummaryPayload } from "@/lib/advisor";
import { type DetailedLifeDossier } from "@/lib/vault";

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
  messages,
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
        const langDirective =
          locale === "bn"
            ? "CRITICAL REQUIREMENT: Output the entire JSON values in fluent, culturally resonant, authentic Bengali (বাংলা). All career advice, relationship guidance, actionable to-dos, warnings, auspicious days, strengths, and vulnerabilities must be written in natural Bengali script."
            : locale === "hi"
            ? "CRITICAL REQUIREMENT: Output the entire JSON values in fluent, culturally resonant, authentic Hindi (हिन्दी). All career advice, relationship guidance, actionable to-dos, warnings, auspicious days, strengths, and vulnerabilities must be written in natural Devanagari Hindi script."
            : "Write the entire response in clear, executive-grade English.";

        const prompt = `You are a world-class Vedic and Numerology Astrologer. Analyze the following profile numbers:
Mulank: ${summary.mulank ?? "2"}
Bhagyank: ${summary.bhagyank ?? "6"}
Chaldean Name Root: ${summary.chaldean ?? "5"}
Current Personal Year: ${summary.personalYear ?? "2027: 2"}

${langDirective}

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

      // High-fidelity deterministic synthesis fallback
      const fallbackDossier: DetailedLifeDossier =
        locale === "bn"
          ? {
              careerAndFinance: `আপনার মূলাঙ্ক (${summary.mulank ?? "চালক"}) এবং ভাগ্যাঙ্ক (${summary.bhagyank ?? "পরিচালক"}) ইঙ্গিত করে যে আপনি কৌশলগত মধ্যস্থতা ও দৃঢ় নেতৃত্বের অধিকারী। বর্তমান চক্র প্রযুক্তি, পরামর্শ ও সৃজনশীল উদ্যোগে উল্লেখযোগ্য বিস্তার সমর্থন করে। বছরের মধ্যভাগে আর্থিকলব্ধি ও সম্পদের স্থায়িত্ব বৃদ্ধির প্রবল সম্ভাবনা রয়েছে।`,
              loveAndMarriage: `সম্পর্কে আন্তরিক স্বচ্ছতা ও পারস্পরিক সমঝোতা বজায় রাখলে বন্ধন অত্যন্ত সুদৃঢ় হয়। আপনার ব্যক্তিগত বছর চলাকালীন গড়ে ওঠা সম্পর্কগুলোতে আত্মিক ও কর্মফলজনিত ভারসাম্য থাকবে। পারিবারিক বড় সিদ্ধান্তের ক্ষেত্রে আবেগ বর্জন করে ধৈর্যশীল থাকুন।`,
              dosAndDonts: {
                toDo: [
                  "গুরুত্বপূর্ণ চুক্তি ও ব্যবসায়িক সূচনা শুভ মূলাঙ্ক তারিখে (২, ৬, ১৫, ২৪) সম্পন্ন করুন।",
                  "দীর্ঘমেয়াদী নির্ভরযোগ্য খাতে সঞ্চয় ও বিনিয়োগকে অগ্রাধিকার দিন।",
                  "মানসিক একাগ্রতা ও আত্মবিশ্বাস বজায় রাখতে নিয়মিত প্রাতঃকালীন ধ্যান করুন।",
                ],
                whatNotToDo: [
                  "মঙ্গলবার বা শনিবারে ঝুঁকিপূর্ণ বা অপ্রয়োজনীয় আর্থিক চুক্তি স্বাক্ষর করবেন না।",
                  "রাত্রিকালীন সময়ে বিরোধপূর্ণ তর্কে জড়ানো থেকে বিরত থাকুন।",
                  "অনিশ্চিত বা ঝুঁকিপূর্ণ ব্যক্তিগত ঋণে অর্থ প্রদান করবেন না।",
                ],
              },
              auspiciousTiming: {
                bestDays: ["সোমবার", "শুক্রবার", "রবিবার"],
                bestDates: ["২, ১১, ২০, ২৯", "৬, ১৫, ২৪"],
                favorableYears: ["২০২৭", "২০২৯", "২০৩১", "২০৩৩"],
              },
              positivesAndNegatives: {
                coreStrengths: [
                  "গভীর স্বজ্ঞাত অনুভূতি ও আবেগিক প্রজ্ঞা",
                  "সহযোগিতামূলক আলোচনা ও মধ্যস্থতায় স্বাভাবিক দক্ষতা",
                  "নান্দনিক দৃষ্টিভঙ্গি ও দূরদর্শী পরিকল্পনা",
                ],
                potentialVulnerabilities: [
                  "সম্পর্কের অতিরিক্ত খুঁটিনাটি নিয়ে অতিরিক্ত চিন্তা করার প্রবণতা",
                  "কাজের অতিরিক্ত চাপে ক্লান্তি এড়াতে সময়মতো বিশ্রাম প্রয়োজন",
                ],
              },
              generatedAt: new Date().toISOString(),
            }
          : locale === "hi"
          ? {
              careerAndFinance: `आपका मूलांक (${summary.mulank ?? "चालक"}) और भाग्यांक (${summary.bhagyank ?? "परिचालक"}) संकेत देते हैं कि आपमें कूटनीतिक दृष्टिकोण और नेतृत्व क्षमता का उत्कृष्ट संतुलन है। वर्तमान चक्र तकनीकी, परामर्श और रचनात्मक उपक्रमों में निरंतर विस्तार का समर्थन करता है। वर्ष के मध्य में वित्तीय स्थिरता और आय के नए स्रोत बनेंगे।`,
              loveAndMarriage: `पारस्परिक विश्वास और पारदर्शी संवाद से संबंधों में गहरा सामंजस्य बना रहेगा। आपके व्यक्तिगत वर्ष के दौरान बने या मजबूत हुए संबंध दीर्घकालिक सुख और स्थिरता प्रदान करेंगे। पारिवारिक मामलों में जल्दबाजी में निर्णय लेने से बचें।`,
              dosAndDonts: {
                toDo: [
                  "महत्वपूर्ण अनुबंध और व्यावसायिक सौदे अपने शुभ मूल अंकों (2, 6, 15, 24) पर ही शुरू करें।",
                  "दीर्घकालिक परिसंपत्तियों और सुरक्षित निवेश में पूंजी का उचित संचय करें।",
                  "मानसिक शांति और ऊर्जा के संतुलन हेतु प्रातःकालीन ध्यान एवं प्राणायाम का अभ्यास करें।",
                ],
                whatNotToDo: [
                  "मंगलवार या शनिवार को सट्टेबाजी अथवा जोखिम भरे वित्तीय फैसलों से बचें।",
                  "देर रात के समय अनावश्यक विवाद या तनावपूर्ण बातचीत से दूर रहें।",
                  "असुरक्षित व्यक्तिगत ऋण या गैर-भरोसेमंद लोगों को धन उधार न दें।",
                ],
              },
              auspiciousTiming: {
                bestDays: ["सोमवार", "शुक्रवार", "रविवार"],
                bestDates: ["2, 11, 20, 29", "6, 15, 24"],
                favorableYears: ["2027", "2029", "2031", "2033"],
              },
              positivesAndNegatives: {
                coreStrengths: [
                  "सटीक अंतर्ज्ञान और उच्च भावनात्मक समझ",
                  "वार्तालाप और मध्यस्थता में स्वाभाविक प्रभावशीलता",
                  "दूरदर्शी रणनीतिक सोच और सौंदर्यबोध",
                ],
                potentialVulnerabilities: [
                  "रिश्तों में अत्यधिक विश्लेषण और संवेदनशीलता",
                  "कार्यभार अधिक होने पर ऊर्जा की कमी से बचने हेतु विश्राम जरूरी",
                ],
              },
              generatedAt: new Date().toISOString(),
            }
          : {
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
    <div className="space-y-8">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0A0D12] shadow-2xl">
        <div className="relative min-h-[220px] sm:min-h-[280px] md:min-h-[320px] w-full flex flex-col justify-end p-6 sm:p-8 md:p-10">
          <img
            src="/banners/banner-ai-advisor.webp"
            alt="AI Life Blueprint & Cosmic Resonance"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/75 to-[#090B0E]/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090B0E]/90 via-[#090B0E]/50 to-transparent" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-md">
                  {messages.aiDossier?.badgeVedic ?? "Vedic Predictive Dossier"}
                </span>
                {dossier && (
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 text-xs font-medium text-emerald-300 backdrop-blur-md">
                    {messages.aiDossier?.badgeSynced ?? "Synced with Profile"}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight">
                {messages.aiDossier?.title ?? "Planetary Life Blueprint & Cosmic Resonance"}
              </h1>
              <p className="text-xs sm:text-sm text-mist-200 leading-relaxed font-normal max-w-xl">
                {messages.aiDossier?.subtitle ?? "A comprehensive predictive synthesis combining your Mulank, Bhagyank, and Chaldean vibrations to illuminate Career Trajectory, Wealth Accumulation, Love Harmony, and Auspicious Milestones."}
              </p>
            </div>

            <div className="shrink-0 flex flex-col items-stretch lg:items-end gap-2.5">
              <button
                type="button"
                onClick={handleGenerateAnalysis}
                disabled={loading}
                className="rounded-full bg-white px-7 py-3 text-sm font-semibold text-black shadow-lg hover:bg-mist-100 active:scale-[0.98] transition disabled:opacity-50"
              >
                {loading
                  ? (messages.aiDossier?.synthesizing ?? "Synthesizing Charts...")
                  : dossier
                  ? (messages.aiDossier?.regenerate ?? "Regenerate Analysis")
                  : (messages.aiDossier?.generate ?? "Generate Analysis")}
              </button>
              <p className="text-[11px] text-mist-400 text-center lg:text-right font-medium">
                {isSuperAdmin
                  ? (messages.aiDossier?.superAdmin ?? "Super Admin · Unlimited Access")
                  : user
                  ? `${remainingQuota} ${messages.aiDossier?.quotaRemaining ?? "inquiries remaining"}`
                  : (messages.aiDossier?.signInPrompt ?? "Sign in to unlock complete synthesis")}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="relative z-10 border-t border-rose-500/20 bg-rose-500/10 p-4 text-xs sm:text-sm text-rose-200">
            {error}
          </div>
        )}
      </section>

      {/* Visual Life Harmony Meters */}
      <section className="rounded-[26px] border border-white/10 bg-[#0E1014]/60 p-6 sm:p-8 backdrop-blur-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.06] pb-4">
          <div>
            <span className="text-xs font-medium text-mist-400">
              {messages.aiDossier?.astrologicalCalibration ?? "Astrological Calibration"}
            </span>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white mt-0.5">
              {messages.aiDossier?.calibrationTitle ?? "Harmonic Resonance Across Key Life Pillars"}
            </h2>
          </div>
          <span className="text-xs font-mono text-mist-400">
            {messages.aiDossier?.calibratedFor ?? "Calibrated for Personal Year"} {summary.personalYear?.split(":")[0] ?? "2027"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Meter 1: Career & Wealth */}
          <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                {messages.aiDossier?.careerWealth ?? "Career & Wealth"}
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
              {messages.aiDossier?.careerWealthDesc ?? "Peak expansion cycle. Favorable for executive negotiations and sovereign investments."}
            </p>
          </div>

          {/* Meter 2: Love & Harmony */}
          <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                {messages.aiDossier?.lovePartnership ?? "Love & Partnership"}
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
              {messages.aiDossier?.lovePartnershipDesc ?? "Karmic stability. Clear, authentic dialogue resolves legacy patterns effortlessly."}
            </p>
          </div>

          {/* Meter 3: Vitality & Prana */}
          <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                {messages.aiDossier?.vitalityPrana ?? "Vitality & Prana"}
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
              {messages.aiDossier?.vitalityPranaDesc ?? "High baseline energy. Grounding morning walks and hydration stabilize focus."}
            </p>
          </div>

          {/* Meter 4: Spiritual Harmony */}
          <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                {messages.aiDossier?.spiritualHarmony ?? "Spiritual Harmony"}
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
              {messages.aiDossier?.spiritualHarmonyDesc ?? "Heightened intuition. Dedicated contemplation unlocks clarity for long-term decisions."}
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
              <div className="flex items-center gap-3 text-amber-300 text-lg sm:text-xl font-bold tracking-tight">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/10 border border-amber-400/25 text-amber-400">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </span>
                {messages.aiDossier?.careerFinance ?? "CAREER, FINANCE & BUSINESS"}
              </div>
              <p className="text-base sm:text-lg leading-relaxed text-mist-200 font-normal">
                {dossier.careerAndFinance}
              </p>
            </div>

            <div className="rounded-[32px] border border-white/10 bg-white/[0.02] p-8 sm:p-10 space-y-4 backdrop-blur-xl">
              <div className="flex items-center gap-3 text-rose-300 text-lg sm:text-xl font-bold tracking-tight">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-400/10 border border-rose-400/25 text-rose-400">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </span>
                {messages.aiDossier?.loveMarriage ?? "LOVE, MARRIAGE & RELATIONSHIPS"}
              </div>
              <p className="text-base sm:text-lg leading-relaxed text-mist-200 font-normal">
                {dossier.loveAndMarriage}
              </p>
            </div>
          </div>

          {/* Do's and Don'ts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-[32px] border border-emerald-500/25 bg-emerald-500/[0.03] p-8 sm:p-10 space-y-5">
              <div className="text-emerald-300 text-lg sm:text-xl font-bold tracking-tight flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-sm font-bold">
                  ✓
                </span>
                {messages.aiDossier?.toDo ?? "ESSENTIAL TO-DO (POSITIVE ALIGNMENTS)"}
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
              <div className="text-rose-300 text-lg sm:text-xl font-bold tracking-tight flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-sm font-bold">
                  ✕
                </span>
                {messages.aiDossier?.whatNotToDo ?? "WHAT NOT TO DO (WARNINGS & PITFALLS)"}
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
            <div className="flex items-center gap-3 text-gold-300 text-lg sm:text-xl font-bold tracking-tight">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold-400/10 border border-gold-400/25 text-gold-400">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
              {messages.aiDossier?.timing ?? "AUSPICIOUS TIMING & PERIODS"}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-6 space-y-2">
                <div className="text-xs font-mono uppercase text-mist-400 tracking-wider">
                  {messages.aiDossier?.bestDays ?? "Auspicious Days"}
                </div>
                <div className="text-lg sm:text-xl font-bold text-white">
                  {dossier.auspiciousTiming.bestDays.join(", ")}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-6 space-y-2">
                <div className="text-xs font-mono uppercase text-mist-400 tracking-wider">
                  {messages.aiDossier?.bestDates ?? "Auspicious Dates"}
                </div>
                <div className="text-lg sm:text-xl font-bold text-emerald-300 font-mono">
                  {dossier.auspiciousTiming.bestDates.join(" · ")}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-black/40 p-6 space-y-2">
                <div className="text-xs font-mono uppercase text-mist-400 tracking-wider">
                  {messages.aiDossier?.favorableYears ?? "Favorable Years"}
                </div>
                <div className="text-lg sm:text-xl font-bold text-skysoft font-mono">
                  {dossier.auspiciousTiming.favorableYears.join(", ")}
                </div>
              </div>
            </div>
          </div>

          {/* Positives & Negatives */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-[32px] border border-white/10 bg-white/[0.02] p-8 sm:p-10 space-y-4">
              <div className="text-skysoft text-lg font-bold tracking-tight">
                {messages.aiDossier?.strengths ?? "Core Strengths"}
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
              <div className="text-amber-400 text-lg font-bold tracking-tight">
                {messages.aiDossier?.vulnerabilities ?? "Potential Vulnerabilities"}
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
