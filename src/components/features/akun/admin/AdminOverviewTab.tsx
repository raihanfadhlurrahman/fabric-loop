"use client";

import Link from "next/link";
import { ArrowRight, MapPin, TrendingUp } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { AdminKpiMetrics } from "@/types";

interface AdminOverviewTabProps {
  kpis: AdminKpiMetrics;
  unverifiedCount: number;
  inactiveOrPendingListings: number;
  pendingOrdersCount: number;
}

export function AdminOverviewTab({
  kpis,
  unverifiedCount,
  inactiveOrPendingListings,
  pendingOrdersCount,
}: AdminOverviewTabProps) {
  return (
    <div className="space-y-4">
      <section className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-2.5">
        <h3 className="font-display text-[15px] font-bold">
          Antrean Tugas Admin
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Link
            href="/akun/admin?tab=verifikasi"
            className="rounded-[14px] bg-[#FEF08A]/70 border border-[var(--color-ink)]/15 p-3 flex items-center justify-between hover:border-[var(--color-ink)] transition"
          >
            <div>
              <p className="font-display text-[20px] font-bold">
                {unverifiedCount}
              </p>
              <p className="text-[11px] font-semibold">Mitra Belum Verifikasi</p>
            </div>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/akun/admin?tab=moderasi"
            className="rounded-[14px] bg-[var(--color-sage-soft)]/70 border border-[var(--color-ink)]/15 p-3 flex items-center justify-between hover:border-[var(--color-ink)] transition"
          >
            <div>
              <p className="font-display text-[20px] font-bold">
                {inactiveOrPendingListings}
              </p>
              <p className="text-[11px] font-semibold">Listing Nonaktif/Tinjau</p>
            </div>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/akun/admin?tab=transaksi"
            className="rounded-[14px] bg-[#E0E7FF] border border-[var(--color-ink)]/15 p-3 flex items-center justify-between hover:border-[var(--color-indigo)] transition"
          >
            <div>
              <p className="font-display text-[20px] font-bold">
                {pendingOrdersCount}
              </p>
              <p className="text-[11px] font-semibold">Pesanan Pending</p>
            </div>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-3">
        <h3 className="font-display text-[15px] font-bold">7 Metrik KPI Pilot</h3>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-[12px] bg-[var(--color-cream)] p-3 border border-[var(--color-border)]">
            <p className="text-[10px] font-bold uppercase text-[var(--color-ink-muted)]">
              Total GMV
            </p>
            <p className="font-display text-[18px] font-bold tabular-nums">
              {formatRupiah(kpis.gmv)}
            </p>
          </div>
          <div className="rounded-[12px] bg-[var(--color-cream)] p-3 border border-[var(--color-border)]">
            <p className="text-[10px] font-bold uppercase text-[var(--color-ink-muted)]">
              Conversion Rate
            </p>
            <p className="font-display text-[18px] font-bold tabular-nums">
              {kpis.conversionRate.toFixed(1)}%
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="rounded-[12px] bg-[var(--color-sage-soft)]/55 p-2.5">
            <p className="font-display text-[18px] font-bold">{kpis.activeSuppliers}</p>
            <p className="text-[10px] font-semibold">Pemasok</p>
          </div>
          <div className="rounded-[12px] bg-[var(--badge-artisan)]/55 p-2.5">
            <p className="font-display text-[18px] font-bold">{kpis.activeArtisans}</p>
            <p className="text-[10px] font-semibold">Pengrajin</p>
          </div>
          <div className="rounded-[12px] bg-[var(--badge-curated)] p-2.5">
            <p className="font-display text-[18px] font-bold">{kpis.consumerCount}</p>
            <p className="text-[10px] font-semibold">Konsumen</p>
          </div>
          <div className="rounded-[12px] bg-[var(--color-sage-soft)]/55 p-2.5">
            <p className="font-display text-[18px] font-bold">{kpis.activeFabrics}</p>
            <p className="text-[10px] font-semibold">Listing Kain</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-[12px] bg-[#E0E7FF]/60 p-2.5">
            <p className="font-display text-[16px] font-bold">
              {kpis.materialVolumeSold} kg/m
            </p>
            <p className="text-[10px] font-semibold">Volume Material Terjual</p>
          </div>
          <div className="rounded-[12px] bg-[var(--badge-curated)] p-2.5">
            <p className="font-display text-[16px] font-bold">{kpis.reworkSold} pcs</p>
            <p className="text-[10px] font-semibold">Produk Rework Terjual</p>
          </div>
        </div>
      </section>

      <section className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-2.5">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-[var(--color-terracotta-hover)]" />
          <h3 className="font-display text-[15px] font-bold">
            Trend Dagangan Paling Laku
          </h3>
        </div>
        {kpis.trendingItems.length === 0 ? (
          <p className="text-[12px] text-[var(--color-ink-muted)]">
            Belum ada data pembelian untuk dianalisis.
          </p>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {kpis.trendingItems.map((item, idx) => (
              <div
                key={`${item.type}-${item.title}`}
                className="py-2 flex items-center justify-between gap-2 text-[12px]"
              >
                <div className="min-w-0">
                  <span className="font-bold text-[var(--color-indigo)] mr-1.5">
                    #{idx + 1}
                  </span>
                  <span className="font-bold">{item.title}</span>
                  <span className="ml-1.5 rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] px-2 py-0.5 text-[9px] font-bold">
                    {item.type === "B2B" ? "Kain Sisa" : "Karya Rework"}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold tabular-nums">
                    {item.totalQty} terjual ({item.orderCount}x)
                  </p>
                  <p className="text-[10px] text-[var(--color-ink-muted)] tabular-nums">
                    {formatRupiah(item.totalRevenue)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-2.5">
        <h3 className="font-display text-[15px] font-bold">
          Sebaran Wilayah Pilot
        </h3>
        <div className="divide-y divide-[var(--color-border)]">
          {kpis.cityBreakdown.map((row) => (
            <div
              key={row.city}
              className="py-2 flex items-center justify-between text-[12px]"
            >
              <span className="font-bold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[var(--color-indigo)]" />
                {row.city}
              </span>
              <span className="text-[var(--color-ink-muted)]">
                {row.suppliers} Pemasok · {row.artisans} Pengrajin ·{" "}
                <strong className="text-[var(--color-ink)]">{row.listings}</strong>{" "}
                Listing
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
