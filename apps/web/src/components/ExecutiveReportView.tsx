"use client";

import React, { useState, useEffect } from "react";
import {
  type StandaloneReportResult,
  generateStandaloneReport,
} from "@divitech/numerology";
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
  currentFullName?: string;
  currentDob?: string;
  currentRelation?: string;
}

export function ExecutiveReportView({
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
      requestDeepGeminiAnalysis(report, activeProfile.relationLabel)
        .then((dossier) => {
          setGeminiDossier(dossier);
        })
        .finally(() => {
          setIsLoadingGemini(false);
        });
    } else {
      setGeminiDossier(null);
    }
  }, [activeProfile, report]);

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
      <section className="print:hidden rounded-3xl border border-ink-700/60 bg-[#0E1014]/90 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-royal-500/40 bg-royal-500/10 px-3 py-1 text-xs font-semibold text-skysoft">
                <span className="h-1.5 w-1.5 rounded-full bg-royal-400 animate-pulse" />
                Vedic & Chaldean Executive Dossier
              </span>
              {user && (
                <span className="rounded-full bg-ink-800 px-3 py-1 text-xs font-mono text-mist-300">
                  Remaining Quota:{" "}
                  <strong className="text-mist-50">
                    {user.tier === "admin" ? "Unlimited (Super Admin)" : remainingQuota}
                  </strong>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-mist-50">
              Personalized Multi-Member Numerology Profile
            </h1>
            <p className="text-sm text-mist-400 max-w-2xl">
              Seamlessly switch between family members, colleagues, or partners without re-entering details. Generates an executive 2-page A4 PDF report with Gemini deep analysis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!user ? (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="rounded-full bg-royal-500 px-5 py-2.5 text-xs font-semibold text-mist-50 shadow-lg shadow-royal-500/30 hover:bg-royal-600 active:scale-[0.99] transition"
              >
                Sign in with Google
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingMember(!isAddingMember)}
                className="rounded-full border border-ink-700 bg-ink-900 px-4 py-2.5 text-xs font-semibold text-mist-100 hover:bg-ink-800 active:scale-[0.99] transition"
              >
                {isAddingMember ? "Close Form" : "+ Add Profile"}
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-full bg-mist-50 px-5 py-2.5 text-xs font-bold text-obsidian shadow-lg hover:bg-mist-200 active:scale-[0.99]"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print / Save 2-Page A4 PDF
            </button>
          </div>
        </div>

        {/* Member Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2 pt-4 border-t border-ink-800/80">
          <span className="text-xs font-medium text-mist-400 mr-2">Profiles:</span>

          {/* Live Primary Profile Pill */}
          {currentFullName.trim() && currentDob.trim() && /^\d{4}-\d{2}-\d{2}$/.test(currentDob.trim()) ? (
            <div
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                activeProfile?.id === "current_active"
                  ? "bg-royal-500 text-mist-50 shadow-md shadow-royal-500/20"
                  : "border border-ink-700/60 bg-ink-950/80 text-mist-300 hover:bg-ink-900"
              }`}
              onClick={() => setSelectedMemberId("current_active")}
            >
              <span className="font-semibold">{currentFullName}</span>
              <span className="opacity-75 text-[10px] uppercase font-mono">({currentRelation || "Self"})</span>
            </div>
          ) : null}

          {members.map((m) => {
            const isSelected = m.id === activeProfile?.id;
            return (
              <div
                key={m.id}
                className={`inline-flex items-center gap-2 rounded-full pl-4 pr-2 py-1.5 text-xs font-medium transition ${
                  isSelected
                    ? "bg-royal-500 text-mist-50 shadow-md shadow-royal-500/20"
                    : "border border-ink-700/60 bg-ink-950/80 text-mist-300 hover:bg-ink-900"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedMemberId(m.id)}
                  className="flex items-center gap-1.5"
                >
                  <span className="font-semibold">{m.fullName}</span>
                  <span className="opacity-75 text-[10px] uppercase font-mono">({RELATION_LABELS[m.relation]})</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteMember(m.id);
                  }}
                  title="Remove Profile"
                  className="rounded-full p-1 text-mist-400 hover:bg-white/20 hover:text-mist-50 transition"
                >
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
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
          <form onSubmit={handleAddMember} className="mt-6 rounded-2xl border border-ink-700/60 bg-ink-950 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-mist-50">Add Member Profile (Family, Colleague, Friend)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-mist-400 mb-1">Full Legal Name</label>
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
                <label className="block text-xs font-medium text-mist-400 mb-1">Date of Birth (YYYY-MM-DD)</label>
                <input
                  type="date"
                  required
                  value={newDob}
                  onChange={(e) => setNewDob(e.target.value)}
                  className="ios-input w-full rounded-full px-4 py-2.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-mist-400 mb-1">Relation to Account Holder</label>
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
                className="rounded-full px-4 py-2 text-xs text-mist-400 hover:text-mist-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-royal-500 px-6 py-2 text-xs font-semibold text-mist-50 shadow hover:bg-royal-600"
              >
                Save Member & Generate Dossier
              </button>
            </div>
          </form>
        )}
      </section>

      {/* =========================================================================
          PRINT & SCREEN CONTAINER
          ========================================================================= */}
      {!report ? (
        <section className="rounded-3xl border border-ink-700/50 bg-[#0E1014]/70 p-12 text-center backdrop-blur-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-royal-500/10 text-royal-400 mb-4">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-mist-50">No Active Profile</h2>
          <p className="mt-2 text-sm text-mist-400 max-w-md mx-auto">
            Click &quot;+ Add Profile&quot; above to enter your details (or a family member) and generate an instant, verified Vedic &amp; Chaldean numerology dossier.
          </p>
          <button
            type="button"
            onClick={() => setIsAddingMember(true)}
            className="mt-6 rounded-full bg-royal-500 px-6 py-2.5 text-xs font-semibold text-mist-50 shadow-lg shadow-royal-500/30 hover:bg-royal-600 transition"
          >
            + Add First Profile
          </button>
        </section>
      ) : (
      <div className="report-print-container space-y-8 print:space-y-0 print:p-0">
        {/* ==================== PAGE 1 OF 2 ==================== */}
        <div className="print:page print:break-after-page space-y-6">
          {/* Header & Hero Card */}
          <section className="rounded-3xl border border-ink-700/60 bg-[#0E1014] p-6 lg:p-8 backdrop-blur-2xl shadow-xl print:border-slate-300 print:bg-white print:p-5 print:text-slate-900 print:shadow-none">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-ink-800 pb-5 print:border-slate-300 print:pb-3 gap-4">
              <div>
                <span className="text-[11px] uppercase tracking-widest text-skysoft font-bold print:text-blue-800">
                  CONFIDENTIAL EXECUTIVE REPORT · VEDIC & CHALDEAN NUMEROLOGY
                </span>
                <h1 className="text-3xl font-extrabold tracking-tight text-mist-50 print:text-slate-900 mt-1">
                  {report.input.fullName}
                </h1>
                <p className="text-xs text-mist-400 print:text-slate-600 mt-0.5">
                  DOB: <span className="font-mono font-semibold text-mist-100 print:text-slate-800">{report.input.dob}</span> ·
                  Relation: <span className="font-medium text-skysoft print:text-blue-700">{activeProfile?.relationLabel ?? "Self"}</span> ·
                  Forecast Window: {report.input.referenceYear}–{report.input.referenceYear + 4}
                </p>
              </div>

              <div className="text-right">
                <div className="text-xs font-bold text-mist-300 print:text-slate-700">
                  Divitech Jyotish Platform
                </div>
                <div className="text-[10px] text-mist-400 print:text-slate-500 font-mono">
                  {report.generatedAt.slice(0, 10)} · Verified Output
                </div>
              </div>
            </div>

            {/* Core Metrics Triad */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 print:mt-3 print:gap-3">
              {/* Mulank */}
              <div className="rounded-2xl border border-ink-700/60 bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50">
                <div className="text-[11px] uppercase tracking-wider text-mist-400 print:text-slate-600 font-semibold">
                  Mulank (Driver / Birth)
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-black tracking-tight text-mist-50 print:text-blue-900">
                    {report.hero.mulank.formatted}
                  </span>
                  <span className="text-xs font-bold text-skysoft print:text-blue-700">
                    {report.hero.mulank.planet.english}
                  </span>
                </div>
                <div className="text-xs text-mist-400 print:text-slate-600 mt-1">
                  Ruling Deity: <span className="text-mist-200 print:text-slate-800 font-medium">{report.hero.mulank.planet.sanskrit}</span>
                </div>
                <div className="text-[11px] text-mist-400 print:text-slate-500 font-mono mt-0.5">
                  Calc: {report.hero.mulank.formula}
                </div>
              </div>

              {/* Bhagyank */}
              <div className="rounded-2xl border border-ink-700/60 bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50">
                <div className="text-[11px] uppercase tracking-wider text-mist-400 print:text-slate-600 font-semibold">
                  Bhagyank (Conductor / Destiny)
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-black tracking-tight text-mist-50 print:text-blue-900">
                    {report.hero.bhagyank.formatted}
                  </span>
                  <span className="text-xs font-bold text-royal-400 print:text-indigo-700">
                    {report.hero.bhagyank.planet.english}
                  </span>
                </div>
                <div className="text-xs text-mist-400 print:text-slate-600 mt-1">
                  Ruling Deity: <span className="text-mist-200 print:text-slate-800 font-medium">{report.hero.bhagyank.planet.sanskrit}</span>
                </div>
                <div className="text-[11px] text-mist-400 print:text-slate-500 font-mono mt-0.5">
                  Calc: {report.hero.bhagyank.formula}
                </div>
              </div>

              {/* Chaldean Full Name */}
              <div className="rounded-2xl border border-ink-700/60 bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50">
                <div className="text-[11px] uppercase tracking-wider text-mist-400 print:text-slate-600 font-semibold">
                  Chaldean Name (Namank)
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-black tracking-tight text-mist-50 print:text-blue-900">
                    {report.hero.chaldeanName.fullName.formatted}
                  </span>
                  <span className="text-xs font-bold text-purple-400 print:text-purple-700">
                    {report.hero.chaldeanName.fullName.planet.english}
                  </span>
                </div>
                <div className="text-xs text-mist-400 print:text-slate-600 mt-1">
                  Public Resonance: <span className="text-mist-200 print:text-slate-800 font-medium">{report.hero.chaldeanName.fullName.planet.sanskrit}</span>
                </div>
                <div className="text-[11px] text-mist-400 print:text-slate-500 font-mono mt-0.5 truncate">
                  Compound: {report.hero.chaldeanName.fullName.compound} → Root {report.hero.chaldeanName.fullName.root}
                </div>
              </div>
            </div>

            {/* Core Essence Statement */}
            <div className="mt-4 rounded-2xl border border-royal-500/20 bg-royal-500/5 p-4 print:border-blue-200 print:bg-blue-50/50">
              <div className="text-[11px] uppercase tracking-wider text-skysoft print:text-blue-800 font-bold mb-1">
                Core Essence Analysis
              </div>
              <p className="text-xs leading-relaxed text-mist-200 print:text-slate-800">
                {report.hero.coreEssence}
              </p>
            </div>
          </section>

          {/* Gemini Deep Synthesized Analysis Card */}
          <section className="rounded-3xl border border-sky-400/30 bg-gradient-to-br from-[#121418] to-[#0E1014] p-6 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold tracking-tight text-mist-50 print:text-slate-900 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-sky-400 animate-ping" />
                Google Gemini Strategic Executive Briefing
              </h3>
              <span className="text-[10px] font-mono text-skysoft uppercase">
                {isLoadingGemini ? "Synthesizing AI Brief..." : "AI Intelligence Verified"}
              </span>
            </div>

            {geminiDossier && (
              <div className="space-y-3 text-xs text-mist-300 print:text-slate-700 leading-relaxed">
                <p className="font-medium text-mist-100 print:text-slate-900 italic">
                  &ldquo;{geminiDossier.executiveSummary}&rdquo;
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-ink-800 print:border-slate-200">
                  <div>
                    <span className="font-bold text-skysoft print:text-blue-800 uppercase tracking-wider text-[10px] block mb-1">
                      Strategic Career Directives
                    </span>
                    <ul className="space-y-1 list-disc pl-4 text-[11px]">
                      {geminiDossier.careerBlueprint.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="font-bold text-emerald-400 print:text-emerald-800 uppercase tracking-wider text-[10px] block mb-1">
                      Karmic & Remedial Directives
                    </span>
                    <ul className="space-y-1 list-disc pl-4 text-[11px]">
                      {geminiDossier.remedialPractices.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Life Pillars (4-Card Grid) */}
          <section className="rounded-3xl border border-ink-700/60 bg-[#0E1014] p-6 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <h3 className="text-sm font-bold tracking-tight text-mist-50 print:text-slate-900 mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-royal-400" />
              Strategic Life Pillars (Career, Wealth, Vitality & Relationship)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 print:gap-3">
              {/* Career */}
              <div className="rounded-2xl border border-ink-700/60 bg-white/[0.02] p-3.5 print:border-slate-200 print:bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-royal-400 print:text-blue-800">
                    {report.lifePillars.career.title}
                  </span>
                  <span className="text-[10px] rounded bg-royal-500/10 px-2 py-0.5 text-skysoft font-mono">
                    Driver {report.hero.mulank.root}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-mist-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.career.guidance}
                </p>
              </div>

              {/* Money & Wealth */}
              <div className="rounded-2xl border border-ink-700/60 bg-white/[0.02] p-3.5 print:border-slate-200 print:bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 print:text-emerald-800">
                    {report.lifePillars.money.title}
                  </span>
                  <span className="text-[10px] rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-300 font-mono">
                    Destiny {report.hero.bhagyank.root}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-mist-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.money.guidance}
                </p>
              </div>

              {/* Health */}
              <div className="rounded-2xl border border-ink-700/60 bg-white/[0.02] p-3.5 print:border-slate-200 print:bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-400 print:text-rose-800">
                    {report.lifePillars.health.title}
                  </span>
                  <span className="text-[10px] rounded bg-rose-500/10 px-2 py-0.5 text-rose-300 font-mono">
                    Prana
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-mist-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.health.vitalityAdvice}
                </p>
              </div>

              {/* Love */}
              <div className="rounded-2xl border border-ink-700/60 bg-white/[0.02] p-3.5 print:border-slate-200 print:bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-400 print:text-purple-800">
                    {report.lifePillars.love.title}
                  </span>
                  <span className="text-[10px] rounded bg-purple-500/10 px-2 py-0.5 text-purple-300 font-mono">
                    Harmony
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-mist-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.love.guidance}
                </p>
              </div>
            </div>
          </section>

          {/* Page 1 Footer */}
          <div className="pt-2 border-t border-ink-800 print:border-slate-300 flex items-center justify-between text-[11px] text-mist-400 print:text-slate-600">
            <span>Personal Numerology Guide Prepared for {report.input.fullName} ({report.input.dob}) | Indian & Chaldean Numerology</span>
            <span className="font-mono font-medium">Page 1 of 2</span>
          </div>
        </div>

        {/* ==================== PAGE 2 OF 2 ==================== */}
        <div className="print:page print:pt-4 space-y-6">
          {/* Lo Shu Grid Visualization & Planes */}
          <section className="rounded-3xl border border-ink-700/60 bg-[#0E1014] p-6 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold tracking-tight text-mist-50 print:text-slate-900 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Lo Shu 3x3 Grid & Dominant Planes Analysis
                </h3>
                <p className="text-xs text-mist-400 print:text-slate-600">
                  Full DOB digits + Bhagyank digit mapped into traditional quadrants (Row 1: 4-9-2 | Row 2: 3-5-7 | Row 3: 8-1-6)
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1.5 text-emerald-400 print:text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> Present
                </span>
                <span className="flex items-center gap-1.5 text-amber-400 print:text-amber-700">
                  <span className="h-2 w-2 rounded-full bg-amber-500" /> Repeated
                </span>
                <span className="flex items-center gap-1.5 text-mist-400 print:text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-ink-700 print:bg-slate-300" /> Missing
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 print:gap-4 items-start">
              {/* 3x3 Grid Box */}
              <div className="md:col-span-5 flex flex-col items-center">
                <div className="grid grid-cols-3 gap-2.5 w-full max-w-[280px] p-3 rounded-2xl border border-ink-700/60 bg-black/40 print:border-slate-300 print:bg-slate-100">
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
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-200 print:border-amber-400 print:bg-amber-50 print:text-amber-900"
                            : isPresent
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200 print:border-emerald-400 print:bg-emerald-50 print:text-emerald-900"
                            : "border-white/5 bg-white/[0.02] text-mist-400 print:border-slate-200 print:bg-white print:text-slate-400"
                        }`}
                      >
                        <span className="text-2xl font-black font-mono">
                          {cell.number}
                        </span>
                        <div className="flex items-center gap-1 mt-1 text-[10px]">
                          {cell.count > 0 ? (
                            <span className="font-semibold">x{cell.count}</span>
                          ) : (
                            <span className="text-[9px] uppercase tracking-wider opacity-60">
                              {hasNameSupply ? "Name Aux" : "None"}
                            </span>
                          )}
                        </div>
                        {hasNameSupply && (
                          <span className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 rounded-full bg-skysoft text-[8px] font-bold text-obsidian flex items-center justify-center shadow">
                            ★
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Planes Summary */}
              <div className="md:col-span-7 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-mist-300 print:text-slate-700">
                  Planar Alignments
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {report.loShu.planes.map((plane) => (
                    <div
                      key={plane.id}
                      className={`rounded-xl p-2.5 border ${
                        plane.isComplete
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200 print:border-emerald-300 print:bg-emerald-50 print:text-emerald-900"
                          : "border-ink-800 bg-white/[0.02] text-mist-400 print:border-slate-200 print:bg-slate-50 print:text-slate-600"
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold">
                        <span className="truncate">{plane.name}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5">
                          {plane.presentCount}/3
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] opacity-80 truncate">
                        {plane.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 5-Year Forecast (2027–2031) */}
          <section className="rounded-3xl border border-ink-700/60 bg-[#0E1014] p-6 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <h3 className="text-sm font-bold tracking-tight text-mist-50 print:text-slate-900 mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-royal-400" />
              5-Year Personal Year Forecast ({report.input.referenceYear} – {report.input.referenceYear + 4})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-mist-300 print:text-slate-700">
                <thead className="border-b border-ink-800 text-[11px] uppercase tracking-wider text-mist-400 print:border-slate-200 print:text-slate-600">
                  <tr>
                    <th className="py-2 px-2.5 font-semibold">Year</th>
                    <th className="py-2 px-2.5 font-semibold">Personal Year & Planet</th>
                    <th className="py-2 px-2.5 font-semibold">Outlook</th>
                    <th className="py-2 px-2.5 font-semibold">Strategic Directive</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-800/60 print:divide-slate-200">
                  {report.fiveYearForecast.map((f) => (
                    <tr key={f.year}>
                      <td className="py-2 px-2.5 font-bold text-mist-50 print:text-slate-900 font-mono">
                        {f.year}
                      </td>
                      <td className="py-2 px-2.5 font-semibold text-skysoft print:text-blue-800 whitespace-nowrap">
                        PY {f.personalYear} ({f.planet.english})
                      </td>
                      <td className="py-2 px-2.5 whitespace-nowrap">
                        <span className="inline-flex rounded px-1.5 py-0.5 text-[10px] font-semibold bg-royal-500/20 text-skysoft">
                          {f.outlookBadge}
                        </span>
                      </td>
                      <td className="py-2 px-2.5 text-[11px] text-mist-300 print:text-slate-700 leading-tight">
                        <span className="font-medium text-mist-50 print:text-slate-900">{f.whatToExpect} </span>
                        <span className="text-mist-400 print:text-slate-600">{f.actionPlan}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Practical Action Plan & Core Principle */}
          <section className="rounded-3xl border border-ink-700/60 bg-[#0E1014] p-6 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <h3 className="text-sm font-bold tracking-tight text-mist-50 print:text-slate-900 mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Practical Alignment & Executive Directives
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:gap-3 text-xs">
              <div className="rounded-2xl border border-ink-700/60 bg-white/[0.02] p-3.5 print:border-slate-200 print:bg-slate-50">
                <div className="font-bold text-skysoft print:text-blue-800 uppercase tracking-wider text-[11px] mb-1">
                  Name & Signature Alignment
                </div>
                <p className="text-mist-300 print:text-slate-700 leading-relaxed text-[11px]">
                  {report.actionPlan.nameAndSignatureGuidance.nameAnalysis}
                </p>
              </div>

              <div className="rounded-2xl border border-ink-700/60 bg-white/[0.02] p-3.5 print:border-slate-200 print:bg-slate-50">
                <div className="font-bold text-emerald-400 print:text-emerald-800 uppercase tracking-wider text-[11px] mb-1">
                  Auspicious Factors
                </div>
                <div className="space-y-0.5 text-mist-300 print:text-slate-700 text-[11px]">
                  <div>
                    <span className="text-mist-400">Auspicious Dates: </span>
                    <span className="font-mono text-emerald-300 font-semibold">
                      {report.actionPlan.favorableFactors.favorableDates.join(", ")}
                    </span>
                  </div>
                  <div>
                    <span className="text-mist-400">Harmonious Colors: </span>
                    <span>{report.actionPlan.favorableFactors.favorableColors.join(", ")}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Core Life Principle Takeaway */}
            <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 print:border-amber-300 print:bg-amber-50/60">
              <div className="text-[11px] uppercase tracking-wider text-amber-400 print:text-amber-900 font-bold mb-0.5">
                Core Life Principle
              </div>
              <p className="text-xs leading-relaxed text-mist-100 print:text-slate-800 font-medium">
                {report.actionPlan.coreLifePrinciple}
              </p>
            </div>
          </section>

          {/* Page 2 Footer */}
          <div className="pt-2 border-t border-ink-800 print:border-slate-300 flex flex-col sm:flex-row items-center justify-between text-[11px] text-mist-400 print:text-slate-600 gap-1">
            <span>
              Personal Numerology Guide Prepared for {report.input.fullName} ({report.input.dob}) | Indian & Chaldean Numerology
            </span>
            <span className="font-mono font-medium">Page 2 of 2</span>
          </div>

          <p className="text-[10px] text-mist-400 print:text-slate-400 text-center italic">
            Notice: Numerology and Vedic reflection provide symbolic and archetypal frameworks for personal reflection. Never construed as medical, legal, psychological, or investment advice.
          </p>
        </div>
      </div>
      )}
    </div>
  );
}
