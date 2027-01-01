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
    <div className="mt-5">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-2xl border border-ink-700/50 bg-obsidian/70 px-4 py-2.5 text-left text-xs transition hover:border-ink-700 hover:bg-ink-950"
        aria-expanded={open}
      >
        <span className="font-medium text-mist-200">
          {title}
          <span className="ml-2 font-mono text-[11px] text-mist-400">
            {steps.length}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-skysoft">
          <span>{open ? hideLabel : showLabel}</span>
          <svg
            viewBox="0 0 16 16"
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="mt-2.5 overflow-x-auto rounded-2xl border border-ink-700/50 bg-obsidian/85 p-1">
          <table className="w-full min-w-[420px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-ink-700/40 text-left text-[11px] text-mist-400">
                <th className="w-9 px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">Step</th>
                <th className="px-3 py-2 font-medium">Expression</th>
                <th className="px-3 py-2 text-right font-medium">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-700/30">
              {steps.map((step) => (
                <tr key={`${step.step}-${step.label}`} className="hover:bg-ink-900/50">
                  <td className="px-3 py-2.5 font-mono text-[11px] tabular-nums text-mist-400">
                    {step.step}
                  </td>
                  <td className="px-3 py-2.5 text-mist-200">{step.label}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-skysoft/90">
                    {step.expression}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-[11px] font-semibold tabular-nums text-mist-50">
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
