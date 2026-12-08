import Link from "next/link";
import { FABRIC_FILTER_CHIPS } from "@/constants/marketplace";
import { getFilteredFabrics } from "@/services/catalog.service";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { ScrapFabricCard } from "@/components/features/marketplace/ScrapFabricCard";
import { CatalogSearchBar } from "@/components/features/marketplace/CatalogSearchBar";

export const dynamic = "force-dynamic";

export default async function ScrapFabricCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>;
}) {
  const { q = "", filter = "Semua" } = await searchParams;
  const filtered = await getFilteredFabrics(q, filter);

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar variant="catalog-b2b" title="Scrap Fabric Catalog" />

      <div className="px-4 pt-3.5">
        <CatalogSearchBar
          basePath="/katalog/kain"
          initialQuery={q}
          placeholder="Cari kain sisa, katun, denim, kota..."
        />
      </div>

      {/* Horizontal Filter Chips */}
      <div className="px-4 pt-3 pb-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {FABRIC_FILTER_CHIPS.map((chip) => {
          const isActive = filter === chip;
          const href =
            chip === "Semua"
              ? "/katalog/kain"
              : `/katalog/kain?filter=${encodeURIComponent(chip)}`;
          return (
            <Link
              key={chip}
              href={href}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold border transition ${
                isActive
                  ? "bg-[var(--color-indigo)] text-white border-[var(--color-indigo)]"
                  : "bg-[var(--color-sage-soft)] text-[var(--color-ink)] border-[var(--color-ink)]/15 hover:border-[var(--color-ink)]/40"
              }`}
            >
              {chip}
            </Link>
          );
        })}
      </div>

      <main className="px-4 pt-3 pb-24 flex-1">
        {q && (
          <p className="text-[12px] text-[var(--color-ink-muted)] mb-3">
            Hasil pencarian untuk <span className="font-bold">&ldquo;{q}&rdquo;</span> ({filtered.length})
          </p>
        )}

        {filtered.length === 0 ? (
          <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-8 text-center space-y-2 mt-4">
            <p className="font-display font-bold text-[16px]">
              Belum ada kain yang cocok
            </p>
            <p className="text-[13px] text-[var(--color-ink-muted)]">
              Coba pilih filter lain atau lihat semua kain sisa yang tersedia.
            </p>
            <Link
              href="/katalog/kain"
              className="inline-block mt-2 rounded-full bg-[var(--color-indigo)] text-white px-4 py-1.5 text-[12px] font-bold"
            >
              Reset Filter
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map((item) => (
              <ScrapFabricCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>

      <BottomNavBar variant="default" fabColor="terracotta" />
    </div>
  );
}
