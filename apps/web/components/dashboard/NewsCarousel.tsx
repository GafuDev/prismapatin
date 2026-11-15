"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";

export interface NewsBannerItem {
  id: string;
  title: string;
  description: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
  color: string;
  icon: string | null;
}

function CarouselBody({ item }: { item: NewsBannerItem }) {
  return (
    <div className="flex items-start gap-3 relative z-10">
      {item.icon && <span className="text-2xl shrink-0">{item.icon}</span>}
      <div className="flex-1 min-w-0">
        <p className="text-base font-black leading-tight">{item.title}</p>
        {item.description && (
          <p className="text-xs text-white/90 mt-1 line-clamp-2">{item.description}</p>
        )}
        {item.ctaLabel && item.ctaUrl && (
          <a
            href={item.ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 mt-3 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm text-xs font-bold hover:bg-white/30 transition-colors"
          >
            {item.ctaLabel}
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
}

function CarouselControls({
  count,
  index,
  onPrev,
  onNext,
  onSelect,
}: {
  count: number;
  index: number;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (i: number) => void;
}) {
  if (count <= 1) return null;
  return (
    <>
      <button
        type="button"
        onClick={onPrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white cursor-pointer z-10"
        aria-label="Anterior"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={onNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white cursor-pointer z-10"
        aria-label="Siguiente"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
      <div className="absolute bottom-2 inset-x-0 flex justify-center gap-1.5 z-10">
        {Array.from({ length: count }).map((_, i) => (
          <button
            key={`dot-${i}`}
            type="button"
            onClick={() => onSelect(i)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              i === index ? "bg-white w-4" : "bg-white/50 w-1.5"
            }`}
            aria-label={`Ir a banner ${i + 1}`}
          />
        ))}
      </div>
    </>
  );
}

export default function NewsCarousel({ banners }: { banners: NewsBannerItem[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0 || !banners[0]) return null;
  const current = banners[index] ?? banners[0];

  const handlePrev = () => setIndex((prev) => (prev - 1 + banners.length) % banners.length);
  const handleNext = () => setIndex((prev) => (prev + 1) % banners.length);

  return (
    <div
      className="rounded-3xl p-5 relative overflow-hidden text-white shadow-sm"
      style={{
        background: `linear-gradient(135deg, ${current.color} 0%, ${current.color}dd 100%)`,
      }}
    >
      <CarouselBody item={current} />
      <CarouselControls
        count={banners.length}
        index={index}
        onPrev={handlePrev}
        onNext={handleNext}
        onSelect={setIndex}
      />
    </div>
  );
}
