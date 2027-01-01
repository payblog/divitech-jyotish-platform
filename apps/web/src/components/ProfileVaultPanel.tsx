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
    <section>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink-700/50 pb-4">
        <div className="max-w-xl">
          <h2 className="text-base font-semibold tracking-[-0.015em] text-mist-50">
            {messages.vault.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-mist-400">
            {messages.vault.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSaveCurrent}
            className="rounded-md bg-royal-500 px-3 py-1.5 text-xs font-medium text-mist-50 transition hover:bg-royal-600"
          >
            {messages.form.saveToVault}
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={profiles.length === 0}
            className="rounded-md border border-ink-700/70 bg-transparent px-3 py-1.5 text-xs font-medium text-mist-200 transition hover:border-mist-400/50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {messages.vault.exportJson}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-md border border-ink-700/70 bg-transparent px-3 py-1.5 text-xs font-medium text-mist-200 transition hover:border-mist-400/50"
          >
            {messages.vault.importJson}
          </button>
          {profiles.length > 0 && (
            <button
              type="button"
              onClick={() => onProfilesChange([])}
              className="px-2 py-1.5 text-xs text-mist-400 transition hover:text-mist-50"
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
          className={`mt-4 border-l-2 px-3 py-2 text-xs text-mist-200 ${
            statusKind === "ok"
              ? "border-royal-500 bg-ink-950/70"
              : "border-mist-400 bg-ink-950/70"
          }`}
        >
          {statusMessage}
        </p>
      )}

      {profiles.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-xs text-mist-400">{messages.vault.empty}</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-ink-700/45 text-[11px] text-mist-400/80">
                <th className="py-2.5 pr-4 font-normal">Label</th>
                <th className="py-2.5 pr-4 font-normal">Name</th>
                <th className="py-2.5 pr-4 font-normal">DOB</th>
                <th className="py-2.5 text-right font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-700/35">
              {profiles.map((profile) => (
                <tr
                  key={profile.id}
                  className="group transition-colors hover:bg-ink-950/60"
                >
                  <td className="py-3 pr-4 font-medium text-mist-50">
                    {profile.label}
                  </td>
                  <td className="py-3 pr-4 text-mist-200">
                    {profile.fullName || "—"}
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-mist-400">
                    {profile.dob}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onLoadAsPrimary(profile)}
                        className="font-medium text-skysoft transition hover:text-mist-50"
                      >
                        {messages.vault.load}
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadAsPartner(profile)}
                        className="text-mist-200 transition hover:text-mist-50"
                      >
                        {messages.vault.setAsPartner}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(profile.id)}
                        className="text-mist-400/75 transition hover:text-mist-50"
                      >
                        {messages.vault.delete}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
