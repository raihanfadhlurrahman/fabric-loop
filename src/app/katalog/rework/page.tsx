import Link from "next/link";
import { REWORK_CATEGORIES } from "@/constants/marketplace";
import { getFilteredReworks } from "@/services/catalog.service";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { ReworkedProductCard } from "@/components/features/marketplace/ReworkedProductCard";
import { CatalogSearchBar } from "@/components/features/marketplace/CatalogSearchBar";

export const dynamic = "force-dynamic";

export default async function ReworkedCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = "", category = "Semua" } = await searchParams;
  const filtered = await getFilteredReworks(q, category);

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar variant="catalog-b2c" title="Reworked Catalog" />

      <div className="px-4 pt-3.5">
        <CatalogSearchBar
          basePath="/katalog/rework"
          initialQuery={q}
          placeholder="Cari jaket rework, tote bag, pengrajin..."
        />
      </div>

      {/* Mode Sub-bar */}
      <div className="px-4 pt-3 pb-2 flex items-center justify-between">
        <span className="text-[13px] font-bold text-[var(--color-ink)]">
          Etalase Karya Rework
        </span>
        <Link
          href="/katalog/kain"
          className="rounded-full bg-white border border-[var(--color-indigo)]/30 px-3 py-1 text-[11px] font-bold text-[var(--color-indigo)] hover:bg-[var(--color-indigo)] hover:text-white transition"
        >
          Cari Kain Sisa →
        </Link>
      </div>

      {/* Category Pills */}
      <div className="px-4 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {REWORK_CATEGORIES.map((cat) => {
          const isActive = category === cat;
          const href =
            cat === "Semua"
              ? "/katalog/rework"
              : `/katalog/rework?category=${encodeURIComponent(cat)}`;
          return (
            <Link
              key={cat}
              href={href}
              className={`shrink-0 rounded-full px-3.5 py-1 text-[12px] font-semibold border transition ${
                isActive
                  ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                  : "bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:border-[var(--color-ink)]/40"
              }`}
            >
              {cat}
            </Link>
          );
        })}
      </div>

      <main className="px-4 pt-1 pb-24 flex-1">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((item) => (
            <ReworkedProductCard key={item.id} item={item} />
          ))}
        </div>
      </main>

      <BottomNavBar variant="b2c" fabColor="terracotta" />
    </div>
  );
}
