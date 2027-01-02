"use client";

interface ImageSlotPlaceholderProps {
  id: string;
  title: string;
  subtitle?: string;
  dimensions?: string;
  aspectRatioLabel?: string;
  artDirection?: string;
  geminiPrompt?: string;
  existingImageUrl?: string;
  className?: string;
}

export function ImageSlotPlaceholder({
  id,
  title,
  subtitle,
  existingImageUrl,
  className = "",
}: ImageSlotPlaceholderProps) {
  if (!existingImageUrl) return null;

  return (
    <section
      id={`slot-${id}`}
      className={`relative overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.02] p-4 sm:p-6 backdrop-blur-xl shadow-2xl ${className}`}
    >
      {/* Clean Editorial Heading Giving Context & Meaning */}
      <div className="mb-3.5 space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-400">
            Astrological Visual Synthesis
          </span>
        </div>
        <h2 className="text-base sm:text-xl font-bold tracking-tight text-white">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-mist-300 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {/* Frame for the High-Resolution Banner */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-white/10 aspect-[16/9] sm:aspect-[21/9] max-h-[360px] bg-obsidian">
        <img
          src={existingImageUrl}
          alt={title}
          className="h-full w-full object-cover object-center"
          loading="lazy"
        />
      </div>
    </section>
  );
}