"use client";

import type { MarketplaceMode } from "@/types";

interface DualMarketplaceToggleProps {
  mode: MarketplaceMode;
  onChange: (mode: MarketplaceMode) => void;
}

export function DualMarketplaceToggle({
  mode,
  onChange,
}: DualMarketplaceToggleProps) {
  return (
    <div
      role="tablist"
      aria-label="Pilih mode marketplace"
      className="grid grid-cols-2 rounded-full bg-white p-1 border-[1.5px] border-[var(--color-ink)] shadow-[0_4px_10px_rgba(17,24,39,0.08)] gap-1"
    >
      <button
        type="button"
        role="tab"
        aria-selected={mode === "B2B"}
        onClick={() => onChange("B2B")}
        className={`py-2 px-2.5 rounded-full text-[10.5px] font-bold tracking-wide uppercase transition ${
          mode === "B2B"
            ? "bg-[var(--color-indigo)] text-white shadow-xs"
            : "bg-transparent text-[var(--color-ink)]/75 hover:bg-[var(--color-indigo)]/10"
        }`}
      >
        Recycled Fabric (B2B)
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "B2C"}
        onClick={() => onChange("B2C")}
        className={`py-2 px-2.5 rounded-full text-[10.5px] font-bold tracking-wide uppercase transition ${
          mode === "B2C"
            ? "bg-[var(--color-terracotta)] text-[var(--color-ink)] shadow-xs"
            : "bg-transparent text-[var(--color-ink)]/75 hover:bg-[var(--color-terracotta)]/15"
        }`}
      >
        Reworked Products (B2C)
      </button>
    </div>
  );
}
