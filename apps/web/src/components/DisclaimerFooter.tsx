"use client";

import type { Messages } from "@divitech/data";

interface DisclaimerFooterProps {
  messages: Messages;
  rulePackVersion: string;
  rulePackSource: "local" | "jsdelivr";
}

export function DisclaimerFooter({
  messages,
  rulePackVersion,
  rulePackSource,
}: DisclaimerFooterProps) {
  return (
    <footer className="mt-16 border-t border-ink-700/60 bg-ink-950/70">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="rounded-xl border border-ink-700/60 bg-ink-900/70 p-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex shrink-0 rounded-full border border-skysoft/30 bg-royal-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-skysoft">
              {messages.disclaimer.badge}
            </span>
            <p className="text-xs leading-relaxed text-mist-400">
              {messages.disclaimer.full}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-mist-400 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-medium text-mist-200">
              {messages.footer.copyright}
            </span>
            <a
              href="https://divitech.in"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-skysoft"
            >
              {messages.footer.website}: divitech.in
            </a>
            <a
              href="mailto:support@cashngifts.in"
              className="transition hover:text-skysoft"
            >
              {messages.footer.contact}: support@cashngifts.in
            </a>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-ink-700/60 bg-obsidian px-2.5 py-1 font-mono text-[11px] text-mist-400">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-skysoft" />
            <span>
              {messages.footer.dataPack} v{rulePackVersion} •{" "}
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
