"use client";

import type { Messages, SupportedLocale } from "@divitech/data";

interface DisclaimerFooterProps {
  messages: Messages;
  rulePackVersion: string;
  rulePackSource: "local" | "jsdelivr";
  locale: SupportedLocale;
  onLocaleChange: (next: SupportedLocale) => void;
}

const LOCALE_OPTIONS: Array<{ code: SupportedLocale; label: string }> = [
  { code: "en", label: "English" },
  { code: "bn", label: "বাংলা" },
  { code: "hi", label: "हिन्दी" },
];

export function DisclaimerFooter({
  messages,
  rulePackVersion,
  rulePackSource,
  locale,
  onLocaleChange,
}: DisclaimerFooterProps) {
  return (
    <footer className="mt-16 border-t border-ink-700/40 pb-24 md:pb-10">
      <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="ios-card rounded-[24px] p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
            <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-mist-50/10 px-3 py-1 text-[11px] font-semibold text-skysoft">
              {messages.disclaimer.badge}
            </span>
            <p className="text-xs leading-relaxed text-mist-400">
              {messages.disclaimer.full}
            </p>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-3 border-t border-ink-700/40 pt-4 text-xs text-mist-400 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <span className="font-medium text-mist-200">
                {messages.footer.copyright}
              </span>
              <a
                href="https://divitech.in"
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-mist-50"
              >
                divitech.in
              </a>
              <a
                href="mailto:support@cashngifts.in"
                className="transition hover:text-mist-50"
              >
                support@cashngifts.in
              </a>
            </div>

            {/* Language Switcher moved to Footer */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-mist-400">Language:</span>
              <div
                className="inline-flex shrink-0 items-center rounded-full border border-ink-700/60 bg-ink-950 p-0.5"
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
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        active
                          ? "bg-mist-50 text-obsidian shadow-sm"
                          : "text-mist-400 hover:text-mist-50"
                      }`}
                      aria-pressed={active}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-ink-700/55 bg-obsidian px-3 py-1 font-mono text-[11px] tabular-nums text-mist-400">
              <span className="h-1.5 w-1.5 rounded-full bg-royal-500" />
              {messages.footer.dataPack} v{rulePackVersion} ·{" "}
              {rulePackSource === "jsdelivr"
                ? messages.footer.cdnMode
                : messages.footer.localMode}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
