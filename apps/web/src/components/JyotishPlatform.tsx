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
  const { user, signInWithGoogle, remainingQuota } = useAuth();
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

  // Clear legacy unauthenticated localStorage on initial load
  useEffect(() => {
    clearLegacyLocalStorageVault();
  }, []);

  // Sync vault with user's Firestore cloud storage
  useEffect(() => {
    if (!user?.uid) {
      setVaultProfiles([]);
      return;
    }

    let cancelled = false;
    fetchUserVault(user.uid).then((profiles) => {
      if (!cancelled) {
        setVaultProfiles(profiles);
      }
    });

    return () => {
      cancelled = true;
    };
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

  function handleVaultChange(next: VaultProfile[]) {
    setVaultProfiles(next);
    if (user?.uid) {
      saveUserVault(user.uid, next);
    }
  }

  const activeProfileLabel = profileRelation === "Others" && customRelation.trim()
    ? customRelation.trim()
    : profileRelation;

  const engineOutput = useMemo(() => {
    const trimmedDob = dob.trim();
    // Validate complete YYYY-MM-DD before passing to engine calculations
    if (!trimmedDob || !/^\d{4}-\d{2}-\d{2}$/.test(trimmedDob)) {
      return {
        indian: null,
        chaldean: null,
        pythagorean: null,
        cycle: [],
        error: null as string | null,
      };
    }
    try {
      const indian = calculateIndianNumerology(trimmedDob, fullName, rulePack);
      const chaldean =
        fullName.replace(/[^A-Za-z]/g, "").length > 0
          ? calculateChaldean(fullName, rulePack)
          : null;
      const pythagorean = calculatePythagorean(
        trimmedDob,
        fullName,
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
  }, [dob, fullName, preserveMaster, startYear, rulePack]);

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

  useEffect(() => {
    if (!dob.trim() || !partnerDob.trim() || !compatibilityOutput.result?.overallScore) return;
    const nameA = fullName.trim() || "1st Person";
    const nameB = partnerName.trim() || "Partner";

    // Auto-record or update in profile vault history
    const existing = vaultProfiles.find(
      (p) => p.dob === dob && p.partnerDob === partnerDob
    );

    const timestamp = new Date().toISOString();
    if (existing) {
      if (existing.compatibilityScore !== compatibilityOutput.result.overallScore) {
        const next = vaultProfiles.map((p) =>
          p.id === existing.id
            ? {
                ...p,
                fullName: nameA,
                partnerName: nameB,
                compatibilityScore: compatibilityOutput.result!.overallScore,
                updatedAt: timestamp,
              }
            : p
        );
        handleVaultChange(next);
      }
    } else {
      const newMatch: VaultProfile = {
        id: `match-${Date.now()}`,
        label: `${activeProfileLabel || "Partner"} Match`,
        fullName: nameA,
        dob,
        partnerName: nameB,
        partnerDob,
        compatibilityScore: compatibilityOutput.result.overallScore,
        createdAt: timestamp,
        updatedAt: timestamp,
        isPrivate: true,
      };
      handleVaultChange([...vaultProfiles, newMatch]);
    }
  }, [dob, partnerDob, compatibilityOutput.result?.overallScore]);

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
    if (!dob) {
      alert("Please enter your Date of Birth.");
      return;
    }
    if (!user) {
      signInWithGoogle();
      return;
    }
    if (user.tier !== "admin" && remainingQuota <= 0) {
      alert("Account limit reached. Contact Super Admin (dipankar@cashngifts.in) to upgrade your account.");
      return;
    }

    // Auto-record into profile history
    const trimmedName = fullName.trim() || "Anonymous";
    const existing = vaultProfiles.find(
      (p) => p.dob === dob && p.fullName.toLowerCase() === trimmedName.toLowerCase()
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
        dob,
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
        onLocaleChange={setLocale}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        vaultCount={vaultProfiles.length}
        themeMode={themeMode}
        onToggleTheme={toggleTheme}
      />

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        {/* Profile Input / Switcher Hero Card */}
        {activeTab === "numerology" && (
          <section className="ios-card relative overflow-hidden rounded-[28px] p-6 sm:p-8 lg:p-10">
          {/* Subtle decorative celestial dial on the right */}
          <svg
            viewBox="0 0 260 260"
            className="pointer-events-none absolute -top-10 -right-12 h-[260px] w-[260px] opacity-30 sm:h-[320px] sm:w-[320px] sm:opacity-40"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="130" cy="130" r="112" stroke="#3C4149" strokeWidth="1" />
            <circle cx="130" cy="130" r="88" stroke="#8FA8FF" strokeWidth="1" strokeDasharray="3 5" />
            <circle cx="130" cy="130" r="60" stroke="#2F55E8" strokeWidth="1.2" />
            <ellipse cx="130" cy="130" rx="112" ry="38" transform="rotate(-24 130 130)" stroke="#8FA8FF" strokeWidth="0.9" strokeOpacity="0.6" />
            <ellipse cx="130" cy="130" rx="112" ry="38" transform="rotate(34 130 130)" stroke="#3C4149" strokeWidth="0.9" />
            <circle cx="130" cy="18" r="3" fill="#8FA8FF" />
            <circle cx="190" cy="130" r="2.5" fill="#2F55E8" />
            <circle cx="96" cy="180" r="2" fill="#F2F3F5" />
          </svg>

          <div className="relative z-10 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full bg-royal-500 px-3 py-1 text-[11px] font-semibold tracking-[0.01em] text-mist-50">
                {messages.brand.org.split(" ")[0]} Jyotish
              </span>
              <span className="text-xs text-mist-400">
                {messages.disclaimer.badge}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-bold leading-[1.08] tracking-[-0.035em] text-mist-50 sm:text-5xl">
              {messages.hero.title}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist-400 sm:text-[15px]">
              {messages.hero.subtitle}
            </p>
          </div>

          {/* Sleek horizontal iOS profile bar inside hero */}
          <div className="relative z-10 mt-7 grid gap-3 border-t border-ink-700/45 pt-6 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-3">
              <label
                htmlFor="profile-relation"
                className="block pl-1 text-[11px] font-medium text-mist-400"
              >
                Profile / Relation
              </label>
              <div className="mt-1.5 space-y-1.5">
                <select
                  id="profile-relation"
                  value={profileRelation}
                  onChange={(e) => setProfileRelation(e.target.value)}
                  className="ios-input w-full rounded-full px-4 py-2.5 text-sm cursor-pointer"
                >
                  {RELATION_OPTIONS.map((rel) => (
                    <option key={rel} value={rel} className="bg-ink-950 text-mist-50">
                      {rel}
                    </option>
                  ))}
                </select>
                {profileRelation === "Others" && (
                  <input
                    type="text"
                    value={customRelation}
                    onChange={(e) => setCustomRelation(e.target.value)}
                    placeholder="Specify relation (e.g. Mentor, Cousin)"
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
                className="w-full rounded-full bg-royal-500 px-5 py-2.5 text-sm font-bold text-mist-50 shadow-lg shadow-royal-500/25 transition hover:bg-royal-600 active:scale-[0.99]"
              >
                Show My Results →
              </button>
            </div>
          </div>
        </section>
        )}

        {/* Active View */}
        <div className="mt-6">
          {activeTab === "numerology" && (
            <div className="space-y-6">
              {/* Sleek Sub-Tabs Navigation for Personal Numerology */}
              <div className="subtab-bar flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-700/60 bg-ink-950/80 p-1.5 backdrop-blur-xl">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPersonalSubTab("report")}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      personalSubTab === "report"
                        ? "bg-royal-500 text-white shadow-md shadow-royal-500/25"
                        : "subtab-btn text-mist-400 hover:text-mist-100 hover:bg-ink-900"
                    }`}
                  >
                    📄 Executive Report &amp; PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setPersonalSubTab("calculator")}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      personalSubTab === "calculator"
                        ? "bg-royal-500 text-white shadow-md shadow-royal-500/25"
                        : "subtab-btn text-mist-400 hover:text-mist-100 hover:bg-ink-900"
                    }`}
                  >
                    🔢 Calculator &amp; Traces
                  </button>
                  <button
                    type="button"
                    onClick={() => setPersonalSubTab("cycle")}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      personalSubTab === "cycle"
                        ? "bg-royal-500 text-white shadow-md shadow-royal-500/25"
                        : "subtab-btn text-mist-400 hover:text-mist-100 hover:bg-ink-900"
                    }`}
                  >
                    📅 9-Year Cycle
                  </button>
                  <button
                    type="button"
                    onClick={() => setPersonalSubTab("advisor")}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      personalSubTab === "advisor"
                        ? "bg-royal-500 text-white shadow-md shadow-royal-500/25"
                        : "subtab-btn text-mist-400 hover:text-mist-100 hover:bg-ink-900"
                    }`}
                  >
                    ✨ AI Advisor (Gemini)
                  </button>
                </div>

                <div className="hidden sm:flex items-center gap-2 pr-2 text-xs text-mist-400">
                  <span>Current: </span>
                  <strong className="text-mist-100 font-medium">{fullName || "Your Profile"}</strong>
                </div>
              </div>

              {personalSubTab === "report" && (
                <ExecutiveReportView
                  currentFullName={fullName}
                  currentDob={dob}
                  currentRelation={activeProfileLabel}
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

              {personalSubTab === "advisor" && (
                <GeminiAdvisorPanel
                  messages={messages}
                  locale={locale}
                  summary={advisorSummary}
                />
              )}
            </div>
          )}

          {activeTab === "compatibility" && (
            <CompatibilityPanel
              messages={messages}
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
        onLocaleChange={setLocale}
      />
    </div>
  );
}
