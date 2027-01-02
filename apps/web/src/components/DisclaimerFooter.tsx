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
    <footer className="mt-24 border-t border-white/[0.08] bg-gradient-to-b from-transparent via-black/40 to-black pb-28 md:pb-16">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:px-10 space-y-12">
        {/* Multi-Column Modern Website Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Col (2 cols wide on desktop) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400/10 border border-gold-400/30 text-gold-400 font-serif font-bold text-lg">
                ॐ
              </span>
              <span className="font-serif text-2xl font-medium tracking-tight text-white">
                Divitech Jyotish
              </span>
            </div>
            <p className="text-sm leading-relaxed text-mist-300 max-w-sm">
              Sovereign Vedic, Chaldean, and Pythagorean predictive intelligence engine. Built with deterministic mathematical rigor, classical planetary ephemerides, and modern AI synthesis.
            </p>
            <div className="pt-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Vedic Engine Online · Rulepack v{rulePackVersion}
              </span>
            </div>
          </div>

          {/* Nav Col 1: Platform Engines */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-widest text-gold-400 font-semibold">
              Platform Engines
            </h4>
            <ul className="space-y-2 text-sm text-mist-300">
              <li>
                <span className="hover:text-white transition cursor-default">Personal Numerology</span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-default">9×9 Vedic Compatibility</span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-default">Cloud Profile Vault</span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-default">AI Life Blueprint</span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-default">Executive PDF Dossier</span>
              </li>
            </ul>
          </div>

          {/* Nav Col 2: Astrological Methodology */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-widest text-gold-400 font-semibold">
              Methodology
            </h4>
            <ul className="space-y-2 text-sm text-mist-300">
              <li>
                <span className="hover:text-white transition cursor-default">Vedic Mulank &amp; Bhagyank</span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-default">Chaldean Acoustic Table</span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-default">Lo Shu Sacred 3×3 Grid</span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-default">9-Year Personal Epicycles</span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-default">Pythagorean Master Preserves</span>
              </li>
            </ul>
          </div>

          {/* Nav Col 3: Institutional & Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-widest text-gold-400 font-semibold">
              Enterprise &amp; Support
            </h4>
            <ul className="space-y-2 text-sm text-mist-300">
              <li>
                <a
                  href="https://divitech.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-gold-300 transition"
                >
                  divitech.in ↗
                </a>
              </li>
              <li>
                <a
                  href="mailto:support@cashngifts.in"
                  className="hover:text-gold-300 transition"
                >
                  support@cashngifts.in
                </a>
              </li>
              <li>
                <a
                  href="mailto:dipankar@cashngifts.in"
                  className="hover:text-gold-300 transition"
                >
                  Super Admin Upgrade
                </a>
              </li>
              <li>
                <span className="text-xs text-mist-400">
                  Divitech Technologies Pvt. Ltd.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Educational & Cultural Transparency Notice */}
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 space-y-2">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-gold-400/10 border border-gold-400/20 px-2.5 py-0.5 text-[11px] font-mono text-gold-300 font-semibold">
              {messages.disclaimer.badge}
            </span>
            <span className="text-xs font-semibold text-white">
              Classical Astrological &amp; Cultural Heritage Reference
            </span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-mist-300">
            {messages.disclaimer.full}
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/[0.06] pt-8 text-xs text-mist-400">
          <p>
            {messages.footer.copyright}
          </p>

          {/* Language Switcher */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-mist-300">Language:</span>
            <div
              className="inline-flex shrink-0 items-center rounded-full border border-white/10 bg-black/60 p-1"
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
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? "bg-gold-400 text-ink-950 shadow-md"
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

          <div className="flex items-center gap-2 font-mono text-xs text-mist-400">
            <span>Verified Vedic Computational Core</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
