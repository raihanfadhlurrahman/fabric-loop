"use client";

import { useState } from "react";
import Link from "next/link";
import { EcoImpactBadge } from "@/components/ui/EcoImpactBadge";
import type { MarketplaceMode } from "@/types";

interface HeroImpactBannerProps {
  mode: MarketplaceMode;
  totalWasteSavedKg: number;
}

const SLIDES = [
  {
    headline: "Textile Waste to Fashion",
    cta: "See All",
    bg: "bg-[#FEF9C3]",
  },
  {
    headline: "Karya Rework Pengrajin Lokal",
    cta: "Jelajah",
    bg: "bg-[#FFEDD5]",
  },
  {
    headline: "Kain Sisa Layak Pakai B2B",
    cta: "Cek Stok",
    bg: "bg-[#DCFCE7]",
  },
  {
    headline: "100% Transparan & Sirkular",
    cta: "Pelajari",
    bg: "bg-[#E0E7FF]",
  },
];

export function HeroImpactBanner({
  mode,
  totalWasteSavedKg,
}: HeroImpactBannerProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = SLIDES[activeSlide];
  const targetHref = mode === "B2B" ? "/katalog/kain" : "/katalog/rework";

  return (
    <section className="space-y-2.5">
      <div
        className={`relative overflow-hidden rounded-[22px] ${slide.bg} border border-[var(--color-ink)]/15 p-4 min-h-[132px] flex items-center justify-between gap-2 transition-colors duration-300`}
      >
        {/* Decorative Patchwork Textile Art on Right */}
        <div
          aria-hidden="true"
          className="absolute right-0 top-0 bottom-0 w-[45%] opacity-35 pointer-events-none"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=500&q=70"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FEF9C3] via-transparent to-transparent" />
        </div>

        <div className="space-y-3 max-w-[62%] relative z-10">
          <h2 className="font-display text-[21px] font-bold leading-[1.12] text-[var(--color-ink)]">
            {slide.headline}
          </h2>
          <Link
            href={targetHref}
            className="inline-block rounded-full bg-[var(--color-terracotta)] border border-[var(--color-ink)]/20 px-4 py-1.5 text-[12px] font-bold text-[var(--color-ink)] hover:bg-[var(--color-terracotta-hover)] hover:text-white transition shadow-xs"
          >
            {slide.cta}
          </Link>
        </div>

        <div className="shrink-0 relative z-10">
          <EcoImpactBadge
            valueText={`${totalWasteSavedKg.toLocaleString("id-ID")} kg`}
            size="lg"
          />
        </div>
      </div>

      {/* Pagination Dots */}
      <div className="flex items-center justify-center gap-1.5">
        {SLIDES.map((s, idx) => (
          <button
            key={s.headline}
            type="button"
            onClick={() => setActiveSlide(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              activeSlide === idx
                ? "w-4 bg-[var(--color-ink)]"
                : "w-1.5 bg-[var(--color-ink)]/25 hover:bg-[var(--color-ink)]/50"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
