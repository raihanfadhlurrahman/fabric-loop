import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { FabricListingDTO } from "@/types";

interface ScrapFabricCardProps {
  item: FabricListingDTO;
}

export function ScrapFabricCard({ item }: ScrapFabricCardProps) {
  return (
    <Link
      href={`/katalog/kain/${item.id}`}
      className="group flex flex-col bg-white rounded-[16px] p-2 border border-[var(--color-border)] hover:border-[var(--color-ink)]/40 transition"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-[12px] bg-[var(--color-sage-soft)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.imageUrl}
          alt={item.title}
          className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
        />
        <span className="absolute top-2 left-2 rounded-full bg-[#FEF3C7] border border-[var(--color-ink)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--color-ink)]">
          {item.grade}
        </span>
      </div>

      <div className="pt-2.5 px-1 flex-1 flex flex-col justify-between gap-1.5">
        <h3 className="text-[14px] font-bold leading-snug text-[var(--color-ink)] line-clamp-2">
          {item.title}
        </h3>
        <div className="flex items-center justify-between gap-1">
          <span className="text-[13px] font-bold text-[var(--color-ink)] tabular-nums">
            {formatRupiah(item.price)}/{item.unit}
          </span>
          {item.seller.isVerified && (
            <CheckCircle2
              className="w-4 h-4 text-[var(--color-verified)] shrink-0"
              aria-label="Pemasok Terverifikasi"
            />
          )}
        </div>
        <p className="text-[11px] text-[var(--color-ink-muted)] truncate">
          {item.city} · Stok {item.stock} {item.unit}
        </p>
      </div>
    </Link>
  );
}
