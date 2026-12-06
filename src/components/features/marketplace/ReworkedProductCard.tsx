import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import type { ReworkProductDTO } from "@/types";

interface ReworkedProductCardProps {
  item: ReworkProductDTO;
}

const BADGE_STYLE_MAP: Record<string, string> = {
  Artisan: "bg-[var(--badge-artisan)]",
  Pilihan: "bg-[var(--badge-curated)]",
  Playful: "bg-[var(--badge-playful)]",
  "Visual Badge": "bg-[var(--badge-visual)]",
};

export function ReworkedProductCard({ item }: ReworkedProductCardProps) {
  const badgeBg = BADGE_STYLE_MAP[item.styleBadge] ?? "bg-[var(--badge-curated)]";

  return (
    <Link
      href={`/katalog/rework/${item.id}`}
      className="group flex flex-col bg-white rounded-[16px] p-2 border border-[var(--color-border)] hover:border-[var(--color-ink)]/40 transition"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[12px] bg-[var(--color-cream)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.imageUrl}
          alt={item.title}
          className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
        />
        <span
          className={`absolute top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full ${badgeBg} border border-[var(--color-ink)] px-3 py-0.5 text-[10px] font-semibold text-[var(--color-ink)]`}
        >
          {item.styleBadge}
        </span>
      </div>

      <div className="pt-2.5 px-1 flex-1 flex flex-col justify-between gap-1">
        <div>
          <h3 className="text-[14px] font-bold leading-snug text-[var(--color-ink)] line-clamp-2">
            {item.title}
          </h3>
          <p className="text-[11px] text-[var(--color-ink-muted)] mt-0.5">
            by {item.artisan.name}
          </p>
        </div>
        <span className="text-[13px] font-bold text-[var(--color-ink)] tabular-nums pt-1">
          {formatRupiah(item.price)}
        </span>
      </div>
    </Link>
  );
}
