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
  locale,
  onLocaleChange,
}: DisclaimerFooterProps) {
  return (
    <footer className="mt-20 border-t border-white/[0.06] bg-transparent pb-28 md:pb-12">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 pt-8">
        {/* Sleek High-End Card matching user reference pattern */}
        <div className="rounded-[28px] border border-white/10 bg-[#0E1014]/80 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl space-y-6">
          {/* Top Brand & Cultural Transparency Row */}
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 border-b border-white/[0.06] pb-6">
            {/* Header Brand Logo replicated in Footer */}
            <div className="shrink-0 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[22px] font-black tracking-[-0.04em] text-white">
                  divitech<span className="text-royal-400">.</span>
                </span>
                <span className="rounded-md bg-white/[0.04] border border-white/[0.08] px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase text-mist-300">
                  Jyotish
                </span>
              </div>
              <p className="text-xs text-mist-400 max-w-xs leading-relaxed">
                Vedic, Chaldean &amp; Pythagorean Numerological Synthesis
              </p>
            </div>

            {/* Cultural & Reflective Notice */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 flex-1">
              <span className="shrink-0 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-[11px] font-semibold text-gold-300">
                {messages.disclaimer.badge}
              </span>
              <p className="text-xs leading-relaxed text-mist-300">
                {messages.disclaimer.full}
              </p>
            </div>
          </div>

          {/* Bottom Bar: Copyright, Links, Language, Status */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-mist-400">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-medium text-mist-300">
                © {new Date().getFullYear()} Divitech Technologies Private Limited
              </span>
              <a
                href="https://divitech.in"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition font-medium"
              >
                divitech.in ↗
              </a>
              <a
                href="mailto:support@cashngifts.in"
                className="hover:text-white transition"
              >
                support@cashngifts.in
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {/* Language Switcher */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-mist-400">Language:</span>
                <div
                  className="inline-flex shrink-0 items-center rounded-full border border-white/10 bg-black/40 p-0.5"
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
                            ? "bg-white text-black shadow-sm"
                            : "text-mist-400 hover:text-white"
                        }`}
                        aria-pressed={active}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Engine Status Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-300 font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Vedic Engine Online · v{rulePackVersion}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}