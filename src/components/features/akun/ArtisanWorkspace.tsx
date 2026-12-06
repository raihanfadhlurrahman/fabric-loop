import Link from "next/link";
import { ArrowRight, Package, ShoppingBag } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { MyReworkSummary } from "@/types";

interface ArtisanWorkspaceProps {
  myOrderCount: number;
  myReworks: MyReworkSummary[];
}

export function ArtisanWorkspace({
  myOrderCount,
  myReworks,
}: ArtisanWorkspaceProps) {
  return (
    <section className="space-y-3">
      <Link
        href="/akun/pengrajin"
        className="w-full rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white px-4 py-2.5 text-[13px] font-bold flex items-center justify-center gap-1.5 transition"
      >
        Buka Dashboard Pengrajin &amp; Unggah Karya
        <ArrowRight className="w-4 h-4" />
      </Link>
      <div className="grid grid-cols-2 gap-2.5">
        <Link
          href="/katalog/kain"
          className="rounded-[16px] bg-[var(--color-indigo)] text-white p-3.5 space-y-1 transition hover:opacity-95"
        >
          <Package className="w-4.5 h-4.5" />
          <p className="font-bold text-[13px]">Cari Bahan Baku</p>
          <p className="text-[11px] text-white/80">Katalog Kain B2B</p>
        </Link>
        <Link
          href="/pesanan"
          className="rounded-[16px] bg-white border border-[var(--color-border)] hover:border-[var(--color-terracotta)] p-3.5 space-y-1 transition"
        >
          <ShoppingBag className="w-4.5 h-4.5 text-[var(--color-terracotta-hover)]" />
          <p className="font-bold text-[13px]">Pesanan ({myOrderCount})</p>
          <p className="text-[11px] text-[var(--color-ink-muted)]">
            Lacak beli & jual
          </p>
        </Link>
      </div>

      <div className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-[15px] font-bold">
            Karya Rework Anda ({myReworks.length})
          </h3>
          <Link
            href="/katalog/rework"
            className="text-[12px] font-bold text-[var(--color-terracotta-hover)]"
          >
            Lihat Etalase
          </Link>
        </div>
        {myReworks.length === 0 ? (
          <p className="text-[13px] text-[var(--color-ink-muted)]">
            Belum ada produk rework yang diunggah.
          </p>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {myReworks.map((r) => (
              <Link
                key={r.id}
                href={`/katalog/rework/${r.id}`}
                className="py-2.5 flex items-center justify-between gap-2 hover:opacity-80"
              >
                <div>
                  <p className="text-[13px] font-bold">{r.title}</p>
                  <p className="text-[11px] text-[var(--color-ink-muted)]">
                    {r.category} · Stok {r.stock} pcs
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-bold tabular-nums">
                    {formatRupiah(r.price)}
                  </p>
                  <span className="text-[10px] font-bold uppercase text-[var(--color-verified)]">
                    {r.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
