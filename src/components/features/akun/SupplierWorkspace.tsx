import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { MyFabricSummary } from "@/types";

interface SupplierWorkspaceProps {
  myOrderCount: number;
  myFabrics: MyFabricSummary[];
}

export function SupplierWorkspace({
  myOrderCount,
  myFabrics,
}: SupplierWorkspaceProps) {
  return (
    <section className="space-y-3">
      <Link
        href="/akun/pemasok"
        className="w-full rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white px-4 py-2.5 text-[13px] font-bold flex items-center justify-center gap-1.5 transition"
      >
        Buka Dashboard Pemasok &amp; Unggah Kain
        <ArrowRight className="w-4 h-4" />
      </Link>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-[16px] bg-[var(--color-sage-soft)] border border-[var(--color-ink)]/15 p-3.5">
          <p className="text-[11px] font-bold text-[var(--color-ink-muted)]">
            Kain Sisa Saya
          </p>
          <p className="font-display text-[22px] font-bold">
            {myFabrics.length} Lot
          </p>
        </div>
        <Link
          href="/pesanan"
          className="rounded-[16px] bg-white border border-[var(--color-border)] hover:border-[var(--color-indigo)] p-3.5 transition"
        >
          <p className="text-[11px] font-bold text-[var(--color-ink-muted)]">
            Pesanan B2B
          </p>
          <p className="font-display text-[22px] font-bold flex items-center justify-between">
            {myOrderCount}
            <ArrowRight className="w-4 h-4 text-[var(--color-indigo)]" />
          </p>
        </Link>
      </div>

      <div className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-[15px] font-bold">
            Stok Kain Sisa Anda
          </h3>
          <Link
            href="/katalog/kain"
            className="text-[12px] font-bold text-[var(--color-indigo)]"
          >
            Lihat Katalog
          </Link>
        </div>
        {myFabrics.length === 0 ? (
          <p className="text-[13px] text-[var(--color-ink-muted)]">
            Belum ada listing kain yang diunggah.
          </p>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {myFabrics.map((f) => (
              <Link
                key={f.id}
                href={`/katalog/kain/${f.id}`}
                className="py-2.5 flex items-center justify-between gap-2 hover:opacity-80"
              >
                <div>
                  <p className="text-[13px] font-bold">{f.title}</p>
                  <p className="text-[11px] text-[var(--color-ink-muted)]">
                    {f.grade} · Stok {f.stock} {f.unit}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-bold tabular-nums">
                    {formatRupiah(f.price)}/{f.unit}
                  </p>
                  <span className="text-[10px] font-bold uppercase text-[var(--color-verified)]">
                    {f.status}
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
