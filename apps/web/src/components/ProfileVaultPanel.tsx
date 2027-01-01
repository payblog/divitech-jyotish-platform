"use client";

import { useRef, useState } from "react";
import type { Messages } from "@divitech/data";
import {
  exportVaultJson,
  mergeVaultProfiles,
  parseImportedVaultJson,
  type VaultProfile,
} from "@/lib/vault";

interface ProfileVaultPanelProps {
  messages: Messages;
  profiles: VaultProfile[];
  onProfilesChange: (next: VaultProfile[]) => void;
  onLoadAsPrimary: (profile: VaultProfile) => void;
  onLoadAsPartner: (profile: VaultProfile) => void;
  onSaveCurrent: () => void;
}

function getInitials(label: string, fullName: string): string {
  const source = (fullName || label).trim();
  if (!source) return "DJ";
  const parts = source.split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "DJ";
}

export function ProfileVaultPanel({
  messages,
  profiles,
  onProfilesChange,
  onLoadAsPrimary,
  onLoadAsPartner,
  onSaveCurrent,
}: ProfileVaultPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<"ok" | "error">("ok");

  function handleExport() {
    const json = exportVaultJson(profiles);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `divitech-jyotish-vault-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseImportedVaultJson(text);
      const merged = mergeVaultProfiles(profiles, imported);
      onProfilesChange(merged);
      setStatusKind("ok");
      setStatusMessage(`${messages.vault.importSuccess} (${imported.length})`);
    } catch {
      setStatusKind("error");
      setStatusMessage(messages.vault.importError);
    } finally {
      event.target.value = "";
    }
  }

  function handleDelete(id: string) {
    onProfilesChange(profiles.filter((item) => item.id !== id));
  }

  return (
    <section className="ios-card rounded-[26px] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[20px] font-bold tracking-[-0.025em] text-mist-50">
              Profile Vault &amp; History
            </h2>
            <span className="rounded-full bg-royal-500/18 px-3 py-0.5 text-[11px] font-semibold text-skysoft">
              Saved Profiles &amp; Compatibility
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-mist-400">
            Securely access your previously analyzed individual profiles and relationship compatibility records. Click &quot;Load Profile&quot; to inspect detailed numerology or &quot;Load Compatibility&quot; to review scores.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSaveCurrent}
            className="rounded-full bg-royal-500 px-4 py-2 text-xs font-semibold text-mist-50 transition hover:bg-royal-600"
          >
            + Save Current Profile
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={profiles.length === 0}
            className="rounded-full border border-ink-700/70 bg-obsidian/70 px-3.5 py-2 text-xs font-medium text-mist-200 transition hover:border-mist-400/50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {messages.vault.exportJson}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-full border border-ink-700/70 bg-obsidian/70 px-3.5 py-2 text-xs font-medium text-mist-200 transition hover:border-mist-400/50"
          >
            {messages.vault.importJson}
          </button>
          {profiles.length > 0 && (
            <button
              type="button"
              onClick={() => onProfilesChange([])}
              className="rounded-full px-3 py-2 text-xs font-medium text-mist-400 transition hover:text-mist-50"
            >
              {messages.vault.clearAll}
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImport}
          />
        </div>
      </div>

      {statusMessage && (
        <p
          className={`mt-4 rounded-2xl border px-4 py-2.5 text-xs text-mist-200 ${
            statusKind === "ok"
              ? "border-skysoft/30 bg-royal-500/10"
              : "border-ink-700 bg-obsidian/80"
          }`}
        >
          {statusMessage}
        </p>
      )}

      {profiles.length === 0 ? (
        <div className="mt-6 rounded-[22px] border border-dashed border-ink-700/60 bg-obsidian/55 p-10 text-center">
          <span className="brand-orb mx-auto flex h-11 w-11 items-center justify-center rounded-full text-mist-50">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </span>
          <h3 className="mt-3 text-sm font-semibold text-mist-100">No Saved Profiles Yet</h3>
          <p className="mt-1 text-xs text-mist-400 max-w-sm mx-auto">
            Calculate your profile under Personal Numerology or Compatibility, then save it here for instant access anytime.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {profiles.map((profile) => (
            <article
              key={profile.id}
              className="flex flex-col justify-between gap-4 rounded-[22px] border border-ink-700/45 bg-obsidian/75 p-4 transition hover:border-ink-700 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="brand-orb flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-mist-50">
                  {getInitials(profile.label, profile.fullName)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-mist-50">
                      {profile.label}
                    </h3>
                    {profile.partnerName && (
                      <span className="rounded-full bg-royal-500/20 px-2.5 py-0.5 text-[10px] font-bold text-skysoft">
                        Compatibility: {profile.compatibilityScore ?? "--"}%
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-mist-400 mt-0.5">
                    <span className="font-medium text-mist-200">{profile.fullName || "—"}</span>
                    <span className="mx-1 text-ink-700">·</span>
                    <span className="font-mono tabular-nums text-skysoft">
                      {profile.dob}
                    </span>
                    {profile.partnerName && (
                      <>
                        <span className="mx-1.5 text-royal-400">&amp;</span>
                        <span className="font-medium text-mist-200">{profile.partnerName}</span>
                        <span className="mx-1 text-ink-700">·</span>
                        <span className="font-mono tabular-nums text-skysoft">
                          {profile.partnerDob}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onLoadAsPrimary(profile)}
                  className="rounded-full bg-mist-50 px-3.5 py-1.5 text-xs font-semibold text-obsidian transition hover:bg-mist-200"
                >
                  Load Profile
                </button>
                {profile.partnerName && (
                  <button
                    type="button"
                    onClick={() => onLoadAsPartner(profile)}
                    className="rounded-full border border-royal-500/60 bg-royal-500/10 px-3.5 py-1.5 text-xs font-semibold text-skysoft transition hover:bg-royal-500/20"
                  >
                    Load Compatibility
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(profile.id)}
                  className="rounded-full px-3 py-1.5 text-xs font-medium text-mist-400 transition hover:text-mist-50"
                >
                  {messages.vault.delete}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
