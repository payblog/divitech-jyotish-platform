"use client";

import type { Messages, SupportedLocale } from "@divitech/data";
import { useAuth } from "@/lib/auth-context";

export type PlatformTab =
  | "calculator"
  | "report"
  | "compatibility"
  | "cycle"
  | "vault"
  | "advisor"
  | "admin";

interface HeaderProps {
  messages: Messages;
  locale: SupportedLocale;
  onLocaleChange: (next: SupportedLocale) => void;
  activeTab: PlatformTab;
  onTabChange: (tab: PlatformTab) => void;
  vaultCount: number;
  themeMode: "dark" | "light";
  onToggleTheme: () => void;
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
    case "calculator":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4L12 3z" />
        </svg>
      );
    case "report":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      );
    case "compatibility":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="9" cy="12" r="5" />
          <circle cx="15" cy="12" r="5" />
        </svg>
      );
    case "cycle":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-3-6.7" />
          <path d="M21 3v6h-6" />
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
    case "advisor":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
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

  const tabs: Array<{ id: PlatformTab; label: string; badge?: number }> = [
    { id: "calculator", label: messages.nav.calculator },
    { id: "report", label: "Executive Report & PDF" },
    { id: "compatibility", label: messages.nav.compatibility },
    { id: "cycle", label: messages.nav.cycle },
    {
      id: "vault",
      label: messages.nav.vault,
      badge: vaultCount > 0 ? vaultCount : undefined,
    },
    { id: "advisor", label: messages.nav.advisor },
    ...(isSuperAdmin ? [{ id: "admin" as PlatformTab, label: "Admin Console" }] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-ink-700/40 bg-obsidian/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onTabChange("calculator")}
            className="flex shrink-0 items-center gap-2.5 text-left"
          >
            <span className="brand-orb flex h-8 w-8 items-center justify-center rounded-full">
              <svg viewBox="0 0 20 20" className="h-4 w-4 text-mist-50" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="6.2" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 2" />
                <circle cx="10" cy="10" r="2.2" fill="currentColor" />
              </svg>
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-mist-50">
              {messages.brand.name}
            </span>
          </button>

          {/* Desktop pill navigation */}
          <nav
            className="hidden items-center gap-1 rounded-full border border-ink-700/55 bg-ink-950/90 p-1 lg:flex"
            aria-label="Primary sections"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition ${
                    active
                      ? "bg-royal-500 text-mist-50 shadow-sm"
                      : "text-mist-400 hover:bg-ink-900 hover:text-mist-50"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="whitespace-nowrap">{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums ${
                        active
                          ? "bg-mist-50/20 text-mist-50"
                          : "bg-ink-900 text-mist-400"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Auth & Theme Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Dark / Light Mode Button */}
            <button
              type="button"
              onClick={onToggleTheme}
              title={`Switch to ${themeMode === "dark" ? "Light" : "Dark"} mode`}
              className="rounded-full border border-ink-700/60 bg-ink-950 p-2 text-mist-300 hover:text-mist-50 transition"
            >
              {themeMode === "dark" ? (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5" />
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block max-w-[120px] md:max-w-[180px] truncate text-xs font-medium text-mist-200">
                  {user.displayName}
                </span>
                {isSuperAdmin && (
                  <span className="rounded-full bg-royal-500/20 border border-royal-500/40 px-2 py-0.5 text-[10px] font-semibold text-skysoft">
                    Admin
                  </span>
                )}
                <button
                  type="button"
                  onClick={signOut}
                  className="rounded-full border border-ink-700 bg-ink-900 px-3 py-1 text-[11px] font-medium text-mist-300 hover:bg-ink-800 transition"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="rounded-full bg-royal-500 px-3.5 py-1 text-[11px] font-semibold text-mist-50 hover:bg-royal-600 transition shadow-sm"
                >
                  Sign in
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
              <span className="max-w-[48px] truncate text-[9px] font-medium leading-none">
                {tab.id === "report" ? "Report" : tab.id === "compatibility" ? "Match" : tab.id === "cycle" ? "Cycle" : tab.label}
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
