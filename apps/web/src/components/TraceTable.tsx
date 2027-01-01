"use client";

import { useState } from "react";
import type { CalculationTraceStep } from "@divitech/numerology";

interface TraceTableProps {
  steps: CalculationTraceStep[];
  title: string;
  showLabel: string;
  hideLabel: string;
  defaultOpen?: boolean;
}

export function TraceTable({
  steps,
  title,
  showLabel,
  hideLabel,
  defaultOpen = false,
}: TraceTableProps) {
  const [open, setOpen] = useState(defaultOpen);

  if (steps.length === 0) return null;

  return (
    <div className="mt-4 border-t border-ink-700/60 pt-3">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs font-medium text-skysoft transition hover:bg-ink-950/70"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-royal-500" />
          {title} ({steps.length})
        </span>
        <span className="text-mist-400">{open ? hideLabel : showLabel}</span>
      </button>

      {open && (
        <div className="mt-2 overflow-x-auto rounded-lg border border-ink-700/60 bg-obsidian/80">
          <table className="w-full min-w-[420px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-ink-700/60 text-left text-mist-400">
                <th className="w-10 px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">Step</th>
                <th className="px-3 py-2 font-medium">Expression</th>
                <th className="px-3 py-2 text-right font-medium">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-700/40 font-mono">
              {steps.map((step) => (
                <tr key={`${step.step}-${step.label}`} className="hover:bg-ink-900/50">
                  <td className="px-3 py-2 tabular-nums text-mist-400">{step.step}</td>
                  <td className="px-3 py-2 font-sans text-mist-200">{step.label}</td>
                  <td className="px-3 py-2 text-skysoft/90 break-words">{step.expression}</td>
                  <td className="px-3 py-2 text-right font-semibold tabular-nums text-mist-50">
                    {step.result}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
