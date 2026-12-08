"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Factory,
  LogIn,
  Scissors,
  Shield,
  ShoppingBag,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { PersonalHomeStats } from "@/types";

interface HomePersonalizedCardProps {
  stats: PersonalHomeStats | null;
}

export function HomePersonalizedCard({ stats }: HomePersonalizedCardProps) {
  if (!stats) {
    return (
      <section className="rounded-[18px] bg-white border-[1.5px] border-[var(--color-ink)] p-3.5 flex items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-indigo)]">
            Mode Tamu
          </p>
          <h2 className="font-display text-[16px] font-bold leading-tight">
            Masuk untuk Lihat Ringkasanmu
          </h2>
          <p className="text-[11px] text-[var(--color-ink-muted)] truncate">
            Kelola stok kain, karya rework, atau pesanan pribadi.
          </p>
        </div>
        <Link
          href="/akun"
          className="shrink-0 rounded-full bg-[var(--color-indigo)] text-white px-3.5 py-2 text-[12px] font-bold inline-flex items-center gap-1.5 hover:opacity-95 transition"
        >
          <LogIn className="w-3.5 h-3.5" />
          Masuk
        </Link>
      </section>
    );
  }

  if (stats.role === "SUPPLIER") {
    return (
      <section className="rounded-[18px] bg-[var(--color-sage-soft)]/75 border-[1.5px] border-[var(--color-ink)] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-full bg-white border border-[var(--color-ink)] flex items-center justify-center shrink-0">
              <Factory className="w-4 h-4 text-[var(--color-ink)]" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h2 className="font-display text-[15px] font-bold truncate">
                  Halo, {stats.name}
                </h2>
                {stats.isVerified && (
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-verified)] shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-[var(--color-ink-muted)]">
                Ringkasan Pemasok Kain
              </p>
            </div>
          </div>
          <Link
            href="/akun/pemasok"
            className="shrink-0 rounded-full bg-[var(--color-terracotta-hover)] text-white px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1"
          >
            Kelola Kain
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
            <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
              Lot Kain Aktif Saya
            </p>
            <p className="font-display text-[18px] font-bold">
              {stats.primaryCount} Item
            </p>
          </div>
          <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
            <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
              Pesanan Kain Masuk
            </p>
            <p className="font-display text-[18px] font-bold">
              {stats.secondaryCount} Order
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (stats.role === "ARTISAN") {
    return (
      <section className="rounded-[18px] bg-[var(--badge-artisan)]/55 border-[1.5px] border-[var(--color-ink)] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-full bg-white border border-[var(--color-ink)] flex items-center justify-center shrink-0">
              <Scissors className="w-4 h-4 text-[var(--color-ink)]" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h2 className="font-display text-[15px] font-bold truncate">
                  Halo, {stats.name}
                </h2>
                {stats.isVerified && (
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-verified)] shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-[var(--color-ink-muted)]">
                Ringkasan Studio Pengrajin
              </p>
            </div>
          </div>
          <Link
            href="/akun/pengrajin"
            className="shrink-0 rounded-full bg-[var(--color-terracotta-hover)] text-white px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1"
          >
            Kelola Karya
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
            <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
              Karya Rework Saya
            </p>
            <p className="font-display text-[18px] font-bold">
              {stats.primaryCount} Karya
            </p>
          </div>
          <Link
            href={`/profil/${stats.id}`}
            className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10 hover:border-[var(--color-ink)] transition"
          >
            <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
              Pesanan Masuk · Etalase
            </p>
            <p className="font-display text-[18px] font-bold flex items-center justify-between">
              {stats.secondaryCount} Order
              <ArrowRight className="w-3.5 h-3.5 text-[var(--color-indigo)]" />
            </p>
          </Link>
        </div>
      </section>
    );
  }

  if (stats.role === "ADMIN") {
    return (
      <section className="rounded-[18px] bg-[#E0E7FF] border-[1.5px] border-[var(--color-ink)] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-full bg-white border border-[var(--color-ink)] flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-[var(--color-indigo)]" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-[15px] font-bold truncate">
                Admin KPI Pilot
              </h2>
              <p className="text-[11px] text-[var(--color-ink-muted)]">
                GMV: {formatRupiah(stats.gmv)}
              </p>
            </div>
          </div>
          <Link
            href="/akun/admin"
            className="shrink-0 rounded-full bg-[var(--color-indigo)] text-white px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1"
          >
            Panel Admin
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-[18px] bg-[var(--badge-curated)] border-[1.5px] border-[var(--color-ink)] p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-full bg-white border border-[var(--color-ink)] flex items-center justify-center shrink-0">
            <ShoppingBag className="w-4 h-4 text-[var(--color-terracotta-hover)]" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-[15px] font-bold truncate">
              Halo, {stats.name}
            </h2>
            <p className="text-[11px] text-[var(--color-ink-muted)]">
              Aktivitas Belanja Sirkular
            </p>
          </div>
        </div>
        <Link
          href="/pesanan"
          className="shrink-0 rounded-full bg-[var(--color-ink)] text-white px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1"
        >
          Pesanan Saya
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
          <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
            Pesanan Saya
          </p>
          <p className="font-display text-[18px] font-bold">
            {stats.primaryCount} Order
          </p>
        </div>
        <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
          <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
            Ulasan Diberikan
          </p>
          <p className="font-display text-[18px] font-bold">
            {stats.secondaryCount} Ulasan
          </p>
        </div>
      </div>
    </section>
  );
}
