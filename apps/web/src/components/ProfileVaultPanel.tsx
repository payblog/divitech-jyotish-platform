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
    <section className="card-surface rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-mist-50">
              {messages.vault.title}
            </h2>
            <span className="rounded-full border border-skysoft/30 bg-royal-500/15 px-2.5 py-0.5 text-[11px] font-medium text-skysoft">
              {messages.vault.privacyBadge}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-mist-400">
            {messages.vault.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onSaveCurrent}
            className="rounded-lg bg-royal-500 px-3 py-2 text-xs font-medium text-mist-50 transition hover:bg-royal-600"
          >
            {messages.form.saveToVault}
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={profiles.length === 0}
            className="rounded-lg border border-ink-700 bg-obsidian px-3 py-2 text-xs font-medium text-mist-200 transition hover:border-skysoft/50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {messages.vault.exportJson}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-ink-700 bg-obsidian px-3 py-2 text-xs font-medium text-mist-200 transition hover:border-skysoft/50"
          >
            {messages.vault.importJson}
          </button>
          {profiles.length > 0 && (
            <button
              type="button"
              onClick={() => onProfilesChange([])}
              className="rounded-lg border border-ink-700/70 bg-obsidian px-3 py-2 text-xs font-medium text-mist-400 transition hover:border-red-400/50 hover:text-mist-50"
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
          className={`mt-4 rounded-lg border px-3 py-2 text-xs ${
            statusKind === "ok"
              ? "border-skysoft/35 bg-royal-500/10 text-mist-200"
              : "border-red-400/40 bg-obsidian text-mist-200"
          }`}
        >
          {statusMessage}
        </p>
      )}

      {profiles.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-ink-700 bg-obsidian/50 p-8 text-center text-xs text-mist-400">
          {messages.vault.empty}
        </div>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((profile) => (
            <article
              key={profile.id}
              className="flex flex-col rounded-xl border border-ink-700/70 bg-obsidian/70 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-mist-50">
                    {profile.label}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-mist-400">
                    {profile.fullName || "—"}
                  </p>
                </div>
                <span className="shrink-0 rounded border border-ink-700 px-1.5 py-0.5 font-mono text-[10px] text-mist-400">
                  Local
                </span>
              </div>
              <p className="mt-3 font-mono text-xs tabular-nums text-skysoft">
                {profile.dob}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 pt-2 border-t border-ink-700/40">
                <button
                  type="button"
                  onClick={() => onLoadAsPrimary(profile)}
                  className="rounded-md bg-royal-500/20 px-2.5 py-1 text-[11px] font-medium text-skysoft transition hover:bg-royal-500/35"
                >
                  {messages.vault.load}
                </button>
                <button
                  type="button"
                  onClick={() => onLoadAsPartner(profile)}
                  className="rounded-md border border-ink-700 px-2.5 py-1 text-[11px] font-medium text-mist-200 transition hover:border-skysoft/50"
                >
                  {messages.vault.setAsPartner}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(profile.id)}
                  className="ml-auto rounded-md px-2 py-1 text-[11px] text-mist-400 transition hover:text-mist-50"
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
