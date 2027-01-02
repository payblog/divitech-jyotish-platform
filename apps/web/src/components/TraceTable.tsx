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
    <div className="mt-6 pt-4 border-t border-white/[0.06]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] px-5 py-3 text-left text-xs transition hover:border-gold-400/30 hover:bg-white/[0.04]"
        aria-expanded={open}
      >
        <span className="font-medium text-mist-200 flex items-center gap-2">
          <span className="text-gold-400 font-serif text-sm">ƒ(x)</span>
          <span>{title}</span>
          <span className="rounded-full bg-white/[0.08] px-2 py-0.5 font-mono text-[10px] text-mist-400">
            {steps.length} steps
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-gold-400 text-xs">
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
        <div className="mt-3 overflow-x-auto rounded-2xl border border-white/[0.08] bg-black/60 p-2 shadow-inner">
          <table className="w-full min-w-[480px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] text-left text-[11px] font-mono text-mist-400">
                <th className="w-12 px-4 py-2.5 font-semibold">#</th>
                <th className="px-4 py-2.5 font-semibold">Mathematical Step</th>
                <th className="px-4 py-2.5 font-semibold">Deterministic Expression</th>
                <th className="px-4 py-2.5 text-right font-semibold">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {steps.map((step) => (
                <tr key={`${step.step}-${step.label}`} className="hover:bg-white/[0.02] transition">
                  <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-mist-400">
                    {step.step}
                  </td>
                  <td className="px-4 py-3 text-mist-200 font-medium">{step.label}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-skysoft/90">
                    {step.expression}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[11px] font-bold tabular-nums text-gold-300">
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
