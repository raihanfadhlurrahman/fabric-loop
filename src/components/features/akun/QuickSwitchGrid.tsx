"use client";

import { ROLE_META } from "@/constants/account";
import type { AccountOption } from "@/types";

interface QuickSwitchGridProps {
  demoAccounts: AccountOption[];
  loading: boolean;
  onQuickSwitch: (userId: string) => void;
}

export function QuickSwitchGrid({
  demoAccounts,
  loading,
  onQuickSwitch,
}: QuickSwitchGridProps) {
  return (
    <section className="rounded-[20px] bg-white border border-[var(--color-border)] p-4 space-y-3">
      <div>
        <h3 className="font-display text-[15px] font-bold">
          Mode Uji Coba MVP (Quick Switch)
        </h3>
        <p className="text-[12px] text-[var(--color-ink-muted)]">
          Pilih peran untuk langsung menguji alur Pemasok, Pengrajin, Konsumen, atau Admin.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {demoAccounts.map((acc) => {
          const meta = ROLE_META[acc.role] ?? ROLE_META.CONSUMER;
          const Icon = meta.icon;
          return (
            <button
              key={acc.id}
              type="button"
              disabled={loading}
              onClick={() => onQuickSwitch(acc.id)}
              className="text-left rounded-[16px] border border-[var(--color-border)] bg-[var(--color-cream)]/60 hover:border-[var(--color-indigo)] p-3 transition space-y-1.5 disabled:opacity-60"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-7 h-7 rounded-full ${meta.badgeBg} flex items-center justify-center`}
                >
                  <Icon className="w-3.5 h-3.5 text-[var(--color-ink)]" />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-indigo)]">
                  {meta.label}
                </span>
              </div>
              <p className="font-bold text-[13px] truncate">{acc.name}</p>
              <p className="text-[11px] text-[var(--color-ink-muted)]">{acc.city}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
