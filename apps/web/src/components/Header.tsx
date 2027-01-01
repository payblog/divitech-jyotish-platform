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
    {
      id: "vault",
      label: messages.nav.vault,
      badge: vaultCount > 0 ? vaultCount : undefined,
    },
    { id: "advisor", label: messages.nav.advisor },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-ink-700/50 bg-obsidian/92 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onTabChange("calculator")}
          className="group flex shrink-0 items-center gap-2.5 text-left"
        >
          <svg
            viewBox="0 0 20 20"
            className="h-[18px] w-[18px] shrink-0 text-mist-50"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="8" stroke="#3C4149" strokeWidth="1.4" />
            <path
              d="M10 2a8 8 0 0 1 8 8"
              stroke="#8FA8FF"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <circle cx="10" cy="10" r="2.2" fill="#2F55E8" />
          </svg>
          <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-mist-50 transition group-hover:text-mist-200">
            {messages.brand.name}
          </span>
        </button>

        {/* Desktop underline navigation */}
        <nav
          className="hidden h-full items-center gap-6 md:flex"
          aria-label="Primary sections"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative flex h-full items-center gap-1.5 text-[13px] font-medium transition ${
                  active
                    ? "text-mist-50"
                    : "text-mist-400 hover:text-mist-200"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="font-mono text-[11px] tabular-nums text-mist-400">
                    {tab.badge}
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-royal-500" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Minimal Language Switcher */}
        <div
          className="inline-flex shrink-0 items-center divide-x divide-ink-700/50 rounded-md border border-ink-700/60 bg-ink-950"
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
                className={`px-2 py-1 text-[11px] font-medium transition ${
                  active
                    ? "bg-ink-900 text-mist-50"
                    : "text-mist-400 hover:text-mist-200"
                }`}
                aria-pressed={active}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile horizontal underline tabs */}
      <nav
        className="flex gap-5 overflow-x-auto border-t border-ink-700/40 px-4 md:hidden"
        aria-label="Mobile sections"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`relative shrink-0 py-2.5 text-xs font-medium transition ${
                active ? "text-mist-50" : "text-mist-400"
              }`}
              aria-current={active ? "page" : undefined}
            >
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className="ml-1 font-mono text-[10px] tabular-nums text-mist-400">
                  {tab.badge}
                </span>
              )}
              {active && (
                <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-royal-500" />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
