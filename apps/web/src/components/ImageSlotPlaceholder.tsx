"use client";

import { useState } from "react";

interface ImageSlotPlaceholderProps {
  id: string;
  title: string;
  subtitle?: string;
  dimensions: string;
  aspectRatioLabel?: string;
  artDirection: string;
  geminiPrompt: string;
  existingImageUrl?: string;
  className?: string;
}

export function ImageSlotPlaceholder({
  id,
  title,
  subtitle,
  dimensions,
  aspectRatioLabel = "Widescreen Panorama",
  artDirection,
  geminiPrompt,
  existingImageUrl,
  className = "",
}: ImageSlotPlaceholderProps) {
  const [copied, setCopied] = useState(false);
  const [showPromptDetails, setShowPromptDetails] = useState(false);

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(geminiPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback if clipboard API not permitted
    }
  }

  // If an actual image is provided and exists, render the live image with subtle editorial overlay
  if (existingImageUrl) {
    return (
      <div
        className={`group relative overflow-hidden rounded-[26px] border border-white/[0.08] bg-obsidian shadow-2xl transition hover:border-gold-500/30 ${className}`}
      >
        <img
          src={existingImageUrl}
          alt={title}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/30 to-transparent p-6 flex flex-col justify-end">
          <span className="text-[10px] font-mono tracking-widest uppercase text-gold-400 font-semibold">
            {aspectRatioLabel} · {dimensions}
          </span>
          <h3 className="font-serif text-xl sm:text-2xl font-medium text-white mt-1">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-mist-300 mt-1 max-w-xl">{subtitle}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      id={`slot-${id}`}
      className={`relative overflow-hidden rounded-[26px] border border-dashed border-gold-500/30 bg-gradient-to-b from-[#14171E]/90 via-[#0E1015]/95 to-[#08090B] p-6 sm:p-8 backdrop-blur-xl shadow-2xl transition hover:border-gold-400/50 ${className}`}
    >
      {/* Background Sacred Geometric Halo */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold-500/5 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-royal-500/5 blur-3xl" />

      {/* Top Meta Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold-400/10 border border-gold-400/25 text-gold-400">
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-gold-400">
              Image Placeholder Slot
            </span>
            <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-mono text-mist-300">
              {dimensions} ({aspectRatioLabel})
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyPrompt}
          className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1.5 text-xs font-semibold text-gold-300 hover:bg-gold-400/20 active:scale-95 transition"
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          {copied ? "Prompt Copied! ✓" : "Copy Gemini Prompt"}
        </button>
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 py-6 text-center sm:py-8">
        {/* Sacred Geometry Decorative Crest */}
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold-500/20 bg-gradient-to-br from-gold-500/10 to-transparent shadow-inner">
          <svg
            className="h-7 w-7 text-gold-400/80"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <circle cx="12" cy="12" r="9" strokeDasharray="3 3" />
            <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" opacity="0.4" />
            <circle cx="12" cy="12" r="3" fill="currentColor" />
          </svg>
        </div>

        <h3 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-white">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-1.5 text-sm text-gold-300/80 font-medium">
            {subtitle}
          </p>
        )}
        <p className="mx-auto mt-2.5 max-w-xl text-xs sm:text-sm leading-relaxed text-mist-300">
          <span className="text-gold-400/90 font-semibold">Aesthetic Direction: </span>
          {artDirection}
        </p>

        {/* Toggle prompt preview */}
        <div className="mt-5">
          <button
            type="button"
            onClick={() => setShowPromptDetails(!showPromptDetails)}
            className="text-xs text-mist-400 hover:text-gold-300 underline underline-offset-4 transition inline-flex items-center gap-1"
          >
            <span>{showPromptDetails ? "Hide Prompt Specification" : "View Complete Prompt for Gemini"}</span>
            <svg
              className={`h-3 w-3 transition-transform ${showPromptDetails ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {showPromptDetails && (
          <div className="mt-4 text-left max-w-2xl mx-auto rounded-xl border border-white/[0.08] bg-black/50 p-4 font-mono text-xs text-mist-200 leading-relaxed shadow-inner">
            <div className="flex items-center justify-between mb-2 text-[10px] uppercase text-gold-400 font-semibold">
              <span>Ready-to-use Prompt</span>
              <span className="text-mist-400">Aspect Ratio: {aspectRatioLabel}</span>
            </div>
            <p className="select-all text-mist-100 whitespace-pre-wrap">{geminiPrompt}</p>
          </div>
        )}
      </div>
    </div>
  );
}
