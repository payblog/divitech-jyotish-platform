"use client";

import type { Messages } from "@divitech/data";
import type { VaultProfile } from "@/lib/vault";

interface ProfileVaultPanelProps {
  messages: Messages;
  profiles: VaultProfile[];
  onProfilesChange: (next: VaultProfile[]) => void;
  onLoadAsPrimary: (profile: VaultProfile) => void;
  onLoadAsPartner: (profile: VaultProfile) => void;
  onLoadAIAdvisor?: (profile: VaultProfile) => void;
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
  onLoadAIAdvisor,
}: ProfileVaultPanelProps) {
  function handleDelete(id: string) {
    const target = profiles.find((item) => item.id === id);
    const name = target?.fullName || target?.label || "this profile";
    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}" from your history? (Note: Deleting an entry does not restore your used inquiry quota).`
    );
    if (!confirmed) return;
    onProfilesChange(profiles.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      {/* Panoramic Page Banner for Profile Vault */}
      <div className="relative overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#0E1014] shadow-2xl">
        <div className="relative min-h-[170px] sm:h-56 md:h-64 w-full">
          <img
            src="/banners/banner-vault.webp"
            alt="Profile Vault & History"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08090B]/95 via-[#08090B]/60 to-transparent sm:via-[#08090B]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-[#08090B]/20 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8 md:p-10">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-medium tracking-[0.24em] uppercase text-gold-400">
                Personal Archive
              </span>
              {profiles.length > 0 && (
                <>
                  <span className="text-white/20">/</span>
                  <span className="text-xs text-sand-300/70 tracking-wide">
                    {profiles.length} {profiles.length === 1 ? "Profile" : "Profiles"} Recorded
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-1.5 text-xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
              Profile Vault &amp; History
            </h1>
            <p className="mt-1 max-w-xl text-xs sm:text-sm text-sand-300/80 leading-relaxed line-clamp-2 sm:line-clamp-none">
              Review past profiles, their relation to you, and reload their numerology or compatibility reports anytime.
            </p>
          </div>
        </div>
      </div>

      <section className="ios-card rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Recorded Records &amp; Profiles
              </h2>
              <span className="rounded-full border border-gold-400/20 bg-gold-400/10 px-3 py-0.5 text-[10px] font-medium tracking-wider uppercase text-gold-300">
                Saved Profiles &amp; Compatibility
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-sand-300/80">
              Every profile and match you explore is automatically saved here in your history. Review past profiles, their relation to you, and load their numerology or compatibility reports anytime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {profiles.length > 0 && (
              <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs text-sand-300">
                {profiles.length} {profiles.length === 1 ? "Profile" : "Profiles"} Recorded
              </span>
            )}
          </div>
        </div>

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
            Any profile or relationship compatibility you calculate will be automatically logged here so you can revisit their details anytime.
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
                  <span className="text-[11px] font-medium text-sand-400">Relation to You:</span>
                  <span className="inline-flex items-center rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-sand-200">
                    {profile.label}
                  </span>
                  {profile.partnerName && (
                    <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      Match: {profile.compatibilityScore ?? "--"}%
                    </span>
                  )}
                  {profile.aiDossier && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-gold-400/30 bg-gold-400/10 px-2.5 py-0.5 text-[10px] font-medium text-gold-300">
                      ✦ AI Advisor Saved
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
                  className="rounded-full bg-sand-100 px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-white tracking-wide"
                >
                  Load Profile
                </button>
                {profile.aiDossier && onLoadAIAdvisor && (
                  <button
                    type="button"
                    onClick={() => onLoadAIAdvisor(profile)}
                    className="rounded-full border border-gold-400/40 bg-gold-400/10 px-3.5 py-1.5 text-xs font-medium text-gold-300 transition hover:bg-gold-400/20 tracking-wide"
                  >
                    View AI Advisor
                  </button>
                )}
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
    </div>
  );
}
