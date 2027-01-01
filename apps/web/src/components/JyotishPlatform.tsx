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
import {
  createProfileId,
  loadVaultProfiles,
  saveVaultProfiles,
  type VaultProfile,
} from "@/lib/vault";
import { CalculatorPanel } from "./CalculatorPanel";
import { CompatibilityPanel } from "./CompatibilityPanel";
import { DisclaimerFooter } from "./DisclaimerFooter";
import { GeminiAdvisorPanel } from "./GeminiAdvisorPanel";
import { Header, type PlatformTab } from "./Header";
import { PersonalYearPanel } from "./PersonalYearPanel";
import { ProfileVaultPanel } from "./ProfileVaultPanel";

export function JyotishPlatform() {
  const [locale, setLocale] = useState<SupportedLocale>("en");
  const [messages, setMessages] = useState<Messages>(BUNDLED_MESSAGES.en);
  const [rulePack, setRulePack] = useState<NumerologyRulePack>(DEFAULT_RULE_PACK);
  const [rulePackSource, setRulePackSource] = useState<"local" | "jsdelivr">("local");
  const [activeTab, setActiveTab] = useState<PlatformTab>("calculator");

  // Primary inputs — preloaded with deterministic test fixture 1994-08-29 (Mulank 2/29, Bhagyank 6/42)
  const [profileLabel, setProfileLabel] = useState<string>("Sample Profile");
  const [fullName, setFullName] = useState<string>("Aarav Sen");
  const [dob, setDob] = useState<string>("1994-08-29");
  const [preserveMaster, setPreserveMaster] = useState<boolean>(true);
  const [startYear, setStartYear] = useState<number>(2027);

  // Compatibility Partner B
  const [partnerName, setPartnerName] = useState<string>("Meera Roy");
  const [partnerDob, setPartnerDob] = useState<string>("1992-05-14");

  // Local Vault state
  const [vaultProfiles, setVaultProfiles] = useState<VaultProfile[]>([]);
  const [vaultToast, setVaultToast] = useState<string | null>(null);

  // Hydrate vault & optional jsDelivr rule pack once on mount
  useEffect(() => {
    setVaultProfiles(loadVaultProfiles());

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

  // Sync <html lang> and locale messages (with optional jsDelivr override)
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
    saveVaultProfiles(next);
  }

  function handleSaveCurrentToVault() {
    const label = profileLabel.trim() || fullName.trim() || dob;
    const now = new Date().toISOString();
    const newProfile: VaultProfile = {
      id: createProfileId(),
      label: label.slice(0, 80),
      fullName: fullName.trim().slice(0, 160),
      dob,
      createdAt: now,
      updatedAt: now,
      isPrivate: true,
    };
    const next = [newProfile, ...vaultProfiles];
    handleVaultChange(next);
    setVaultToast(messages.vault.savedToast);
    window.setTimeout(() => setVaultToast(null), 3200);
  }

  // Deterministic engine computations
  const engineOutput = useMemo(() => {
    try {
      const indian = calculateIndianNumerology(dob, fullName, rulePack);
      const chaldean = fullName.replace(/[^A-Za-z]/g, "").length > 0
        ? calculateChaldean(fullName, rulePack)
        : null;
      const pythagorean = calculatePythagorean(
        dob,
        fullName,
        { preserveMaster },
        rulePack
      );
      const cycle = calculatePersonalYearCycle(dob, startYear, rulePack);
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
    try {
      return {
        result: scoreCompatibility(dob, partnerDob, rulePack),
        error: null as string | null,
      };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : "Invalid date for compatibility.",
      };
    }
  }, [dob, partnerDob, rulePack]);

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
    <div className="bg-obsidian-grid flex min-h-screen flex-col">
      <Header
        messages={messages}
        locale={locale}
        onLocaleChange={setLocale}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        vaultCount={vaultProfiles.length}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 sm:px-6">
        {/* Hero */}
        <section className="mb-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-skysoft/25 bg-ink-950/90 px-3 py-1 text-[11px] font-medium text-skysoft">
            <span className="h-1.5 w-1.5 rounded-full bg-royal-500" />
            {messages.hero.eyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-mist-50 sm:text-4xl">
            {messages.hero.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist-400">
            {messages.hero.subtitle}
          </p>

          {/* Non-advice disclaimer strip */}
          <div className="mt-4 rounded-xl border border-ink-700/70 bg-ink-950/85 px-4 py-2.5 text-xs text-mist-400">
            <span className="mr-2 font-semibold text-skysoft">
              {messages.disclaimer.badge}:
            </span>
            {messages.disclaimer.short}
          </div>
        </section>

        {/* Persistent input console */}
        <section className="card-surface mb-6 rounded-2xl p-4 sm:p-5">
          <div className="grid gap-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-3">
              <label
                htmlFor="profile-label"
                className="block text-xs font-medium text-mist-200"
              >
                {messages.form.profileLabel}
              </label>
              <input
                id="profile-label"
                type="text"
                value={profileLabel}
                onChange={(e) => setProfileLabel(e.target.value)}
                placeholder={messages.form.profileLabelPlaceholder}
                className="input-surface mt-1.5 w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="full-name"
                className="block text-xs font-medium text-mist-200"
              >
                {messages.form.fullName}
              </label>
              <input
                id="full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={messages.form.fullNamePlaceholder}
                className="input-surface mt-1.5 w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="dob"
                className="block text-xs font-medium text-mist-200"
              >
                {messages.form.dob}
              </label>
              <input
                id="dob"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="input-surface mt-1.5 w-full rounded-lg px-3 py-2 font-mono text-sm"
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="button"
                onClick={handleSaveCurrentToVault}
                className="w-full rounded-lg bg-royal-500 px-4 py-2 text-sm font-medium text-mist-50 shadow-glow transition hover:bg-royal-600"
              >
                {messages.form.saveToVault}
              </button>
            </div>
          </div>

          {vaultToast && (
            <p className="mt-3 text-xs font-medium text-skysoft">{vaultToast}</p>
          )}
        </section>

        {/* Active View */}
        {activeTab === "calculator" && (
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

        {activeTab === "compatibility" && (
          <CompatibilityPanel
            messages={messages}
            rulePack={rulePack}
            partnerName={partnerName}
            partnerDob={partnerDob}
            onPartnerNameChange={setPartnerName}
            onPartnerDobChange={setPartnerDob}
            result={compatibilityOutput.result}
            error={compatibilityOutput.error}
          />
        )}

        {activeTab === "cycle" && (
          <PersonalYearPanel
            messages={messages}
            startYear={startYear}
            onStartYearChange={setStartYear}
            cycle={engineOutput.cycle}
          />
        )}

        {activeTab === "vault" && (
          <ProfileVaultPanel
            messages={messages}
            profiles={vaultProfiles}
            onProfilesChange={handleVaultChange}
            onLoadAsPrimary={(profile) => {
              setProfileLabel(profile.label);
              setFullName(profile.fullName);
              setDob(profile.dob);
              setActiveTab("calculator");
            }}
            onLoadAsPartner={(profile) => {
              setPartnerName(profile.fullName || profile.label);
              setPartnerDob(profile.dob);
              setActiveTab("compatibility");
            }}
            onSaveCurrent={handleSaveCurrentToVault}
          />
        )}

        {activeTab === "advisor" && (
          <GeminiAdvisorPanel
            messages={messages}
            locale={locale}
            summary={advisorSummary}
          />
        )}
      </main>

      <DisclaimerFooter
        messages={messages}
        rulePackVersion={rulePack.version}
        rulePackSource={rulePackSource}
      />
    </div>
  );
}
