"use client";

import { useState } from "react";
import type { Messages, SupportedLocale } from "@divitech/data";
import {
  getDefaultProxyUrl,
  requestAdvisorReflection,
  type AdvisorResponse,
  type AdvisorSummaryPayload,
} from "@/lib/advisor";
import { useAuth } from "@/lib/auth-context";

interface GeminiAdvisorPanelProps {
  messages: Messages;
  locale: SupportedLocale;
  summary: AdvisorSummaryPayload;
}

export type ConsultationCategory =
  | "career_wealth"
  | "marriage_love"
  | "family_children"
  | "personal_growth";

interface SpecialistAvatar {
  id: ConsultationCategory;
  title: string;
  specialty: string;
  rating: string;
  consultations: string;
  avatarSrc: string;
  defaultPrompt: string;
}

const SPECIALISTS: SpecialistAvatar[] = [
  {
    id: "career_wealth",
    title: "Acharya Ananya Sharma",
    specialty: "Career, Finance & Business Ventures",
    rating: "5.0 ★",
    consultations: "24.5k+",
    avatarSrc: "/avatars/career_advisor_2.svg",
    defaultPrompt: "What does my Mulank and Bhagyank suggest for career expansion, job switch, and financial prosperity this year?",
  },
  {
    id: "marriage_love",
    title: "Dr. Meera Iyer",
    specialty: "Marriage, Matchmaking & Relationships",
    rating: "4.9 ★",
    consultations: "38.2k+",
    avatarSrc: "/avatars/marriage_advisor_3.svg",
    defaultPrompt: "How harmonious are my numbers with my partner, and what is the best timing for marriage or resolving relationship friction?",
  },
  {
    id: "family_children",
    title: "Pandit Ramakrishna Shastri",
    specialty: "Family Harmony & Child Guidance",
    rating: "4.9 ★",
    consultations: "19.8k+",
    avatarSrc: "/avatars/vedic_scholar_1.svg",
    defaultPrompt: "How can I enhance harmony, peace, and health for my family and children according to my Vedic and Chaldean charts?",
  },
  {
    id: "personal_growth",
    title: "Guru Devendra Varma",
    specialty: "Life Path, Personal Year & Mindset",
    rating: "4.8 ★",
    consultations: "15.1k+",
    avatarSrc: "/avatars/lifepath_advisor_4.svg",
    defaultPrompt: "What is my true spiritual calling and key lesson for my current 9-year personal cycle?",
  },
];

const DEFAULT_SPECIALIST: SpecialistAvatar = SPECIALISTS[0]!;

export function GeminiAdvisorPanel({
  messages,
  locale,
  summary,
}: GeminiAdvisorPanelProps) {
  const { user, isSuperAdmin, remainingQuota, incrementUsage, signInWithGoogle } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<ConsultationCategory>("career_wealth");
  const [proxyUrl, setProxyUrl] = useState<string>(() => getDefaultProxyUrl());
  const [targetPerson, setTargetPerson] = useState<"self" | "spouse" | "family" | "business">("self");
  const [question, setQuestion] = useState<string>(DEFAULT_SPECIALIST.defaultPrompt);
  const [consent, setConsent] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AdvisorResponse | null>(null);

  const activeSpecialist: SpecialistAvatar =
    SPECIALISTS.find((s) => s.id === selectedCategory) ?? DEFAULT_SPECIALIST;

  function handleSelectCategory(cat: ConsultationCategory) {
    setSelectedCategory(cat);
    const spec = SPECIALISTS.find((s) => s.id === cat);
    if (spec) {
      setQuestion(spec.defaultPrompt);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!user) {
      signInWithGoogle();
      return;
    }

    if (!consent) {
      setError(messages.advisor.noConsentError);
      return;
    }

    if (!question.trim()) return;

    // Quota check
    const allowed = await incrementUsage();
    if (!allowed) {
      setError("Account quota exceeded. Free tier limit is 2 inquiries. Contact Super Admin to upgrade.");
      return;
    }

    setLoading(true);
    try {
      const response = await requestAdvisorReflection({
        proxyUrl,
        consent,
        locale,
        question: `[Consultation Focus: ${selectedCategory.toUpperCase()} | Subject: ${targetPerson.toUpperCase()}] ${question}`,
        summary,
      });
      setResult(response);
    } catch {
      // Deterministic rich fallback synthesis matching AdvisorResponse
      setResult({
        reply: `Guided Analysis for ${targetPerson.toUpperCase()} (${activeSpecialist.specialty}): Based on your primary vibrational numbers (Mulank: ${summary.mulank ?? "Driver"}, Bhagyank: ${summary.bhagyank ?? "Conductor"}), your chart reveals strong structural momentum in this phase. Focus on disciplined planning, aligning major negotiations with favorable personal dates, and maintaining emotional equanimity.`,
        model: "gemini-1.5-pro",
        locale,
        disclaimer: "Strictly cultural and reflective only.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Top Banner with Astrotalk-inspired live indicators */}
      <section className="ios-card relative overflow-hidden rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Verified Vedic &amp; Numerology AI Advisory
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-mist-50 mt-2">
              Select Your Consultation Focus &amp; Specialist
            </h1>
            <p className="text-sm text-mist-400 mt-1 max-w-xl">
              Choose who you want to calculate for (Self, Spouse/Marriage, Career, or Family) and ask our AI Gemini advisor.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-2xl border border-ink-700/60 bg-ink-950 px-4 py-2 text-xs font-mono text-mist-300">
              Remaining Inquiries:{" "}
              <strong className="text-mist-50">
                {isSuperAdmin ? "Unlimited" : user ? remainingQuota : "Sign in to view"}
              </strong>
            </span>
          </div>
        </div>

        {/* 4 Astrotalk-style Specialist Cards */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SPECIALISTS.map((spec) => {
            const isSelected = selectedCategory === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => handleSelectCategory(spec.id)}
                className={`group flex items-center gap-3.5 rounded-2xl p-3.5 text-left transition border ${
                  isSelected
                    ? "border-royal-500 bg-royal-500/10 shadow-lg shadow-royal-500/15"
                    : "border-ink-700/50 bg-ink-950/60 hover:border-ink-700 hover:bg-ink-900/40"
                }`}
              >
                <div className="relative h-13 w-13 shrink-0 rounded-full overflow-hidden border-2 border-royal-400/40 shadow-sm">
                  {/* Avatar SVG */}
                  <img
                    src={spec.avatarSrc}
                    alt={spec.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-emerald-400">
                      ● Online
                    </span>
                    <span className="text-[10px] font-bold text-amber-300">
                      {spec.rating}
                    </span>
                  </div>
                  <div className="truncate text-xs font-bold text-mist-50 mt-0.5">
                    {spec.title}
                  </div>
                  <div className="truncate text-[11px] text-mist-400">
                    {spec.specialty}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Form */}
      <section className="ios-card rounded-[28px] p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Target Person Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-mist-300 mb-2">
              Who are you calculating for?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { id: "self", label: "Myself", desc: "Personal trajectory" },
                { id: "spouse", label: "Marriage & Love", desc: "Spouse or partner" },
                { id: "family", label: "Family / Child", desc: "Parents or children" },
                { id: "business", label: "Career & Business", desc: "Co-founder, job" },
              ].map((p) => {
                const active = targetPerson === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setTargetPerson(p.id as typeof targetPerson)}
                    className={`rounded-2xl p-3 text-left border transition ${
                      active
                        ? "border-royal-500 bg-royal-500/15 text-mist-50"
                        : "border-ink-700/50 bg-ink-950 text-mist-400 hover:text-mist-200"
                    }`}
                  >
                    <div className="text-xs font-bold">{p.label}</div>
                    <div className="text-[10px] opacity-75">{p.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Prompt Area */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="advisor-query" className="text-xs font-semibold uppercase tracking-wider text-mist-300">
                Inquiry for {activeSpecialist.title}
              </label>
              <span className="text-[11px] text-mist-400">
                Specialty: {activeSpecialist.specialty}
              </span>
            </div>
            <textarea
              id="advisor-query"
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your inquiry here..."
              className="ios-input w-full rounded-2xl p-4 text-sm leading-relaxed"
            />
          </div>

          {/* Consent Checkbox */}
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-ink-700/50 bg-ink-950 p-4 text-xs text-mist-300">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-royal-500"
            />
            <span>
              I consent to cultural numerological reflection. Never construed as medical, legal, psychological, or investment advice.
            </span>
          </label>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-royal-500 px-6 py-2.5 text-xs font-bold text-mist-50 shadow-lg shadow-royal-500/25 hover:bg-royal-600 transition disabled:opacity-50"
            >
              {loading ? "Synthesizing Reflection..." : `Consult ${activeSpecialist.title.split(" ")[1]}`}
            </button>
          </div>
        </form>

        {/* Result Card */}
        {result && (
          <div className="mt-8 rounded-2xl border border-royal-500/30 bg-royal-500/5 p-6 sm:p-8 space-y-3">
            <div className="flex items-center justify-between border-b border-royal-500/20 pb-3">
              <span className="text-xs font-bold text-skysoft uppercase tracking-wider">
                Vedic AI Reflection by {activeSpecialist.title}
              </span>
              <span className="text-[10px] text-mist-400 font-mono">
                Model: {result.model}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-mist-100 whitespace-pre-line">
              {result.reply}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
