"use client";

import React, { useState, useEffect } from "react";
import { generateStandaloneReport, type StandaloneReportResult } from "@divitech/numerology";
import type { Messages, SupportedLocale } from "@divitech/data";
import { useAuth } from "@/lib/auth-context";
import {
  loadUserMembers,
  saveUserMembers,
  deleteUserMember,
  RELATION_LABELS,
  type MemberProfile,
  type MemberRelation,
} from "@/lib/members";
import {
  requestDeepGeminiAnalysis,
  type DeepGeminiDossier,
} from "@/lib/gemini-dossier";

interface ExecutiveReportViewProps {
  locale?: SupportedLocale;
  messages?: Messages;
  currentFullName?: string;
  currentDob?: string;
  currentRelation?: string;
}

export function ExecutiveReportView({
  locale = "en",
  messages,
  currentFullName = "",
  currentDob = "",
  currentRelation = "Self",
}: ExecutiveReportViewProps) {
  const { user, remainingQuota, incrementUsage, signInWithGoogle, isSuperAdmin } = useAuth();

  const [members, setMembers] = useState<MemberProfile[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string>("current_active");
  const [isAddingMember, setIsAddingMember] = useState<boolean>(false);

  // New member inputs
  const [newFullName, setNewFullName] = useState<string>("");
  const [newDob, setNewDob] = useState<string>("");
  const [newRelation, setNewRelation] = useState<MemberRelation>("self");
  const [newNotes, setNewNotes] = useState<string>("");

  // Analysis & Gemini State
  const [geminiDossier, setGeminiDossier] = useState<DeepGeminiDossier | null>(null);
  const [isLoadingGemini, setIsLoadingGemini] = useState<boolean>(false);
  const [quotaBlocked, setQuotaBlocked] = useState<boolean>(false);

  // Load member profiles and clean out any legacy demo profiles from localStorage
  useEffect(() => {
    let loaded = loadUserMembers(user?.uid);
    if (loaded.some((m) => m.fullName.toLowerCase().includes("aarav") || m.id === "mem_self_default")) {
      loaded = loaded.filter((m) => !m.fullName.toLowerCase().includes("aarav") && m.id !== "mem_self_default");
      saveUserMembers(loaded, user?.uid);
    }
    setMembers(loaded);
  }, [user?.uid]);

  // Primary active profile is either selected member from vault or the live profile from the top form
  const activeProfile = React.useMemo(() => {
    if (selectedMemberId && selectedMemberId !== "current_active") {
      const found = members.find((m) => m.id === selectedMemberId);
      if (found) {
        return {
          id: found.id,
          fullName: found.fullName,
          dob: found.dob,
          relationLabel: RELATION_LABELS[found.relation] || found.relation,
        };
      }
    }
    const trimmedName = currentFullName.trim();
    const trimmedDob = currentDob.trim();
    if (trimmedName && trimmedDob && /^\d{4}-\d{2}-\d{2}$/.test(trimmedDob)) {
      return {
        id: "current_active",
        fullName: trimmedName,
        dob: trimmedDob,
        relationLabel: currentRelation.trim() || "Self",
      };
    }
    if (members[0]) {
      return {
        id: members[0].id,
        fullName: members[0].fullName,
        dob: members[0].dob,
        relationLabel: RELATION_LABELS[members[0].relation] || members[0].relation,
      };
    }
    return null;
  }, [selectedMemberId, members, currentFullName, currentDob, currentRelation]);

  // Generate deterministic numerology profile
  const report: StandaloneReportResult | null = React.useMemo(() => {
    if (!activeProfile) return null;
    const trimmedDob = activeProfile.dob.trim();
    // Strictly guard against incomplete date inputs (e.g. while typing year in Edge: "0001-02-03" or "202-01-01")
    if (
      !activeProfile.fullName ||
      !trimmedDob ||
      !/^\d{4}-\d{2}-\d{2}$/.test(trimmedDob)
    ) {
      return null;
    }
    try {
      return generateStandaloneReport({
        fullName: activeProfile.fullName,
        dob: trimmedDob,
        referenceYear: 2027,
      });
    } catch {
      return null;
    }
  }, [activeProfile]);

  // Request Gemini Deep Analysis whenever member changes or explicitly requested
  useEffect(() => {
    if (activeProfile && report) {
      setIsLoadingGemini(true);
      requestDeepGeminiAnalysis(report, activeProfile.relationLabel, locale)
        .then((dossier) => {
          setGeminiDossier(dossier);
        })
        .finally(() => {
          setIsLoadingGemini(false);
        });
    } else {
      setGeminiDossier(null);
    }
  }, [activeProfile, report, locale]);

  // Core Essence localized text
  const coreEssenceText = React.useMemo(() => {
    if (!report) return "";
    if (locale === "bn") {
      return `মূলাঙ্ক ${report.hero.mulank.formatted} (${report.hero.mulank.planet.sanskrit}) দ্বারা চালিত এবং নিয়তি ভাগ্যাঙ্ক ${report.hero.bhagyank.formatted} (${report.hero.bhagyank.planet.sanskrit}) দ্বারা পরিচালিত, আপনার সহজাত প্রেরণা সহানুভূতি, অন্তর্দৃষ্টি ও সহযোগিতার সাথে জ্ঞান, বিস্তার ও নৈতিক কর্তৃত্বের অপূর্ব মেলবন্ধন ঘটায়। আপনার ক্যালডিয়ান নামাঙ্ক কম্পন ${report.hero.chaldeanName.fullName.formatted} জনমানসে আপনার প্রতিপত্তি ও গ্রহণযোগ্যতাকে বহুগুণ বৃদ্ধি করে।`;
    }
    if (locale === "hi") {
      return `मूलांक ${report.hero.mulank.formatted} (${report.hero.mulank.planet.sanskrit}) द्वारा संचालित और भाग्य अंक ${report.hero.bhagyank.formatted} (${report.hero.bhagyank.planet.sanskrit}) द्वारा निर्देशित, आपकी स्वाभाविक ऊर्जा संवेदनशीलता, अंतर्दृष्टि और सहयोग के साथ ज्ञान, विस्तार और नैतिक नेतृत्व का सुंदर समन्वय करती है। आपका कैल्डियन नामांक कंपन ${report.hero.chaldeanName.fullName.formatted} सार्वजनिक क्षेत्र में आपकी प्रतिष्ठा और विश्वसनीयता को सुदृढ़ करता है।`;
    }
    return report.hero.coreEssence;
  }, [report, locale]);

  const t = messages?.executiveReport;

  function handleDeleteMember(memberId: string) {
    if (!confirm("Are you sure you want to remove this profile?")) return;
    const next = deleteUserMember(memberId, user?.uid);
    setMembers(next);
    if (selectedMemberId === memberId) {
      setSelectedMemberId(next[0]?.id ?? "");
    }
  }

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!newFullName.trim() || !newDob.trim()) return;

    if (!user) {
      signInWithGoogle();
      return;
    }

    // Check quota
    const allowed = await incrementUsage();
    if (!allowed) {
      setQuotaBlocked(true);
      return;
    }

    const newProfile: MemberProfile = {
      id: "mem_" + Math.random().toString(36).slice(2, 9),
      userId: user.uid,
      fullName: newFullName.trim(),
      dob: newDob.trim(),
      relation: newRelation,
      notes: newNotes.trim() || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const next = [newProfile, ...members];
    setMembers(next);
    saveUserMembers(next, user.uid);
    setSelectedMemberId(newProfile.id);
    setIsAddingMember(false);
    setNewFullName("");
    setNewNotes("");
  }

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="space-y-8">
      {/* =========================================================================
          CONTROL BAR & MEMBER SELECTOR (Hidden in Print)
          ========================================================================= */}
      <section className="print:hidden rounded-[26px] border border-white/[0.08] bg-[#0E1014]/90 p-5 sm:p-8 backdrop-blur-2xl shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Vedic Life Matrix &amp; Executive Dossier
            </h1>
            <p className="text-sm text-mist-300 max-w-2xl leading-relaxed">
              Synthesized from Indian Vedic and Chaldean numerology. Generates a publication-grade manuscript with deep planetary and archetypal analysis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!user ? (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black shadow-lg hover:bg-mist-200 active:scale-[0.99] transition tracking-wide"
              >
                Sign in with Google
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingMember(!isAddingMember)}
                className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-mist-200 hover:bg-white/10 active:scale-[0.99] transition tracking-wide"
              >
                {isAddingMember ? "Close Form" : "+ Add Profile"}
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 hover:bg-gold-400 hover:text-black text-gold-300 px-5 py-2.5 text-xs font-semibold transition shadow-sm"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              {t?.printPdf ?? "Print / Save Dossier PDF"}
            </button>
          </div>
        </div>

        {/* Member Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2 pt-4 border-t border-white/[0.06]">
          <span className="text-xs font-medium text-mist-400 mr-2">{t?.savedCharts ?? "Saved Charts:"}</span>

          {/* Live Primary Profile Pill */}
          {currentFullName.trim() && currentDob.trim() && /^\d{4}-\d{2}-\d{2}$/.test(currentDob.trim()) ? (
            <div
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer border ${
                activeProfile?.id === "current_active"
                  ? "bg-white text-black font-semibold border-white shadow-sm"
                  : "border-white/[0.08] bg-white/[0.02] text-mist-300 hover:bg-white/[0.06]"
              }`}
              onClick={() => setSelectedMemberId("current_active")}
            >
              <span className="font-semibold">{currentFullName}</span>
              <span className="opacity-75 text-[10px] font-mono">({currentRelation || "Self"})</span>
            </div>
          ) : null}

          {members.map((m) => {
            const isSelected = m.id === activeProfile?.id;
            return (
              <div
                key={m.id}
                className={`inline-flex items-center gap-2 rounded-full pl-4 pr-2 py-1.5 text-xs font-medium transition border ${
                  isSelected
                    ? "bg-white text-black font-semibold border-white shadow-sm"
                    : "border-white/[0.08] bg-white/[0.02] text-mist-300 hover:bg-white/[0.06]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedMemberId(m.id)}
                  className="flex items-center gap-1.5"
                >
                  <span className="font-semibold">{m.fullName}</span>
                  <span className="opacity-75 text-[10px] font-mono">({RELATION_LABELS[m.relation]})</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteMember(m.id);
                  }}
                  title="Remove Profile"
                  className="rounded-full p-1 text-mist-400 hover:bg-white/20 hover:text-white transition"
                >
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>

        {/* Quota Exceeded Alert */}
        {quotaBlocked && (
          <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
            <strong>Account Limit Reached:</strong> You have utilized your available report quota. Contact Super Admin (<span className="font-mono">dipankar@cashngifts.in</span>) to upgrade your account to Premium.
          </div>
        )}

        {/* Add Member Drawer Form */}
        {isAddingMember && (
          <form onSubmit={handleAddMember} className="mt-6 rounded-2xl border border-white/[0.08] bg-[#0E1014] p-6 space-y-4">
            <h3 className="text-lg text-white font-bold tracking-tight">Add Member Chart (Family, Partner, Colleague)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-sand-300/80 mb-1">Full Legal Name</label>
                <input
                  type="text"
                  required
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="ios-input w-full rounded-full px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-sand-300/80 mb-1">Date of Birth (YYYY-MM-DD)</label>
                <input
                  type="date"
                  required
                  value={newDob}
                  onChange={(e) => setNewDob(e.target.value)}
                  className="ios-input w-full rounded-full px-4 py-2.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-sand-300/80 mb-1">Relation to You</label>
                <select
                  value={newRelation}
                  onChange={(e) => setNewRelation(e.target.value as MemberRelation)}
                  className="ios-input w-full rounded-full px-4 py-2.5 text-sm"
                >
                  {Object.entries(RELATION_LABELS).map(([k, label]) => (
                    <option key={k} value={k} className="bg-[#0E1014] text-white">
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAddingMember(false)}
                className="rounded-full px-4 py-2 text-xs text-sand-400 hover:text-sand-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-gold-400 px-6 py-2 text-xs font-semibold text-black shadow hover:bg-gold-300 transition tracking-wide"
              >
                Save Member &amp; Generate Dossier
              </button>
            </div>
          </form>
        )}
      </section>

      {/* =========================================================================
          PRINT & SCREEN CONTAINER
          ========================================================================= */}
      {!report ? (
        <section className="rounded-3xl border border-white/[0.08] bg-[#0E1014]/90 p-12 text-center backdrop-blur-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold-400/10 text-gold-400 mb-4">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">No Active Profile</h2>
          <p className="mt-2 text-sm text-sand-300/80 max-w-md mx-auto">
            Click &quot;+ Add Profile&quot; above to enter your details (or a family member) and generate an instant, verified Vedic &amp; Chaldean numerology dossier.
          </p>
          <button
            type="button"
            onClick={() => setIsAddingMember(true)}
            className="mt-6 rounded-full bg-gold-400 px-6 py-2.5 text-xs font-semibold text-black shadow-lg hover:bg-gold-300 transition tracking-wide"
          >
            + Add First Profile
          </button>
        </section>
      ) : (
      <div className="report-print-container space-y-8 print:space-y-0 print:p-0">
        {/* ==================== PAGE 1 OF 2 ==================== */}
        <div className="print:page print:break-after-page space-y-6">
          {/* Header & Hero Card */}
          <section className="rounded-[26px] border border-white/[0.08] bg-[#0E1014] p-6 lg:p-8 backdrop-blur-2xl shadow-2xl print:border-slate-300 print:bg-white print:p-5 print:text-slate-900 print:shadow-none">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/[0.08] pb-6 print:border-slate-300 print:pb-3 gap-4">
              <div>
                <span className="text-xs font-semibold text-gold-400 print:text-amber-800">
                  {t?.heroEyebrow ?? "Vedic & Chaldean Numerology Synthesis"}
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white print:text-slate-900 mt-1">
                  {report.input.fullName}
                </h1>
                <p className="text-xs sm:text-sm text-mist-300 print:text-slate-600 mt-1.5 flex flex-wrap items-center gap-2">
                  <span>{t?.born ?? "Born"} <strong className="font-medium text-white print:text-slate-800">{report.input.dob}</strong></span>
                  <span className="text-white/20">·</span>
                  <span>{t?.relation ?? "Relation"}: <strong className="font-medium text-gold-300 print:text-amber-700">{activeProfile?.relationLabel ?? "Myself"}</strong></span>
                  <span className="text-white/20">·</span>
                  <span>{t?.forecastWindow ?? "5-Year Window"}: {report.input.referenceYear}–{report.input.referenceYear + 4}</span>
                </p>
              </div>

              <div className="text-left md:text-right">
                <div className="text-base tracking-tight text-white print:text-slate-800 font-bold">
                  Divitech Jyotish
                </div>
                <div className="text-xs text-mist-400 print:text-slate-500 mt-0.5">
                  {t?.verifiedOutput ?? "Verified Analysis"} · {report.generatedAt.slice(0, 10)}
                </div>
              </div>
            </div>

            {/* Core Metrics Triad */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 print:mt-3 print:gap-3">
              {/* Mulank */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 print:border-slate-200 print:bg-slate-50 hover:border-gold-400/30 transition">
                <div className="text-xs text-gold-400 print:text-amber-800 font-semibold">
                  {t?.mulankDriver ?? "Mulank (Driver / Day Vibration)"}
                </div>
                <div className="mt-2 flex items-baseline gap-2.5">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white print:text-amber-950">
                    {report.hero.mulank.formatted}
                  </span>
                  <span className="text-base font-bold text-gold-300 print:text-amber-800">
                    {report.hero.mulank.planet.english}
                  </span>
                </div>
                <div className="text-xs text-mist-300 print:text-slate-600 mt-2">
                  {t?.rulingArchetype ?? "Ruling Archetype"}: <span className="text-white print:text-slate-800 font-semibold">{report.hero.mulank.planet.sanskrit}</span>
                </div>
                <p className="text-xs text-mist-400 print:text-slate-500 mt-1 leading-relaxed">
                  {t?.mulankExpl ?? "Foundational instincts, natural temperament, and personal drive."}
                </p>
              </div>

              {/* Bhagyank */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 print:border-slate-200 print:bg-slate-50 hover:border-gold-400/30 transition">
                <div className="text-xs text-gold-400 print:text-amber-800 font-semibold">
                  {t?.bhagyankDestiny ?? "Bhagyank (Conductor / Destiny)"}
                </div>
                <div className="mt-2 flex items-baseline gap-2.5">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white print:text-amber-950">
                    {report.hero.bhagyank.formatted}
                  </span>
                  <span className="text-base font-bold text-gold-300 print:text-amber-800">
                    {report.hero.bhagyank.planet.english}
                  </span>
                </div>
                <div className="text-xs text-mist-300 print:text-slate-600 mt-2">
                  {t?.rulingArchetype ?? "Ruling Archetype"}: <span className="text-white print:text-slate-800 font-semibold">{report.hero.bhagyank.planet.sanskrit}</span>
                </div>
                <p className="text-xs text-mist-400 print:text-slate-500 mt-1 leading-relaxed">
                  {t?.bhagyankExpl ?? "Life mission, evolutionary purpose, and dharmic milestones."}
                </p>
              </div>

              {/* Chaldean Full Name */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 print:border-slate-200 print:bg-slate-50 hover:border-gold-400/30 transition">
                <div className="text-xs text-gold-400 print:text-amber-800 font-semibold">
                  {t?.namankPublic ?? "Chaldean Name (Namank)"}
                </div>
                <div className="mt-2 flex items-baseline gap-2.5">
                  <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white print:text-amber-950">
                    {report.hero.chaldeanName.fullName.formatted}
                  </span>
                  <span className="text-base font-bold text-gold-300 print:text-amber-800">
                    {report.hero.chaldeanName.fullName.planet.english}
                  </span>
                </div>
                <div className="text-xs text-mist-300 print:text-slate-600 mt-2">
                  {t?.publicResonance ?? "Public Resonance"}: <span className="text-white print:text-slate-800 font-semibold">{report.hero.chaldeanName.fullName.planet.sanskrit}</span>
                </div>
                <p className="text-xs text-mist-400 print:text-slate-500 mt-1 leading-relaxed">
                  {t?.namankExpl ?? "Social manifestation, vocal aura, and public resonance."}
                </p>
              </div>
            </div>

            {/* Core Essence Statement */}
            <div className="mt-5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 print:border-amber-400 print:bg-amber-50/50">
              <div className="text-xs text-gold-400 print:text-amber-800 font-semibold mb-1">
                {t?.coreEssence ?? "Core Essence Analysis"}
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-white print:text-slate-800 font-normal">
                {coreEssenceText}
              </p>
            </div>
          </section>

          {/* Planetary Synthesis & Life Counsel */}
          <section className="rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#121418] to-[#0E1014] p-6 lg:p-8 backdrop-blur-xl shadow-2xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.06] print:border-slate-200">
              <h3 className="text-lg sm:text-xl font-bold text-white print:text-slate-900 flex items-center gap-2.5">
                <span className="text-gold-400 text-sm">✦</span>
                Planetary Synthesis &amp; Life Counsel
              </h3>
              <span className="text-[10px] uppercase tracking-[0.2em] text-gold-400/90 font-medium">
                {isLoadingGemini ? "Synthesizing Planetary Guidance..." : "Vedic Synthesis"}
              </span>
            </div>

            {geminiDossier && (
              <div className="space-y-4 text-sm text-mist-300 print:text-slate-700 leading-relaxed">
                <p className="text-sm sm:text-base font-medium text-white print:text-slate-900 border-l-2 border-gold-400/40 pl-4 py-1">
                  &ldquo;{geminiDossier.executiveSummary}&rdquo;
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-white/[0.06] print:border-slate-200">
                  <div className="space-y-2">
                    <span className="font-semibold text-gold-400 print:text-amber-800 text-xs block">
                      {t?.careerDirectives ?? "Strategic Vocation Directives"}
                    </span>
                    <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-mist-200 print:text-slate-800">
                      {geminiDossier.careerBlueprint.map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-gold-400 text-xs mt-0.5">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <span className="font-semibold text-gold-400 print:text-amber-800 text-xs block">
                      {t?.remedialDirectives ?? "Harmonization & Remedial Directives"}
                    </span>
                    <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-mist-200 print:text-slate-800">
                      {geminiDossier.remedialPractices.map((r, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-gold-400 text-xs mt-0.5">•</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Life Pillars (4-Card Grid) */}
          <section className="rounded-[26px] border border-white/[0.08] bg-[#0E1014] p-6 lg:p-8 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <h3 className="text-lg sm:text-xl font-bold text-white print:text-slate-900 mb-5">
              {t?.pillarsTitle ?? "Pillars of Life: Vocation, Wealth, Vitality & Harmony"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:gap-3">
              {/* Career */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 print:border-slate-200 print:bg-slate-50/70 hover:border-gold-400/20 transition">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-base font-bold text-white print:text-slate-900">
                    {report.lifePillars.career.title}
                  </span>
                  <span className="text-xs text-gold-400/90 font-medium">
                    Day Vibration {report.hero.mulank.root}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-mist-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.career.guidance}
                </p>
              </div>

              {/* Money & Wealth */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 print:border-slate-200 print:bg-slate-50/70 hover:border-gold-400/20 transition">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-base font-bold text-white print:text-slate-900">
                    {report.lifePillars.money.title}
                  </span>
                  <span className="text-xs text-gold-400/90 font-medium">
                    Destiny Path {report.hero.bhagyank.root}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-mist-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.money.guidance}
                </p>
              </div>

              {/* Health */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 print:border-slate-200 print:bg-slate-50/70 hover:border-gold-400/20 transition">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-base font-bold text-white print:text-slate-900">
                    {report.lifePillars.health.title}
                  </span>
                  <span className="text-xs text-gold-400/90 font-medium">
                    Pranic Balance
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-mist-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.health.vitalityAdvice}
                </p>
              </div>

              {/* Love */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 print:border-slate-200 print:bg-slate-50/70 hover:border-gold-400/20 transition">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-base font-bold text-white print:text-slate-900">
                    {report.lifePillars.love.title}
                  </span>
                  <span className="text-xs text-gold-400/90 font-medium">
                    Harmonic Resonance
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-mist-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.love.guidance}
                </p>
              </div>
            </div>
          </section>

          {/* Page 1 Footer */}
          <div className="pt-3 border-t border-white/[0.08] print:border-slate-300 flex items-center justify-between text-[11px] text-sand-400/70 print:text-slate-600">
            <span>Astrological Manuscript prepared for {report.input.fullName} ({report.input.dob}) · Divitech Jyotish</span>
            <span className="tracking-widest uppercase text-[10px]">Page 1 of 2</span>
          </div>
        </div>

        {/* ==================== PAGE 2 OF 2 ==================== */}
        <div className="print:page print:pt-4 space-y-6">
          {/* Lo Shu Grid Visualization & Planes */}
          <section className="rounded-3xl border border-white/[0.08] bg-[#0E1014] p-6 lg:p-8 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white print:text-slate-900 flex items-center gap-2.5">
                  <span className="text-gold-400 text-sm">✦</span>
                  {t?.loShuTitle ?? "Sacred Lo Shu Grid & Planar Geometry"}
                </h3>
                <p className="text-xs text-sand-300/70 print:text-slate-600 mt-0.5">
                  {t?.loShuSubtitle ?? "Archetypal distribution of birth digits and Bhagyank mapped onto traditional energy quadrants."}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1.5 text-gold-300 print:text-amber-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold-400" /> {t?.present ?? "Present"}
                </span>
                <span className="flex items-center gap-1.5 text-amber-400 print:text-amber-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> {t?.repeated ?? "Repeated"}
                </span>
                <span className="flex items-center gap-1.5 text-sand-400/50 print:text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/20" /> {t?.dormant ?? "Dormant"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 print:gap-4 items-start">
              {/* 3x3 Grid Box */}
              <div className="md:col-span-5 flex flex-col items-center">
                <div className="grid grid-cols-3 gap-2.5 w-full max-w-[280px] p-3.5 rounded-2xl border border-white/[0.08] bg-black/40 print:border-slate-300 print:bg-slate-100 shadow-inner">
                  {report.loShu.grid.flat().map((cell) => {
                    const isMissing = cell.status === "missing";
                    const isRepeated = cell.status === "repeated";
                    const isPresent = cell.status === "present";
                    const hasNameSupply = isMissing && cell.suppliedBy.length > 0;

                    return (
                      <div
                        key={cell.number}
                        className={`relative flex flex-col items-center justify-center rounded-xl p-3 h-20 transition-all border ${
                          isRepeated
                            ? "border-amber-400/40 bg-amber-400/10 text-amber-200 print:border-amber-400 print:bg-amber-50 print:text-amber-900"
                            : isPresent
                            ? "border-gold-400/35 bg-gold-400/10 text-gold-100 print:border-amber-400 print:bg-amber-50 print:text-amber-900"
                            : "border-white/[0.04] bg-white/[0.01] text-sand-400/40 print:border-slate-200 print:bg-white print:text-slate-400"
                        }`}
                      >
                        <span className="text-3xl font-bold">
                          {cell.number}
                        </span>
                        <div className="flex items-center gap-1 mt-0.5 text-[10px]">
                          {cell.count > 0 ? (
                            <span className="font-medium tracking-wide">x{cell.count}</span>
                          ) : (
                            <span className="text-[9px] uppercase tracking-wider opacity-60">
                              {hasNameSupply ? "Name Aux" : "None"}
                            </span>
                          )}
                        </div>
                        {hasNameSupply && (
                          <span className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 rounded-full bg-gold-400 text-[8px] font-bold text-black flex items-center justify-center shadow">
                            ★
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Planes Summary */}
              <div className="md:col-span-7 space-y-2.5">
                <div className="text-[10px] uppercase tracking-[0.2em] text-gold-400/90 font-medium">
                  Planar Geometric Alignments
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {report.loShu.planes.map((plane) => (
                    <div
                      key={plane.id}
                      className={`rounded-xl p-3 border ${
                        plane.isComplete
                          ? "border-gold-400/30 bg-gold-400/[0.06] text-sand-100 print:border-amber-300 print:bg-amber-50 print:text-amber-900"
                          : "border-white/[0.06] bg-white/[0.01] text-sand-300/70 print:border-slate-200 print:bg-slate-50 print:text-slate-600"
                      }`}
                    >
                      <div className="flex items-center justify-between font-medium">
                        <span className="truncate text-sand-200">{plane.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-gold-400">
                          {plane.presentCount}/3
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] opacity-80 leading-relaxed line-clamp-2">
                        {plane.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 5-Year Forecast */}
          <section className="rounded-3xl border border-white/[0.08] bg-[#0E1014] p-6 lg:p-8 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <h3 className="text-lg sm:text-xl font-bold text-white print:text-slate-900 mb-4 flex items-center gap-2.5">
              <span className="text-gold-400 text-sm">✦</span>
              5-Year Personal Year Horizon ({report.input.referenceYear} – {report.input.referenceYear + 4})
            </h3>
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[580px] text-left text-xs text-sand-200/90 print:text-slate-700">
                <thead className="border-b border-white/[0.08] text-[10px] uppercase tracking-[0.18em] text-gold-400/90 print:border-slate-200 print:text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Year</th>
                    <th className="py-2.5 px-3 font-medium">Personal Cycle</th>
                    <th className="py-2.5 px-3 font-medium">Outlook</th>
                    <th className="py-2.5 px-3 font-medium">Archetypal Counsel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] print:divide-slate-200">
                  {report.fiveYearForecast.map((f) => (
                    <tr key={f.year} className="hover:bg-white/[0.01]">
                      <td className="py-3 px-3 text-base font-bold text-white print:text-slate-900">
                        {f.year}
                      </td>
                      <td className="py-3 px-3 font-medium text-gold-300 print:text-amber-800 whitespace-nowrap">
                        PY {f.personalYear} · {f.planet.english}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-flex rounded-full border border-gold-400/30 bg-gold-400/10 px-2.5 py-0.5 text-[10px] font-medium text-gold-300">
                          {f.outlookBadge}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-sand-300/80 print:text-slate-700 leading-relaxed">
                        <strong className="text-sand-100 print:text-slate-900 font-medium">{f.whatToExpect} </strong>
                        <span className="text-sand-400/80 print:text-slate-600">{f.actionPlan}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Practical Action Plan & Core Principle */}
          <section className="rounded-3xl border border-white/[0.08] bg-[#0E1014] p-6 lg:p-8 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <h3 className="text-lg sm:text-xl font-bold text-white print:text-slate-900 mb-4 flex items-center gap-2.5">
              <span className="text-gold-400 text-sm">✦</span>
              Practical Harmonization &amp; Directives
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:gap-3 text-xs">
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50">
                <div className="font-medium text-gold-400 print:text-amber-800 uppercase tracking-[0.18em] text-[10px] mb-1.5">
                  Name &amp; Signature Alignment
                </div>
                <p className="text-sand-300/80 print:text-slate-700 leading-relaxed text-xs">
                  {report.actionPlan.nameAndSignatureGuidance.nameAnalysis}
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50">
                <div className="font-medium text-gold-400 print:text-amber-800 uppercase tracking-[0.18em] text-[10px] mb-1.5">
                  Harmonious Alignments
                </div>
                <div className="space-y-1.5 text-sand-300/80 print:text-slate-700 text-xs">
                  <div>
                    <span className="text-sand-400/80">Auspicious Calendar Dates: </span>
                    <span className="text-sand-100 font-medium">
                      {report.actionPlan.favorableFactors.favorableDates.join(", ")}
                    </span>
                  </div>
                  <div>
                    <span className="text-sand-400/80">Harmonious Color Palettes: </span>
                    <span className="text-sand-100 font-medium">{report.actionPlan.favorableFactors.favorableColors.join(", ")}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Core Life Principle Takeaway */}
            <div className="mt-5 rounded-2xl border-l-2 border-gold-400/50 bg-gold-400/[0.03] p-5 print:border-amber-400 print:bg-amber-50/60">
              <div className="text-[10px] uppercase tracking-[0.22em] text-gold-400 print:text-amber-900 font-medium mb-1">
                Guiding Life Principle
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-sand-100 print:text-slate-800 font-medium">
                &ldquo;{report.actionPlan.coreLifePrinciple}&rdquo;
              </p>
            </div>
          </section>

          {/* Page 2 Footer */}
          <div className="pt-3 border-t border-white/[0.08] print:border-slate-300 flex flex-col sm:flex-row items-center justify-between text-[11px] text-sand-400/70 print:text-slate-600 gap-1">
            <span>
              Astrological Manuscript prepared for {report.input.fullName} ({report.input.dob}) · Divitech Jyotish
            </span>
            <span className="tracking-widest uppercase text-[10px]">Page 2 of 2</span>
          </div>

          <p className="text-[10px] text-sand-400/50 print:text-slate-400 text-center italic">
            Notice: Numerology and Vedic reflection provide symbolic and archetypal frameworks for personal inquiry. Never construed as medical, legal, psychological, or financial advice.
          </p>
        </div>
      </div>
      )}
    </div>
  );
}
