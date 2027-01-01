"use client";

import React, { useState, useId } from "react";
import type {
  FiveYearForecastItem,
  LoShuCell,
  StandaloneReportResult,
} from "@divitech/numerology";
import { generateStandaloneReport } from "@divitech/numerology";

export function ExecutiveReportView() {
  const [fullName, setFullName] = useState<string>("Aarav Kapoor");
  const [dob, setDob] = useState<string>("1994-08-29");
  const [refYear, setRefYear] = useState<number>(2027);
  const [activeForecastYear, setActiveForecastYear] = useState<number>(2027);
  const [hoveredCell, setHoveredCell] = useState<LoShuCell | null>(null);

  const nameInputId = useId();
  const dobInputId = useId();
  const refYearInputId = useId();

  // Generate the standalone profile report
  const report: StandaloneReportResult = React.useMemo(() => {
    try {
      return generateStandaloneReport({
        fullName: fullName.trim() || "Aarav Kapoor",
        dob: dob || "1994-08-29",
        referenceYear: refYear || 2027,
      });
    } catch {
      return generateStandaloneReport({
        fullName: "Aarav Kapoor",
        dob: "1994-08-29",
        referenceYear: 2027,
      });
    }
  }, [fullName, dob, refYear]);

  const selectedForecast: FiveYearForecastItem | undefined =
    report.fiveYearForecast.find((f) => f.year === activeForecastYear) ??
    report.fiveYearForecast[0];

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="space-y-10">
      {/* Interactive Controls / Input Bar (Hidden in Print) */}
      <section className="print:hidden rounded-2xl border border-white/10 bg-[#0E1014]/90 p-6 backdrop-blur-xl shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" />
              Standalone Numerology Dossier & Printable PDF
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">
              Indian & Chaldean Executive Numerology Profile
            </h2>
            <p className="text-sm text-neutral-400 max-w-2xl">
              Enter any individual&apos;s details to generate an isolated, highly detailed interactive dashboard and an executive 2-page printable A4 PDF report with Lo Shu Grid, Chaldean name roots, and a 2027–2031 forecast.
            </p>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:from-blue-500 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-black shrink-0"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              />
            </svg>
            Print / Export 2-Page A4 PDF
          </button>
        </div>

        {/* Input fields */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10">
          <div>
            <label
              htmlFor={nameInputId}
              className="block text-xs font-medium text-neutral-300 uppercase tracking-wider mb-1"
            >
              Full Name
            </label>
            <input
              id={nameInputId}
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Aryan Sharma"
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor={dobInputId}
              className="block text-xs font-medium text-neutral-300 uppercase tracking-wider mb-1"
            >
              Date of Birth (YYYY-MM-DD or DD-MM-YYYY)
            </label>
            <input
              id={dobInputId}
              type="text"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              placeholder="e.g. 1994-08-29 or 29-08-1994"
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor={refYearInputId}
              className="block text-xs font-medium text-neutral-300 uppercase tracking-wider mb-1"
            >
              5-Year Forecast Base Year
            </label>
            <select
              id={refYearInputId}
              value={refYear}
              onChange={(e) => {
                const y = parseInt(e.target.value, 10);
                setRefYear(y);
                setActiveForecastYear(y);
              }}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value={2027} className="bg-[#0E1014] text-white">2027 (2027 – 2031)</option>
              <option value={2026} className="bg-[#0E1014] text-white">2026 (2026 – 2030)</option>
              <option value={2028} className="bg-[#0E1014] text-white">2028 (2028 – 2032)</option>
            </select>
          </div>
        </div>
      </section>

      {/* =========================================================================
          PRINT & SCREEN CONTAINER
          On screen: sleek Obsidian / Apple Glass card styling.
          On print: crisp warm cream background, slate/navy executive typography.
          ========================================================================= */}
      <div className="report-print-container space-y-8 print:space-y-0 print:p-0">
        {/* ==================== PAGE 1 OF 2 ==================== */}
        <div className="print:page print:break-after-page space-y-6">
          {/* Header & Hero Card */}
          <section className="rounded-2xl border border-white/10 bg-[#0E1014] p-6 lg:p-8 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:text-slate-900 print:shadow-none">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-5 print:border-slate-300 print:pb-3 gap-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-sky-400 font-semibold print:text-blue-700">
                  CONFIDENTIAL EXECUTIVE DOSSIER · VEDIC & CHALDEAN NUMEROLOGY
                </span>
                <h1 className="text-3xl font-bold tracking-tight text-white print:text-slate-900 mt-1">
                  {report.input.fullName}
                </h1>
                <p className="text-sm text-neutral-400 print:text-slate-600 mt-0.5">
                  DOB: <span className="font-mono font-medium text-neutral-200 print:text-slate-800">{report.input.dob}</span> · Standard Reference Window: {report.input.referenceYear}–{report.input.referenceYear + 4}
                </p>
              </div>

              <div className="text-right">
                <div className="text-xs font-medium text-neutral-400 print:text-slate-500">
                  Divitech Jyotish Platform
                </div>
                <div className="text-[11px] text-neutral-500 print:text-slate-400 font-mono">
                  {report.generatedAt.slice(0, 10)} · Verified Output
                </div>
              </div>
            </div>

            {/* Core Metrics Triad */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 print:mt-3 print:gap-3">
              {/* Mulank */}
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 print:border-slate-200 print:bg-slate-50">
                <div className="text-[11px] uppercase tracking-wider text-neutral-400 print:text-slate-600 font-medium">
                  Mulank (Driver / Birth)
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-black tracking-tight text-white print:text-blue-900">
                    {report.hero.mulank.formatted}
                  </span>
                  <span className="text-xs font-semibold text-sky-400 print:text-blue-700">
                    {report.hero.mulank.planet.english}
                  </span>
                </div>
                <div className="text-xs text-neutral-400 print:text-slate-600 mt-1">
                  Ruling Deity: <span className="text-neutral-200 print:text-slate-800 font-medium">{report.hero.mulank.planet.sanskrit}</span>
                </div>
                <div className="text-[11px] text-neutral-400 print:text-slate-500 font-mono mt-1">
                  Calc: {report.hero.mulank.formula}
                </div>
              </div>

              {/* Bhagyank */}
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 print:border-slate-200 print:bg-slate-50">
                <div className="text-[11px] uppercase tracking-wider text-neutral-400 print:text-slate-600 font-medium">
                  Bhagyank (Conductor / Destiny)
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-black tracking-tight text-white print:text-blue-900">
                    {report.hero.bhagyank.formatted}
                  </span>
                  <span className="text-xs font-semibold text-indigo-400 print:text-indigo-700">
                    {report.hero.bhagyank.planet.english}
                  </span>
                </div>
                <div className="text-xs text-neutral-400 print:text-slate-600 mt-1">
                  Ruling Deity: <span className="text-neutral-200 print:text-slate-800 font-medium">{report.hero.bhagyank.planet.sanskrit}</span>
                </div>
                <div className="text-[11px] text-neutral-400 print:text-slate-500 font-mono mt-1">
                  Calc: {report.hero.bhagyank.formula}
                </div>
              </div>

              {/* Chaldean Full Name */}
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 print:border-slate-200 print:bg-slate-50">
                <div className="text-[11px] uppercase tracking-wider text-neutral-400 print:text-slate-600 font-medium">
                  Chaldean Name (Namank)
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-black tracking-tight text-white print:text-blue-900">
                    {report.hero.chaldeanName.fullName.formatted}
                  </span>
                  <span className="text-xs font-semibold text-purple-400 print:text-purple-700">
                    {report.hero.chaldeanName.fullName.planet.english}
                  </span>
                </div>
                <div className="text-xs text-neutral-400 print:text-slate-600 mt-1">
                  Public Resonance: <span className="text-neutral-200 print:text-slate-800 font-medium">{report.hero.chaldeanName.fullName.planet.sanskrit}</span>
                </div>
                <div className="text-[11px] text-neutral-400 print:text-slate-500 font-mono mt-1 truncate">
                  Compound: {report.hero.chaldeanName.fullName.compound} → Root {report.hero.chaldeanName.fullName.root}
                </div>
              </div>
            </div>

            {/* Core Essence Statement */}
            <div className="mt-5 rounded-xl border border-sky-500/20 bg-sky-500/5 p-4 print:border-blue-200 print:bg-blue-50/50">
              <div className="text-[11px] uppercase tracking-wider text-sky-400 print:text-blue-800 font-bold mb-1">
                Core Essence Analysis
              </div>
              <p className="text-sm leading-relaxed text-neutral-200 print:text-slate-800">
                {report.hero.coreEssence}
              </p>
            </div>
          </section>

          {/* Complete Numerology Summary Table */}
          <section className="rounded-2xl border border-white/10 bg-[#0E1014] p-6 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <h3 className="text-base font-semibold tracking-tight text-white print:text-slate-900 mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              Complete Numerology Parameters & Formula Breakdown
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-neutral-300 print:text-slate-700">
                <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-neutral-400 print:border-slate-200 print:text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Number Type</th>
                    <th className="py-2.5 px-3 font-semibold">Calculation Steps</th>
                    <th className="py-2.5 px-3 font-semibold">Value & Planet</th>
                    <th className="py-2.5 px-3 font-semibold">Key Significance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 print:divide-slate-200">
                  {report.summaryTable.map((row, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02] print:hover:bg-transparent">
                      <td className="py-2 px-3 font-medium text-white print:text-slate-900 whitespace-nowrap">
                        {row.numberType}
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px] text-neutral-400 print:text-slate-600 max-w-xs truncate">
                        {row.calculation}
                      </td>
                      <td className="py-2 px-3 font-semibold text-sky-400 print:text-blue-800 whitespace-nowrap">
                        {row.valueAndPlanet}
                      </td>
                      <td className="py-2 px-3 text-neutral-300 print:text-slate-700 text-[11px]">
                        {row.keyMeaning}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Life Pillars (4-Card Grid) */}
          <section className="rounded-2xl border border-white/10 bg-[#0E1014] p-6 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <h3 className="text-base font-semibold tracking-tight text-white print:text-slate-900 mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              Strategic Life Pillars (Career, Wealth, Vitality & Relationship)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:gap-3">
              {/* Career */}
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-400 print:text-blue-800">
                    {report.lifePillars.career.title}
                  </span>
                  <span className="text-[10px] rounded bg-blue-500/10 px-2 py-0.5 text-blue-300 print:bg-blue-100 print:text-blue-800 font-mono">
                    Driver {report.hero.mulank.root}
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.career.guidance}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {report.lifePillars.career.strengths.map((s, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-neutral-300 print:bg-white print:border print:border-slate-300 print:text-slate-800"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Money & Wealth */}
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 print:text-emerald-800">
                    {report.lifePillars.money.title}
                  </span>
                  <span className="text-[10px] rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-300 print:bg-emerald-100 print:text-emerald-800 font-mono">
                    Destiny {report.hero.bhagyank.root}
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.money.guidance}
                </p>
                <p className="mt-2 text-[11px] text-neutral-400 print:text-slate-600 italic">
                  Dynamic: {report.lifePillars.money.financialTendency}
                </p>
              </div>

              {/* Health & Vitality */}
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-400 print:text-rose-800">
                    {report.lifePillars.health.title}
                  </span>
                  <span className="text-[10px] rounded bg-rose-500/10 px-2 py-0.5 text-rose-300 print:bg-rose-100 print:text-rose-800 font-mono">
                    Prana
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.health.vitalityAdvice}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {report.lifePillars.health.vulnerabilities.map((v, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center rounded-md bg-rose-500/10 px-2 py-0.5 text-[10px] text-rose-300 print:bg-rose-50 print:border print:border-rose-200 print:text-rose-800"
                    >
                      Watch: {v}
                    </span>
                  ))}
                </div>
              </div>

              {/* Love & Relationships */}
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 print:border-slate-200 print:bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-400 print:text-purple-800">
                    {report.lifePillars.love.title}
                  </span>
                  <span className="text-[10px] rounded bg-purple-500/10 px-2 py-0.5 text-purple-300 print:bg-purple-100 print:text-purple-800 font-mono">
                    Harmony
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-300 print:text-slate-700 leading-relaxed">
                  {report.lifePillars.love.guidance}
                </p>
                <p className="mt-2 text-[11px] text-neutral-400 print:text-slate-600 italic">
                  Archetype: {report.lifePillars.love.relationshipDynamic}
                </p>
              </div>
            </div>
          </section>

          {/* Page 1 Footer */}
          <div className="pt-2 border-t border-white/10 print:border-slate-300 flex items-center justify-between text-[11px] text-neutral-400 print:text-slate-600">
            <span>Personal Numerology Guide Prepared for {report.input.fullName} ({report.input.dob}) | Indian & Chaldean Numerology</span>
            <span className="font-mono font-medium">Page 1 of 2</span>
          </div>
        </div>

        {/* ==================== PAGE 2 OF 2 ==================== */}
        <div className="print:page print:pt-4 space-y-6">
          {/* Lo Shu Grid Visualization & Planes */}
          <section className="rounded-2xl border border-white/10 bg-[#0E1014] p-6 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold tracking-tight text-white print:text-slate-900 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Lo Shu 3x3 Grid & Planes Analysis
                </h3>
                <p className="text-xs text-neutral-400 print:text-slate-600">
                  Full DOB digits + Bhagyank digit mapped into traditional quadrants (Row 1: 4-9-2 | Row 2: 3-5-7 | Row 3: 8-1-6)
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1.5 text-emerald-400 print:text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> Present
                </span>
                <span className="flex items-center gap-1.5 text-amber-400 print:text-amber-700">
                  <span className="h-2 w-2 rounded-full bg-amber-500" /> Repeated
                </span>
                <span className="flex items-center gap-1.5 text-neutral-500 print:text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-neutral-600 print:bg-slate-300" /> Missing
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 print:gap-4 items-start">
              {/* 3x3 Grid Box */}
              <div className="md:col-span-5 flex flex-col items-center">
                <div className="grid grid-cols-3 gap-2.5 w-full max-w-[280px] p-3 rounded-2xl border border-white/10 bg-black/40 print:border-slate-300 print:bg-slate-100">
                  {report.loShu.grid.flat().map((cell) => {
                    const isMissing = cell.status === "missing";
                    const isRepeated = cell.status === "repeated";
                    const isPresent = cell.status === "present";
                    const hasNameSupply = isMissing && cell.suppliedBy.length > 0;

                    return (
                      <div
                        key={cell.number}
                        onMouseEnter={() => setHoveredCell(cell)}
                        onMouseLeave={() => setHoveredCell(null)}
                        className={`relative flex flex-col items-center justify-center rounded-xl p-3 h-20 transition-all cursor-pointer border ${
                          isRepeated
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-200 print:border-amber-400 print:bg-amber-50 print:text-amber-900"
                            : isPresent
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200 print:border-emerald-400 print:bg-emerald-50 print:text-emerald-900"
                            : "border-white/5 bg-white/[0.02] text-neutral-600 print:border-slate-200 print:bg-white print:text-slate-400"
                        } hover:scale-105 hover:z-10`}
                      >
                        <span className="text-2xl font-black font-mono">
                          {cell.number}
                        </span>
                        <div className="flex items-center gap-1 mt-1 text-[10px]">
                          {cell.count > 0 ? (
                            <span className="font-semibold">
                              x{cell.count}
                            </span>
                          ) : (
                            <span className="text-[9px] uppercase tracking-wider opacity-60">
                              {hasNameSupply ? "Name Aux" : "None"}
                            </span>
                          )}
                        </div>

                        {hasNameSupply && (
                          <span className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 rounded-full bg-sky-500 text-[8px] font-bold text-white flex items-center justify-center shadow">
                            ★
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Grid Legend / Hover Detail */}
                <div className="mt-2 text-center text-xs text-neutral-400 print:text-slate-600">
                  {hoveredCell ? (
                    <div className="rounded-lg bg-white/5 px-3 py-1.5 border border-white/10 print:hidden">
                      <span className="font-bold text-white">Number {hoveredCell.number}</span>: {hoveredCell.element} element ({hoveredCell.direction}) · {hoveredCell.significance}
                      {hoveredCell.suppliedBy.length > 0 && (
                        <span className="text-sky-300 ml-1 font-medium">
                          (Supplied by {hoveredCell.suppliedBy.join(", ")})
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="italic print:hidden">Hover over any grid cell to view direction, element & significance.</span>
                  )}
                </div>
              </div>

              {/* Planes Summary */}
              <div className="md:col-span-7 space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-neutral-300 print:text-slate-700">
                  Dominant & Completed Planes
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {report.loShu.planes.map((plane) => (
                    <div
                      key={plane.id}
                      className={`rounded-lg p-2.5 border ${
                        plane.isComplete
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200 print:border-emerald-300 print:bg-emerald-50 print:text-emerald-900"
                          : "border-white/5 bg-white/[0.02] text-neutral-400 print:border-slate-200 print:bg-slate-50 print:text-slate-600"
                      }`}
                    >
                      <div className="flex items-center justify-between font-medium">
                        <span className="truncate">{plane.name}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 print:bg-white">
                          {plane.presentCount}/3
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-tight opacity-90 truncate">
                        {plane.description}
                      </p>
                    </div>
                  ))}
                </div>

                {report.loShu.missingNumbers.length > 0 && (
                  <div className="mt-2 text-xs text-neutral-400 print:text-slate-600">
                    <span className="font-semibold text-amber-300 print:text-amber-800">Missing Numbers: </span>
                    {report.loShu.missingNumbers.map((n) => {
                      const supplied = report.loShu.flatGrid[n]?.suppliedBy ?? [];
                      return (
                        <span key={n} className="inline-block mr-2 font-mono">
                          [{n}]
                          {supplied.length > 0 && (
                            <span className="text-sky-400 print:text-blue-700 text-[10px] ml-0.5">
                              (Supplied by {supplied.join("+")})
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 5-Year Forecast (2027–2031) */}
          <section className="rounded-2xl border border-white/10 bg-[#0E1014] p-6 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-base font-semibold tracking-tight text-white print:text-slate-900 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  5-Year Personal Year Forecast ({report.input.referenceYear} – {report.input.referenceYear + 4})
                </h3>
                <p className="text-xs text-neutral-400 print:text-slate-600">
                  Calculated as: Birth Day + Birth Month + Universal Year
                </p>
              </div>

              {/* Interactive Year Selector (Hidden on Print) */}
              <div className="print:hidden flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10">
                {report.fiveYearForecast.map((f) => (
                  <button
                    key={f.year}
                    type="button"
                    onClick={() => setActiveForecastYear(f.year)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      activeForecastYear === f.year
                        ? "bg-blue-600 text-white shadow"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {f.year} (PY {f.personalYear})
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Selected Year Highlight (Screen view) */}
            {selectedForecast && (
              <div className="print:hidden mb-4 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-white">
                      Year {selectedForecast.year}: Personal Year {selectedForecast.personalYear}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-semibold border border-blue-400/30">
                      {selectedForecast.planet.english}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium">
                      {selectedForecast.outlookBadge}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-neutral-400">
                    {selectedForecast.calculationFormula}
                  </div>
                </div>
                <p className="mt-2 text-xs text-neutral-200 leading-relaxed">
                  <strong className="text-sky-300">Theme: </strong>{selectedForecast.whatToExpect}
                </p>
                <p className="mt-1 text-xs text-neutral-300 leading-relaxed">
                  <strong className="text-emerald-300">Strategic Directive: </strong>{selectedForecast.actionPlan}
                </p>
              </div>
            )}

            {/* Complete Forecast Table (Used in Print and Screen) */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-neutral-300 print:text-slate-700">
                <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-neutral-400 print:border-slate-200 print:text-slate-600">
                  <tr>
                    <th className="py-2 px-2.5 font-semibold">Year</th>
                    <th className="py-2 px-2.5 font-semibold">Personal Year & Planet</th>
                    <th className="py-2 px-2.5 font-semibold">Outlook</th>
                    <th className="py-2 px-2.5 font-semibold">What to Expect & Action Strategy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 print:divide-slate-200">
                  {report.fiveYearForecast.map((f) => (
                    <tr
                      key={f.year}
                      className={`hover:bg-white/[0.02] print:hover:bg-transparent ${
                        activeForecastYear === f.year ? "bg-white/[0.04] print:bg-transparent" : ""
                      }`}
                    >
                      <td className="py-2 px-2.5 font-bold text-white print:text-slate-900 font-mono">
                        {f.year}
                      </td>
                      <td className="py-2 px-2.5 font-semibold text-sky-400 print:text-blue-800 whitespace-nowrap">
                        PY {f.personalYear} ({f.planet.english})
                      </td>
                      <td className="py-2 px-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            f.outlookBadge === "Excellent"
                              ? "bg-emerald-500/20 text-emerald-300 print:bg-emerald-100 print:text-emerald-800"
                              : f.outlookBadge === "Very Good"
                              ? "bg-blue-500/20 text-blue-300 print:bg-blue-100 print:text-blue-800"
                              : f.outlookBadge === "Careful"
                              ? "bg-amber-500/20 text-amber-300 print:bg-amber-100 print:text-amber-800"
                              : f.outlookBadge === "Completion"
                              ? "bg-purple-500/20 text-purple-300 print:bg-purple-100 print:text-purple-800"
                              : "bg-neutral-500/20 text-neutral-300 print:bg-slate-100 print:text-slate-800"
                          }`}
                        >
                          {f.outlookBadge}
                        </span>
                      </td>
                      <td className="py-2 px-2.5 text-[11px] text-neutral-300 print:text-slate-700 leading-tight">
                        <span className="font-medium text-white print:text-slate-900">{f.whatToExpect} </span>
                        <span className="text-neutral-400 print:text-slate-600">{f.actionPlan}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Practical Action Plan & Core Principle */}
          <section className="rounded-2xl border border-white/10 bg-[#0E1014] p-6 backdrop-blur-xl shadow-xl print:border-slate-300 print:bg-white print:p-4 print:shadow-none">
            <h3 className="text-base font-semibold tracking-tight text-white print:text-slate-900 mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Practical Alignment & Executive Directives
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:gap-3 text-xs">
              {/* Name & Signature */}
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 print:border-slate-200 print:bg-slate-50">
                <div className="font-bold text-sky-400 print:text-blue-800 uppercase tracking-wider text-[11px] mb-1">
                  Name & Signature Optimization
                </div>
                <p className="text-neutral-300 print:text-slate-700 leading-relaxed">
                  {report.actionPlan.nameAndSignatureGuidance.nameAnalysis}
                </p>
                <p className="mt-1.5 text-neutral-400 print:text-slate-600 italic">
                  <strong>Signature Rule: </strong>
                  {report.actionPlan.nameAndSignatureGuidance.signatureRecommendation}
                </p>
              </div>

              {/* Favorable Factors */}
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 print:border-slate-200 print:bg-slate-50">
                <div className="font-bold text-emerald-400 print:text-emerald-800 uppercase tracking-wider text-[11px] mb-1">
                  Favorable Vibrational Factors
                </div>
                <div className="space-y-1 text-neutral-300 print:text-slate-700 text-[11px]">
                  <div>
                    <span className="text-neutral-400 print:text-slate-500">Auspicious Dates: </span>
                    <span className="font-mono text-emerald-300 print:text-emerald-800 font-semibold">
                      {report.actionPlan.favorableFactors.favorableDates.join(", ")}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-400 print:text-slate-500">Favorable Weekdays: </span>
                    <span>{report.actionPlan.favorableFactors.favorableWeekdays.join(", ")}</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 print:text-slate-500">Harmonious Colors: </span>
                    <span>{report.actionPlan.favorableFactors.favorableColors.join(", ")}</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 print:text-slate-500">Lucky Asset Totals: </span>
                    <span className="font-mono font-medium">
                      Sum reducing to {report.actionPlan.favorableFactors.luckyAssetTotals.join(" or ")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Core Life Principle Takeaway */}
            <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 print:border-amber-300 print:bg-amber-50/60">
              <div className="text-[11px] uppercase tracking-wider text-amber-400 print:text-amber-900 font-bold mb-0.5">
                Core Life Principle
              </div>
              <p className="text-xs leading-relaxed text-neutral-200 print:text-slate-800 font-medium">
                {report.actionPlan.coreLifePrinciple}
              </p>
            </div>
          </section>

          {/* Page 2 Footer & Compliance Notice */}
          <div className="pt-2 border-t border-white/10 print:border-slate-300 flex flex-col sm:flex-row items-center justify-between text-[11px] text-neutral-400 print:text-slate-600 gap-1">
            <span>
              Personal Numerology Guide Prepared for {report.input.fullName} ({report.input.dob}) | Indian & Chaldean Numerology
            </span>
            <span className="font-mono font-medium">Page 2 of 2</span>
          </div>

          <p className="text-[10px] text-neutral-500 print:text-slate-400 text-center italic">
            Notice: Numerology and Vedic analysis provide philosophical, archetypal and symbolic perspectives for personal reflection. They do not constitute scientific, medical, psychological, legal, or investment advice.
          </p>
        </div>
      </div>
    </div>
  );
}
