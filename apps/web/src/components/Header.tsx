"use client";

import type { Messages, SupportedLocale } from "@divitech/data";
import { useAuth } from "@/lib/auth-context";

export type PlatformTab =
  | "numerology"
  | "compatibility"
  | "vault"
  | "admin";

interface HeaderProps {
  messages: Messages;
  locale: SupportedLocale;
  onLocaleChange: (next: SupportedLocale) => void;
  activeTab: PlatformTab;
  onTabChange: (tab: PlatformTab) => void;
  vaultCount: number;
  themeMode?: "dark" | "light";
  onToggleTheme?: () => void;
}

const LOCALE_OPTIONS: Array<{ code: SupportedLocale; label: string }> = [
  { code: "en", label: "EN" },
  { code: "bn", label: "বাংলা" },
  { code: "hi", label: "हिन्दी" },
];

export function NavIcon({
  id,
  className = "h-4 w-4",
}: {
  id: PlatformTab;
  className?: string;
}) {
  switch (id) {
    case "numerology":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4L12 3z" />
        </svg>
      );
    case "compatibility":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="9" cy="12" r="5" />
          <circle cx="15" cy="12" r="5" />
        </svg>
      );
    case "vault":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="4" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 9v6" />
        </svg>
      );
    case "admin":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
  }
}

export function Header({
  messages,
  locale,
  onLocaleChange,
  activeTab,
  onTabChange,
  vaultCount,
  themeMode,
  onToggleTheme,
}: HeaderProps) {
  const { user, isSuperAdmin, signInWithGoogle, signOut } = useAuth();

  const tabLabels: Record<PlatformTab, string> = {
    numerology: messages.nav?.personalNumerology ?? "Personal Numerology",
    compatibility: messages.nav?.relationshipCompatibility ?? "Relationship Compatibility",
    vault: messages.nav?.profileVault ?? "Profile Vault",
    admin: messages.nav?.adminConsole ?? "Admin Console",
  };

  const tabs: Array<{ id: PlatformTab; label: string; badge?: number }> = [
    { id: "numerology", label: tabLabels.numerology },
    { id: "compatibility", label: tabLabels.compatibility },
    {
      id: "vault",
      label: tabLabels.vault,
      badge: vaultCount > 0 ? vaultCount : undefined,
    },
    ...(isSuperAdmin ? [{ id: "admin" as PlatformTab, label: tabLabels.admin }] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#08090B]/85 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand - styled matching Divitech design language */}
          <button
            type="button"
            onClick={() => onTabChange("numerology")}
            className="flex shrink-0 items-center gap-2 text-left group"
          >
            <span className="text-[20px] font-black tracking-[-0.04em] text-white">
              divitech<span className="text-royal-400">.</span>
            </span>
            <span className="rounded-md bg-white/[0.04] border border-white/[0.08] px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase text-mist-300">
              Jyotish
            </span>
          </button>

          {/* Desktop pill navigation */}
          <nav
            className="hidden items-center gap-1 rounded-full bg-white/[0.03] p-1 lg:flex backdrop-blur-xl"
            aria-label="Primary sections"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? "bg-white text-black font-semibold shadow-sm"
                      : "text-mist-400 hover:text-white hover:bg-white/[0.06]"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="whitespace-nowrap">{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] leading-tight tabular-nums ${
                        active
                          ? "bg-black/10 text-black font-bold"
                          : "bg-white/[0.08] text-mist-300"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Language Switcher Pill & Auth Section */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Quick Header Language Switcher */}
            <div
              className="hidden sm:inline-flex items-center rounded-full border border-white/10 bg-white/[0.02] p-0.5"
              role="group"
              aria-label="Language selector"
            >
              {LOCALE_OPTIONS.map((opt) => {
                const active = locale === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onLocaleChange(opt.code)}
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition ${
                      active
                        ? "bg-white text-black font-semibold shadow-sm"
                        : "text-mist-400 hover:text-white"
                    }`}
                    aria-pressed={active}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline-block max-w-[140px] truncate text-xs font-medium text-mist-200">
                  {user.displayName}
                </span>
                {isSuperAdmin && (
                  <span className="rounded-full bg-royal-500/20 border border-royal-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-skysoft">
                    Admin
                  </span>
                )}
                <button
                  type="button"
                  onClick={signOut}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-mist-300 hover:text-white hover:bg-white/[0.08] transition"
                >
                  {messages.nav?.signOut ?? "Sign Out"}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="rounded-full bg-white hover:bg-mist-200 text-black px-4 py-1.5 text-xs font-semibold transition shadow-sm"
                >
                  {messages.nav?.signIn ?? "Sign in"}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Floating iPhone-style Bottom Dock */}
      <nav
        className="ios-glass fixed inset-x-2 bottom-2 z-40 flex items-center justify-between rounded-[26px] p-1.5 shadow-2xl lg:hidden border border-ink-700/60 bg-[#0E1014]/90 backdrop-blur-2xl"
        aria-label="Mobile navigation dock"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`relative flex flex-1 flex-col items-center justify-center gap-1 rounded-[20px] py-2 px-1 transition ${
                active
                  ? "bg-royal-500 text-mist-50 shadow-md shadow-royal-500/25"
                  : "text-mist-400 hover:text-mist-200 active:scale-95"
              }`}
              aria-current={active ? "page" : undefined}
            >
              <NavIcon id={tab.id} className="h-4 w-4" />
              <span className="max-w-[64px] truncate text-[10px] font-medium leading-none">
                {tab.label}
              </span>
              {tab.badge !== undefined && (
                <span className="absolute top-1 right-2 h-1.5 w-1.5 rounded-full bg-mist-50" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
