"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface TopAppBarProps {
  variant: "catalog-b2b" | "catalog-b2c" | "detail";
  title: string;
}

export function TopAppBar({ variant, title }: TopAppBarProps) {
  const router = useRouter();

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  if (variant === "detail") {
    return (
      <header className="sticky top-0 z-30 bg-[var(--color-cream)]/95 backdrop-blur-sm px-4 py-3.5 flex items-center justify-between">
        <button
          type="button"
          onClick={handleBack}
          className="p-1.5 -ml-1.5 rounded-full hover:bg-black/5 transition"
          aria-label="Kembali ke halaman sebelumnya"
        >
          <ArrowLeft className="w-5 h-5 text-[var(--color-ink)]" />
        </button>
        <h1 className="font-display text-lg font-bold tracking-wide uppercase text-[var(--color-ink)] truncate max-w-[75%]">
          {title}
        </h1>
        <span className="w-8" aria-hidden="true" />
      </header>
    );
  }

  const headerBg =
    variant === "catalog-b2b"
      ? "bg-[var(--color-mint)]"
      : "bg-[var(--color-sunflower)]";

  const modeBadge = variant === "catalog-b2b" ? "Kain Sisa" : "Karya Rework";

  return (
    <header
      className={`${headerBg} px-4 pt-4 pb-5 rounded-b-[24px] flex items-center justify-between`}
    >
      <button
        type="button"
        onClick={handleBack}
        className="p-1.5 -ml-1.5 rounded-full hover:bg-black/5 transition"
        aria-label="Kembali ke halaman sebelumnya"
      >
        <ArrowLeft className="w-5 h-5 text-[var(--color-ink)]" />
      </button>
      <h1 className="font-display text-[17px] font-bold tracking-wide uppercase text-[var(--color-ink)]">
        {title}
      </h1>
      <span className="rounded-full bg-white/75 border border-[var(--color-ink)]/20 px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-ink)]">
        {modeBadge}
      </span>
    </header>
  );
}
