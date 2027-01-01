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

  // Primary inputs (preloaded with deterministic fixture 1994-08-29 → Mulank 2/29, Bhagyank 6/42)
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
    window.setTimeout(() => setVaultToast(null), 2800);
  }

  const engineOutput = useMemo(() => {
    try {
      const indian = calculateIndianNumerology(dob, fullName, rulePack);
      const chaldean =
        fullName.replace(/[^A-Za-z]/g, "").length > 0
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
    <div className="flex min-h-screen flex-col bg-obsidian text-mist-50">
      <Header
        messages={messages}
        locale={locale}
        onLocaleChange={setLocale}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        vaultCount={vaultProfiles.length}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        <div className="grid gap-10 lg:grid-cols-[290px_1fr] lg:gap-14">
          {/* Left Sticky Profile Rail */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div>
              <h1 className="text-xl font-semibold tracking-[-0.025em] text-mist-50">
                {messages.hero.title}
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-mist-400">
                {messages.hero.subtitle}
              </p>
            </div>

            <div className="mt-6 space-y-4 border-t border-ink-700/50 pt-5">
              <div>
                <label
                  htmlFor="profile-label"
                  className="block text-[11px] font-medium text-mist-400"
                >
                  {messages.form.profileLabel}
                </label>
                <input
                  id="profile-label"
                  type="text"
                  value={profileLabel}
                  onChange={(e) => setProfileLabel(e.target.value)}
                  placeholder={messages.form.profileLabelPlaceholder}
                  className="field-input mt-1.5 w-full rounded-md px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="full-name"
                  className="block text-[11px] font-medium text-mist-400"
                >
                  {messages.form.fullName}
                </label>
                <input
                  id="full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={messages.form.fullNamePlaceholder}
                  className="field-input mt-1.5 w-full rounded-md px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="dob"
                  className="block text-[11px] font-medium text-mist-400"
                >
                  {messages.form.dob}
                </label>
                <input
                  id="dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="field-input mt-1.5 w-full rounded-md px-3 py-2 font-mono text-sm tabular-nums"
                />
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleSaveCurrentToVault}
                  className="w-full rounded-md bg-royal-500 px-3.5 py-2 text-sm font-medium text-mist-50 transition hover:bg-royal-600"
                >
                  {messages.form.saveToVault}
                </button>
                {vaultToast && (
                  <p className="mt-2 text-[11px] text-skysoft">{vaultToast}</p>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-2 border-t border-ink-700/40 pt-4 text-[11px] leading-relaxed text-mist-400/80">
              <p>{messages.disclaimer.short}</p>
              <p className="font-mono text-[10px] text-mist-400/60">
                Local-only vault · Zero client API keys
              </p>
            </div>
          </aside>

          {/* Right Primary Reading Canvas */}
          <div className="min-w-0">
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
          </div>
        </div>
      </main>

      <DisclaimerFooter
        messages={messages}
        rulePackVersion={rulePack.version}
        rulePackSource={rulePackSource}
      />
    </div>
  );
}
