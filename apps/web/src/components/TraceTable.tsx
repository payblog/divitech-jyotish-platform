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
    <div className="mt-5 border-t border-ink-700/45 pt-3">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="group flex w-full items-center justify-between py-1 text-left text-xs transition"
        aria-expanded={open}
      >
        <span className="font-medium text-mist-400 transition group-hover:text-mist-200">
          {title}
          <span className="ml-1.5 font-mono text-[11px] text-mist-400/70">
            ({steps.length})
          </span>
        </span>
        <span className="flex items-center gap-1.5 text-[11px] text-mist-400 transition group-hover:text-mist-50">
          <span>{open ? hideLabel : showLabel}</span>
          <svg
            viewBox="0 0 16 16"
            className={`h-3.5 w-3.5 transition-transform duration-150 ${
              open ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      </button>

      {open && (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-ink-700/45 text-left text-[11px] text-mist-400/80">
                <th className="w-8 py-2 pr-2 font-normal">#</th>
                <th className="py-2 pr-4 font-normal">Step</th>
                <th className="py-2 pr-4 font-normal">Expression</th>
                <th className="py-2 text-right font-normal">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-700/30">
              {steps.map((step) => (
                <tr
                  key={`${step.step}-${step.label}`}
                  className="transition-colors hover:bg-ink-950/60"
                >
                  <td className="py-2 pr-2 font-mono text-[11px] tabular-nums text-mist-400/60">
                    {step.step}
                  </td>
                  <td className="py-2 pr-4 text-mist-200">{step.label}</td>
                  <td className="py-2 pr-4 font-mono text-[11px] text-mist-400">
                    {step.expression}
                  </td>
                  <td className="py-2 text-right font-mono text-[11px] font-medium tabular-nums text-mist-50">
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
