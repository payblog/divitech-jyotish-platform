"use client";

import { useEffect, useMemo, useState } from "react";
import { BUNDLED_MESSAGES, type Messages, type SupportedLocale } from "@divitech/data";
import {
  DEFAULT_RULE_PACK,
  calculateChaldean,
  calculateIndianNumerology,
  calculatePersonalYearCycle,
  calculatePythagorean,
  scoreCompatibility,
  type NumerologyRulePack,
} from "@divitech/numerology";
import { loadLocaleMessages, loadNumerologyRulePack } from "@/lib/rule-loader";
import { useAuth } from "@/lib/auth-context";
import {
  clearLegacyLocalStorageVault,
  createProfileId,
  fetchUserVault,
  saveUserVault,
  type VaultProfile,
} from "@/lib/vault";
import { CalculatorPanel } from "./CalculatorPanel";
import { CompatibilityPanel } from "./CompatibilityPanel";
import { DisclaimerFooter } from "./DisclaimerFooter";
import { ExecutiveReportView } from "./ExecutiveReportView";
import { GeminiAdvisorPanel } from "./GeminiAdvisorPanel";
import { Header, type PlatformTab } from "./Header";
import { PersonalYearPanel } from "./PersonalYearPanel";
import { ProfileVaultPanel } from "./ProfileVaultPanel";
import { SuperAdminPanel } from "./SuperAdminPanel";

const RELATION_OPTIONS = [
  "Myself",
  "Spouse",
  "Mother",
  "Father",
  "Brother",
  "Sister",
  "Uncle",
  "Aunt",
  "Niece",
  "Nephew",
  "Grandfather",
  "Grandmother",
  "Girlfriend",
  "Boyfriend",
  "Friend",
  "Colleague",
  "Acquaintance",
  "Client",
  "Others",
];

export function JyotishPlatform() {
  const { user, signInWithGoogle, remainingQuota, systemConfig } = useAuth();
  const [locale, setLocale] = useState<SupportedLocale>("en");
  const [messages, setMessages] = useState<Messages>(BUNDLED_MESSAGES.en);
  const [rulePack, setRulePack] = useState<NumerologyRulePack>(DEFAULT_RULE_PACK);
  const [rulePackSource, setRulePackSource] = useState<"local" | "jsdelivr">("local");
  const [activeTab, setActiveTab] = useState<PlatformTab>("numerology");
  const [personalSubTab, setPersonalSubTab] = useState<"report" | "calculator" | "cycle" | "advisor">("report");
  const [themeMode, setThemeMode] = useState<"dark" | "light">("dark");

  // Primary inputs (Default empty for privacy)
  const [profileRelation, setProfileRelation] = useState<string>("Myself");
  const [customRelation, setCustomRelation] = useState<string>("");
  const [fullName, setFullName] = useState<string>("");
  const [dob, setDob] = useState<string>("");
  const [preserveMaster, setPreserveMaster] = useState<boolean>(true);
  const [startYear, setStartYear] = useState<number>(2027);

  // Compatibility Partner B
  const [partnerName, setPartnerName] = useState<string>("");
  const [partnerDob, setPartnerDob] = useState<string>("");

  // Vault state
  const [vaultProfiles, setVaultProfiles] = useState<VaultProfile[]>([]);

  // Active submitted profile (decoupled from live typing, requires login & Show Results)
  const [submittedProfile, setSubmittedProfile] = useState<{
    fullName: string;
    dob: string;
    relation: string;
  } | null>(null);

  // Clear legacy unauthenticated localStorage on initial load & restore preferred locale
  useEffect(() => {
    clearLegacyLocalStorageVault();
    try {
      const savedLocale = localStorage.getItem("divitech_jyotish_locale") as SupportedLocale | null;
      if (savedLocale && (savedLocale === "en" || savedLocale === "bn" || savedLocale === "hi")) {
        setLocale(savedLocale);
      }
    } catch {
      // ignore localStorage error
    }
  }, []);

  // Sync vault with user's Firestore cloud storage
  useEffect(() => {
    if (!user?.uid) {
      setVaultProfiles([]);
      setSubmittedProfile(null);
      return;
    }

    let cancelled = false;
    fetchUserVault(user.uid).then((profiles) => {
      if (!cancelled) {
        setVaultProfiles(profiles);
        // If there's an active profile or saved profiles, populate default submitted profile
        if (profiles.length > 0 && profiles[0]) {
          const primary = profiles[0];
          setSubmittedProfile({
            fullName: primary.fullName,
            dob: primary.dob,
            relation: primary.label,
          });
          setFullName(primary.fullName);
          setDob(primary.dob);
          if (RELATION_OPTIONS.includes(primary.label)) {
            setProfileRelation(primary.label);
            setCustomRelation("");
          } else {
            setProfileRelation("Others");
            setCustomRelation(primary.label);
          }
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  // If user signed in after clicking "Show My Results", resume pending submission
  useEffect(() => {
    if (user?.uid) {
      try {
        const pendingStr = sessionStorage.getItem("jyotish_pending_submission");
        if (pendingStr) {
          sessionStorage.removeItem("jyotish_pending_submission");
          const pending = JSON.parse(pendingStr);
          if (pending?.dob && /^\d{4}-\d{2}-\d{2}$/.test(pending.dob)) {
            setFullName(pending.fullName || "");
            setDob(pending.dob);
            if (pending.relation) {
              if (RELATION_OPTIONS.includes(pending.relation)) {
                setProfileRelation(pending.relation);
                setCustomRelation("");
              } else {
                setProfileRelation("Others");
                setCustomRelation(pending.relation);
              }
            }
            const activeSub = {
              fullName: pending.fullName || "Anonymous",
              dob: pending.dob,
              relation: pending.relation || "Self",
            };
            setSubmittedProfile(activeSub);

            fetchUserVault(user.uid).then((existingVault) => {
              const timestamp = new Date().toISOString();
              const newProfile: VaultProfile = {
                id: `profile-${Date.now()}`,
                label: activeSub.relation || "Personal",
                fullName: activeSub.fullName,
                dob: activeSub.dob,
                createdAt: timestamp,
                updatedAt: timestamp,
                isPrivate: true,
              };
              const updated = [
                ...existingVault.filter(
                  (p) =>
                    !(
                      p.dob === newProfile.dob &&
                      p.fullName.trim().toLowerCase() === newProfile.fullName.trim().toLowerCase()
                    )
                ),
                newProfile,
              ];
              handleVaultChange(updated);
            });

            setActiveTab("numerology");
            setPersonalSubTab("report");
          }
        }
      } catch {
        // ignore
      }
    }
  }, [user?.uid]);

  useEffect(() => {
    let cancelled = false;
    loadNumerologyRulePack().then((loaded) => {
      if (!cancelled) {
        setRulePack(loaded.rulePack);
        setRulePackSource(loaded.source);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    setMessages(BUNDLED_MESSAGES[locale]);

    let cancelled = false;
    loadLocaleMessages(locale).then((loaded) => {
      if (!cancelled) {
        setMessages(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  function handleLocaleChange(next: SupportedLocale) {
    setLocale(next);
    try {
      localStorage.setItem("divitech_jyotish_locale", next);
    } catch {
      // ignore localStorage error
    }
  }

  function handleVaultChange(next: VaultProfile[]) {
    setVaultProfiles(next);
    if (user?.uid) {
      saveUserVault(user.uid, next);
    }
  }

  const activeProfileLabel = profileRelation === "Others" && customRelation.trim()
    ? customRelation.trim()
    : profileRelation;

  const calcFullName = submittedProfile?.fullName ?? "";
  const calcDob = submittedProfile?.dob ?? "";

  const engineOutput = useMemo(() => {
    const trimmedDob = calcDob.trim();
    // Validate complete YYYY-MM-DD before passing to engine calculations
    if (!trimmedDob || !/^\d{4}-\d{2}-\d{2}$/.test(trimmedDob) || !calcFullName.trim()) {
      return {
        indian: null,
        chaldean: null,
        pythagorean: null,
        cycle: [],
        error: null as string | null,
      };
    }
    try {
      const indian = calculateIndianNumerology(trimmedDob, calcFullName, rulePack);
      const chaldean =
        calcFullName.replace(/[^A-Za-z]/g, "").length > 0
          ? calculateChaldean(calcFullName, rulePack)
          : null;
      const pythagorean = calculatePythagorean(
        trimmedDob,
        calcFullName,
        { preserveMaster },
        rulePack
      );
      const cycle = calculatePersonalYearCycle(trimmedDob, startYear, rulePack);
      return { indian, chaldean, pythagorean, cycle, error: null as string | null };
    } catch (err) {
      return {
        indian: null,
        chaldean: null,
        pythagorean: null,
        cycle: [],
        error: err instanceof Error ? err.message : "Invalid input.",
      };
    }
  }, [calcDob, calcFullName, preserveMaster, startYear, rulePack]);

  const compatibilityOutput = useMemo(() => {
    const trimmedA = dob.trim();
    const trimmedB = partnerDob.trim();
    if (
      !trimmedA ||
      !trimmedB ||
      !/^\d{4}-\d{2}-\d{2}$/.test(trimmedA) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(trimmedB)
    ) {
      return {
        result: null,
        error: null as string | null,
      };
    }
    try {
      return {
        result: scoreCompatibility(trimmedA, trimmedB, rulePack),
        error: null as string | null,
      };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : "Invalid date for compatibility.",
      };
    }
  }, [dob, partnerDob, rulePack]);

  function toggleTheme() {
    setThemeMode((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      if (typeof document !== "undefined") {
        if (next === "light") {
          document.documentElement.classList.add("theme-light");
          document.documentElement.classList.remove("dark");
        } else {
          document.documentElement.classList.remove("theme-light");
          document.documentElement.classList.add("dark");
        }
      }
      return next;
    });
  }

  function handleShowMyResults() {
    const trimmedName = fullName.trim();
    const trimmedDob = dob.trim();

    if (!trimmedName) {
      alert("Please enter your Full Name.");
      return;
    }

    if (!trimmedDob || !/^\d{4}-\d{2}-\d{2}$/.test(trimmedDob)) {
      alert("Please enter a complete Date of Birth (YYYY-MM-DD).");
      return;
    }

    if (!user) {
      try {
        sessionStorage.setItem(
          "jyotish_pending_submission",
          JSON.stringify({
            fullName: trimmedName,
            dob: trimmedDob,
            relation: activeProfileLabel,
          })
        );
      } catch {
        // ignore
      }
      signInWithGoogle();
      return;
    }

    if (user.tier !== "admin" && remainingQuota <= 0) {
      alert("Account limit reached. Contact Super Admin (dipankar@cashngifts.in) to upgrade your account.");
      return;
    }

    setSubmittedProfile({
      fullName: trimmedName,
      dob: trimmedDob,
      relation: activeProfileLabel,
    });

    // Auto-record into profile history
    const existing = vaultProfiles.find(
      (p) => p.dob === trimmedDob && p.fullName.toLowerCase() === trimmedName.toLowerCase()
    );

    const timestamp = new Date().toISOString();
    if (existing) {
      const next = vaultProfiles.map((p) =>
        p.id === existing.id
          ? {
              ...p,
              label: activeProfileLabel || p.label,
              updatedAt: timestamp,
            }
          : p
      );
      handleVaultChange(next);
    } else {
      const newProfile: VaultProfile = {
        id: `profile-${Date.now()}`,
        label: activeProfileLabel || "Personal",
        fullName: trimmedName,
        dob: trimmedDob,
        createdAt: timestamp,
        updatedAt: timestamp,
        isPrivate: true,
      };
      handleVaultChange([...vaultProfiles, newProfile]);
    }

    setActiveTab("numerology");
    setPersonalSubTab("report");
  }

  const advisorSummary = useMemo(
    () => ({
      mulank: engineOutput.indian?.mulank.formatted,
      bhagyank: engineOutput.indian?.bhagyank.formatted,
      chaldean: engineOutput.chaldean?.formatted,
      lifePath: engineOutput.pythagorean
        ? String(engineOutput.pythagorean.lifePath.value)
        : undefined,
      personalYear: engineOutput.cycle[0]
        ? `${engineOutput.cycle[0].year}: ${engineOutput.cycle[0].value}`
        : undefined,
      compatibilityScore: compatibilityOutput.result?.overallScore,
    }),
    [engineOutput, compatibilityOutput]
  );

  return (
    <div className="bg-starfield flex min-h-screen flex-col text-mist-50">
      <Header
        messages={messages}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        vaultCount={vaultProfiles.length}
        themeMode={themeMode}
        onToggleTheme={toggleTheme}
      />

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        {/* Profile Input / Switcher Hero Card */}
        {activeTab === "numerology" && (
          <div className="space-y-6">
            {/* Panoramic Page Banner */}
            <div className="relative overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#0E1014] shadow-2xl">
              <div className="relative min-h-[170px] sm:h-56 md:h-64 w-full">
                <img
                  src="/banners/banner-numerology.webp"
                  alt="Personal Numerology"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#08090B]/95 via-[#08090B]/60 to-transparent sm:via-[#08090B]/40" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-[#08090B]/20 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 md:p-10">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-medium tracking-[0.24em] uppercase text-gold-400">
                      {messages.brand.org.split(" ")[0]} Jyotish
                    </span>
                    <span className="text-white/20">/</span>
                    <span className="text-xs text-sand-300/70 tracking-wide">
                      {messages.disclaimer.badge}
                    </span>
                  </div>
                  <h1 className="mt-1.5 text-xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                    {messages.hero.title}
                  </h1>
                  <p className="mt-1 max-w-xl text-xs sm:text-sm text-sand-300/80 leading-relaxed line-clamp-2 sm:line-clamp-none">
                    {messages.hero.subtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Profile Input Bar */}
            <section className="ios-card relative overflow-hidden rounded-[26px] p-5 sm:p-6 lg:p-7">
              <div className="relative z-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-3">
              <label
                htmlFor="profile-relation"
                className="block pl-1 text-[11px] font-medium text-mist-400"
              >
                {messages.form.profileRelation}
              </label>
              <div className="mt-1.5 space-y-1.5">
                <select
                  id="profile-relation"
                  value={profileRelation}
                  onChange={(e) => setProfileRelation(e.target.value)}
                  className="ios-input w-full rounded-full px-4 py-2.5 text-sm cursor-pointer"
                >
                  {RELATION_OPTIONS.map((rel) => {
                    const relationKey = rel.toLowerCase() as keyof typeof messages.relations;
                    const localizedLabel = messages.relations?.[relationKey] ?? rel;
                    return (
                      <option key={rel} value={rel} className="bg-ink-950 text-mist-50">
                        {localizedLabel}
                      </option>
                    );
                  })}
                </select>
                {profileRelation === "Others" && (
                  <input
                    type="text"
                    value={customRelation}
                    onChange={(e) => setCustomRelation(e.target.value)}
                    placeholder={messages.form.specifyRelation}
                    className="ios-input w-full rounded-full px-4 py-2 text-xs"
                    autoFocus
                  />
                )}
              </div>
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="full-name"
                className="block pl-1 text-[11px] font-medium text-mist-400"
              >
                {messages.form.fullName}
              </label>
              <input
                id="full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={messages.form.fullNamePlaceholder}
                className="ios-input mt-1.5 w-full rounded-full px-4 py-2.5 text-sm"
              />
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="dob"
                className="block pl-1 text-[11px] font-medium text-mist-400"
              >
                {messages.form.dob}
              </label>
              <input
                id="dob"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="ios-input mt-1.5 w-full rounded-full px-4 py-2.5 font-mono text-sm tabular-nums"
              />
            </div>

            <div className="lg:col-span-3">
              <button
                type="button"
                onClick={handleShowMyResults}
                className="w-full rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black shadow-lg hover:bg-mist-100 transition active:scale-[0.99]"
              >
                {messages.common.showResults}
              </button>
            </div>
          </div>
        </section>
        </div>
        )}

        {/* Active View */}
        <div className="mt-6">
          {activeTab === "numerology" && (
            !user ? (
              <div className="ios-card rounded-[28px] p-8 sm:p-12 text-center backdrop-blur-xl border border-ink-700/60 shadow-2xl">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-royal-500/10 border border-royal-500/30 text-royal-400">
                  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h2 className="mt-5 text-2xl sm:text-3xl font-bold tracking-tight text-mist-50">
                  {messages.common.signInToViewTitle}
                </h2>
                <p className="mt-2.5 max-w-lg mx-auto text-sm leading-relaxed text-mist-400">
                  {messages.common.signInToViewSubtitle}
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleShowMyResults}
                    className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black shadow-lg hover:bg-mist-100 transition active:scale-[0.99]"
                  >
                    {messages.common.calculateProfile}
                  </button>
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    className="rounded-full border border-white/15 bg-white/[0.04] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/[0.08]"
                  >
                    {messages.common.signInWithGoogle}
                  </button>
                </div>
              </div>
            ) : !submittedProfile ? (
              <div className="ios-card rounded-[28px] p-8 sm:p-10 text-center backdrop-blur-xl border border-ink-700/60 shadow-2xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-royal-500/10 border border-royal-500/30 text-royal-400">
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h2 className="mt-4 text-xl sm:text-2xl font-bold tracking-tight text-mist-50">
                  Ready to Calculate Your Profile
                </h2>
                <p className="mt-2 max-w-md mx-auto text-sm text-mist-400">
                  Enter your Full Name and Date of Birth in the card above and click <strong className="text-mist-100">&quot;Show Results&quot;</strong> to generate your comprehensive Vedic &amp; Chaldean dossier.
                </p>
                {vaultProfiles.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-ink-800/80 max-w-lg mx-auto">
                    <p className="text-xs text-mist-400 mb-2.5">Or select one of your previously analyzed profiles:</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {vaultProfiles.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            if (RELATION_OPTIONS.includes(p.label)) {
                              setProfileRelation(p.label);
                              setCustomRelation("");
                            } else {
                              setProfileRelation("Others");
                              setCustomRelation(p.label);
                            }
                            setFullName(p.fullName);
                            setDob(p.dob);
                            setSubmittedProfile({
                              fullName: p.fullName,
                              dob: p.dob,
                              relation: p.label,
                            });
                          }}
                          className="rounded-full border border-ink-700/60 bg-ink-950/80 px-3.5 py-1.5 text-xs text-mist-200 hover:border-royal-500 hover:text-mist-50 transition"
                        >
                          {p.fullName} <span className="opacity-60 text-[10px]">({p.label})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
            <div className="space-y-6">
              {/* Sleek Sub-Tabs Navigation for Personal Numerology (Horizontally scrollable on mobile) */}
              <div className="subtab-bar flex items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-1.5 backdrop-blur-xl shadow-lg">
                <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap scrollbar-none py-1 px-1 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setPersonalSubTab("report")}
                    className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition ${
                      personalSubTab === "report"
                        ? "bg-white text-black font-semibold shadow-sm"
                        : "text-mist-400 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span>{messages.subtabs?.report ?? "Executive Report & PDF"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPersonalSubTab("calculator")}
                    className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition ${
                      personalSubTab === "calculator"
                        ? "bg-white text-black font-semibold shadow-sm"
                        : "text-mist-400 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <span>{messages.subtabs?.calculator ?? "Calculator & Traces"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPersonalSubTab("cycle")}
                    className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition ${
                      personalSubTab === "cycle"
                        ? "bg-white text-black font-semibold shadow-sm"
                        : "text-mist-400 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{messages.subtabs?.cycle ?? "9-Year Cycle"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPersonalSubTab("advisor")}
                    className={`inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition ${
                      personalSubTab === "advisor"
                        ? "bg-white text-black font-semibold shadow-sm"
                        : "text-mist-400 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    <svg className="h-3.5 w-3.5 text-royal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>{messages.subtabs?.advisor ?? "AI Advisor"}</span>
                  </button>
                </div>

                <div className="hidden sm:flex items-center gap-2 pr-3 text-xs text-mist-400">
                  <span className="text-[11px] uppercase tracking-wider text-mist-400">Active:</span>
                  <strong className="text-white font-medium">{submittedProfile?.fullName || "Your Profile"}</strong>
                </div>
              </div>

              {personalSubTab === "report" && (
                <ExecutiveReportView
                  currentFullName={submittedProfile?.fullName ?? ""}
                  currentDob={submittedProfile?.dob ?? ""}
                  currentRelation={submittedProfile?.relation ?? activeProfileLabel}
                />
              )}

              {personalSubTab === "calculator" && (
                <CalculatorPanel
                  messages={messages}
                  rulePack={rulePack}
                  indian={engineOutput.indian}
                  chaldean={engineOutput.chaldean}
                  pythagorean={engineOutput.pythagorean}
                  preserveMaster={preserveMaster}
                  onToggleMaster={setPreserveMaster}
                  error={engineOutput.error}
                />
              )}

              {personalSubTab === "cycle" && (
                <PersonalYearPanel
                  messages={messages}
                  startYear={startYear}
                  onStartYearChange={setStartYear}
                  cycle={engineOutput.cycle}
                />
              )}

              {personalSubTab === "advisor" && (() => {
                const activeVaultProfile = vaultProfiles.find(
                  (p) =>
                    p.dob === submittedProfile?.dob &&
                    p.fullName.trim().toLowerCase() === submittedProfile?.fullName.trim().toLowerCase()
                );

                return (
                  <GeminiAdvisorPanel
                    messages={messages}
                    locale={locale}
                    summary={advisorSummary}
                    profileName={submittedProfile?.fullName}
                    profileDob={submittedProfile?.dob}
                    initialDossier={activeVaultProfile?.aiDossier}
                    onSaveDossier={(dossier) => {
                      if (!submittedProfile) return;
                      const updated = vaultProfiles.map((p) => {
                        if (
                          p.dob === submittedProfile.dob &&
                          p.fullName.trim().toLowerCase() === submittedProfile.fullName.trim().toLowerCase()
                        ) {
                          return {
                            ...p,
                            aiDossier: dossier,
                            updatedAt: new Date().toISOString(),
                          };
                        }
                        return p;
                      });
                      handleVaultChange(updated);
                    }}
                  />
                );
              })()}
            </div>
            )
          )}

          {activeTab === "compatibility" && (
            <CompatibilityPanel
              messages={messages}
              locale={locale}
              rulePack={rulePack}
              profiles={vaultProfiles}
              primaryName={fullName}
              primaryDob={dob}
              onPrimarySelect={(selectedName, selectedDob) => {
                setFullName(selectedName);
                setDob(selectedDob);
              }}
              partnerName={partnerName}
              partnerDob={partnerDob}
              onPartnerNameChange={setPartnerName}
              onPartnerDobChange={setPartnerDob}
              result={compatibilityOutput.result}
              error={compatibilityOutput.error}
              remainingQuota={remainingQuota}
              userTier={user?.tier ?? "free"}
              freeLimit={systemConfig.freeTierLimit}
              premiumLimit={systemConfig.premiumTierLimit}
              isLoggedIn={Boolean(user)}
              onSignIn={signInWithGoogle}
            />
          )}

          {activeTab === "vault" && (
            <ProfileVaultPanel
              messages={messages}
              profiles={vaultProfiles}
              onProfilesChange={handleVaultChange}
              onLoadAsPrimary={(profile) => {
                if (RELATION_OPTIONS.includes(profile.label)) {
                  setProfileRelation(profile.label);
                  setCustomRelation("");
                } else {
                  setProfileRelation("Others");
                  setCustomRelation(profile.label);
                }
                setFullName(profile.fullName);
                setDob(profile.dob);
                setSubmittedProfile({
                  fullName: profile.fullName,
                  dob: profile.dob,
                  relation: profile.label,
                });
                setActiveTab("numerology");
                setPersonalSubTab("report");
              }}
              onLoadAsPartner={(profile) => {
                if (profile.partnerName && profile.partnerDob) {
                  setFullName(profile.fullName);
                  setDob(profile.dob);
                  setPartnerName(profile.partnerName);
                  setPartnerDob(profile.partnerDob);
                } else {
                  setPartnerName(profile.fullName || profile.label);
                  setPartnerDob(profile.dob);
                }
                setActiveTab("compatibility");
              }}
              onLoadAIAdvisor={(profile) => {
                if (RELATION_OPTIONS.includes(profile.label)) {
                  setProfileRelation(profile.label);
                  setCustomRelation("");
                } else {
                  setProfileRelation("Others");
                  setCustomRelation(profile.label);
                }
                setFullName(profile.fullName);
                setDob(profile.dob);
                setSubmittedProfile({
                  fullName: profile.fullName,
                  dob: profile.dob,
                  relation: profile.label,
                });
                setActiveTab("numerology");
                setPersonalSubTab("advisor");
              }}
            />
          )}

          {activeTab === "admin" && <SuperAdminPanel />}
        </div>
      </main>

      <DisclaimerFooter
        messages={messages}
        rulePackVersion={rulePack.version}
        rulePackSource={rulePackSource}
        locale={locale}
        onLocaleChange={handleLocaleChange}
      />
    </div>
  );
}
