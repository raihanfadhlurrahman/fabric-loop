import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ROLE_META } from "@/constants/account";
import { formatRupiah } from "@/lib/format";
import type { AdminPilotOverview } from "@/types";

interface AdminOverviewProps {
  overview: AdminPilotOverview;
}

export function AdminOverview({ overview }: AdminOverviewProps) {
  return (
    <section className="space-y-4">
      <Link
        href="/akun/admin"
        className="w-full rounded-full bg-[var(--color-indigo)] text-white px-4 py-2.5 text-[13px] font-bold flex items-center justify-center gap-1.5 transition hover:opacity-95"
      >
        Buka Panel Moderasi &amp; Verifikasi Admin
        <ArrowRight className="w-4 h-4" />
      </Link>
      <div className="rounded-[18px] bg-[var(--color-mint)] border-[1.5px] border-[var(--color-ink)] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-[15px] font-bold">
            Pilot KPI Snapshot (Admin)
          </h3>
          <span className="text-[11px] font-bold uppercase">
            GMV: {formatRupiah(overview.totalGmv)}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center bg-white/60 rounded-[12px] p-2.5">
          <div>
            <p className="font-display text-[20px] font-bold">
              {overview.fabricCount}
            </p>
            <p className="text-[11px] font-semibold">Listing Kain</p>
          </div>
          <div>
            <p className="font-display text-[20px] font-bold">
              {overview.reworkCount}
            </p>
            <p className="text-[11px] font-semibold">Produk Rework</p>
          </div>
          <div>
            <p className="font-display text-[20px] font-bold">
              {overview.orderCount}
            </p>
            <p className="text-[11px] font-semibold">Total Order</p>
          </div>
        </div>
      </div>

      <div className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-2.5">
        <h3 className="font-display text-[15px] font-bold">
          Pengawasan Akun Ekosistem
        </h3>
        <div className="divide-y divide-[var(--color-border)]">
          {overview.accounts.map((acc) => {
            const accMeta = ROLE_META[acc.role] ?? ROLE_META.CONSUMER;
            return (
              <div
                key={acc.id}
                className="py-2.5 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] font-bold">{acc.name}</span>
                    {acc.isVerified && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-verified)]" />
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--color-ink-muted)]">
                    {acc.city}
                  </p>
                </div>
                <span
                  className={`rounded-full ${accMeta.badgeBg} px-2.5 py-0.5 text-[10px] font-bold`}
                >
                  {accMeta.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
