"use client";

import type { Messages, SupportedLocale } from "@divitech/data";

export type PlatformTab =
  | "calculator"
  | "compatibility"
  | "cycle"
  | "vault"
  | "advisor";

interface HeaderProps {
  messages: Messages;
  locale: SupportedLocale;
  onLocaleChange: (next: SupportedLocale) => void;
  activeTab: PlatformTab;
  onTabChange: (tab: PlatformTab) => void;
  vaultCount: number;
}

const LOCALE_OPTIONS: Array<{ code: SupportedLocale; label: string }> = [
  { code: "en", label: "EN" },
  { code: "bn", label: "বাংলা" },
  { code: "hi", label: "हिन्दी" },
];

export function Header({
  messages,
  locale,
  onLocaleChange,
  activeTab,
  onTabChange,
  vaultCount,
}: HeaderProps) {
  const tabs: Array<{ id: PlatformTab; label: string; badge?: number }> = [
    { id: "calculator", label: messages.nav.calculator },
    { id: "compatibility", label: messages.nav.compatibility },
    { id: "cycle", label: messages.nav.cycle },
    { id: "vault", label: messages.nav.vault, badge: vaultCount > 0 ? vaultCount : undefined },
    { id: "advisor", label: messages.nav.advisor },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-ink-700/60 bg-obsidian/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-skysoft/30 bg-gradient-to-br from-royal-500/25 to-ink-900"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                <circle
                  cx="12"
                  cy="12"
                  r="8"
                  stroke="#8FA8FF"
                  strokeWidth="1.6"
                  strokeDasharray="3 2.5"
                />
                <circle cx="12" cy="12" r="3.2" fill="#2F55E8" />
                <circle cx="12" cy="4" r="1.4" fill="#F2F3F5" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-mist-50 sm:text-base">
                {messages.brand.name}
              </p>
              <p className="truncate text-[11px] text-mist-400">
                {messages.brand.org}
              </p>
            </div>
          </div>

          {/* Language Switcher */}
          <div
            className="inline-flex shrink-0 items-center rounded-lg border border-ink-700/80 bg-ink-950 p-0.5"
            role="group"
            aria-label="Language switcher"
          >
            {LOCALE_OPTIONS.map((opt) => {
              const active = locale === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLocaleChange(opt.code)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? "bg-royal-500 text-mist-50 shadow-sm"
                      : "text-mist-400 hover:bg-ink-900 hover:text-mist-50"
                  }`}
                  aria-pressed={active}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation tabs */}
        <nav
          className="flex gap-1.5 overflow-x-auto pb-0.5"
          aria-label="Primary sections"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                  active
                    ? "border-royal-500/80 bg-royal-500/15 text-mist-50"
                    : "border-transparent text-mist-400 hover:border-ink-700/70 hover:bg-ink-950 hover:text-mist-200"
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="rounded-full bg-royal-500/30 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-skysoft">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
