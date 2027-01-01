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
    <footer className="mt-16 border-t border-ink-700/45">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <p className="max-w-3xl text-xs leading-relaxed text-mist-400/85">
          <span className="font-medium text-mist-200">
            {messages.disclaimer.badge}.
          </span>{" "}
          {messages.disclaimer.full}
        </p>

        <div className="mt-6 flex flex-col justify-between gap-3 border-t border-ink-700/35 pt-5 text-xs text-mist-400 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="text-mist-200">{messages.footer.copyright}</span>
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

          <span className="font-mono text-[11px] tabular-nums text-mist-400/75">
            {messages.footer.dataPack} v{rulePackVersion} ·{" "}
            {rulePackSource === "jsdelivr"
              ? messages.footer.cdnMode
              : messages.footer.localMode}
          </span>
        </div>
      </div>
    </footer>
  );
}
