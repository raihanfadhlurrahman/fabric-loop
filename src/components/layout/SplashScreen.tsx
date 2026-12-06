"use client";

import { useEffect, useState } from "react";

interface SplashScreenProps {
  durationMs?: number;
}

export function SplashScreen({ durationMs = 1750 }: SplashScreenProps) {
  const [mounted, setMounted] = useState(true);
  const [phase, setPhase] = useState<"enter" | "visible" | "exit">("enter");

  useEffect(() => {
    // Trigger smooth fade-in on next animation frame after mount (every refresh)
    const enterRaf = requestAnimationFrame(() => {
      setPhase("visible");
    });

    const fadeOutTimer = setTimeout(() => {
      setPhase("exit");
    }, durationMs - 500);

    const hideTimer = setTimeout(() => {
      setMounted(false);
    }, durationMs);

    return () => {
      cancelAnimationFrame(enterRaf);
      clearTimeout(fadeOutTimer);
      clearTimeout(hideTimer);
    };
  }, [durationMs]);

  if (!mounted) return null;

  return (
    <div
      onClick={() => {
        setPhase("exit");
        setTimeout(() => setMounted(false), 350);
      }}
      className={`fixed inset-0 z-50 mx-auto max-w-[480px] md:max-w-3xl lg:max-w-5xl bg-[var(--color-mint)] flex flex-col items-center justify-between px-6 py-12 cursor-pointer transition-opacity duration-500 ease-in-out ${
        phase === "exit" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-label="Fabric Loop Splash Screen"
    >
      <div
        className={`text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--color-ink)]/70 transition-all duration-700 ease-out ${
          phase === "visible"
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2"
        }`}
      >
        Eco-Circular Marketplace
      </div>

      <div
        className={`flex flex-col items-center text-center space-y-4 transition-all duration-700 ease-out ${
          phase === "visible"
            ? "opacity-100 scale-100"
            : phase === "enter"
            ? "opacity-0 scale-90"
            : "opacity-0 scale-105"
        }`}
      >
        <div className="w-32 h-32 rounded-full bg-[var(--color-cream)] border-[2px] border-[var(--color-ink)] flex items-center justify-center p-3 shadow-[0_10px_28px_rgba(17,24,39,0.12)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/fabricloop_logonobg.png"
            alt="Logo Fabric Loop"
            className="w-full h-full object-contain"
          />
        </div>

        <div className="space-y-1">
          <h1 className="font-display text-[30px] font-bold tracking-tight text-[var(--color-ink)]">
            FABRIC LOOP
          </h1>
          <p className="text-[13px] font-medium text-[var(--color-ink)]/80 max-w-[260px]">
            Connecting Textile Waste to Creative Value
          </p>
        </div>
      </div>

      <div
        className={`text-[11px] font-semibold text-[var(--color-ink)]/60 transition-opacity duration-700 ${
          phase === "visible" ? "opacity-100" : "opacity-0"
        }`}
      >
        Tasikmalaya · Yogyakarta · Jakarta
      </div>
    </div>
  );
}
