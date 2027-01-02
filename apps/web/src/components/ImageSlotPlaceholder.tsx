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
  existingImageUrl,
  className = "",
}: ImageSlotPlaceholderProps) {
  // Pure clean banner image without any text overlays, badges, or debug drawers
  if (existingImageUrl) {
    return (
      <div
        id={`slot-${id}`}
        className={`relative overflow-hidden rounded-[24px] border border-white/10 bg-obsidian shadow-2xl ${className}`}
      >
        <div className="relative aspect-[21/9] sm:aspect-[2.8/1] max-h-[380px] w-full overflow-hidden">
          <img
            src={existingImageUrl}
            alt={title}
            className="h-full w-full object-cover object-center"
          />
        </div>
      </div>
    );
  }

  return null;
}
