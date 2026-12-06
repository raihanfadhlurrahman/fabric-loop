import { notFound } from "next/navigation";
import { CheckCircle2, MapPin, Scissors, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { ReworkedProductCard } from "@/components/features/marketplace/ReworkedProductCard";

export const dynamic = "force-dynamic";

export default async function ArtisanProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const artisan = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      city: true,
      bio: true,
      isVerified: true,
      reworkProducts: {
        where: { status: "ACTIVE" },
        include: {
          artisan: {
            select: { id: true, name: true, city: true, phone: true, isVerified: true },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!artisan) notFound();

  const totalEcoImpact = artisan.reworkProducts.reduce(
    (sum, p) => sum + p.ecoImpactKg,
    0
  );

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar variant="detail" title={artisan.name} />

      <main className="px-4 pb-24 space-y-5 flex-1">
        {/* Artisan Studio Header */}
        <section className="rounded-[20px] bg-[var(--color-sunflower)]/45 border-[1.5px] border-[var(--color-ink)] p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-13 h-13 rounded-full bg-[var(--badge-artisan)] border-[1.5px] border-[var(--color-ink)] flex items-center justify-center shrink-0">
              <Scissors className="w-6 h-6 text-[var(--color-ink)]" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="font-display text-[20px] font-bold leading-tight">
                  {artisan.name}
                </h2>
                {artisan.isVerified && (
                  <CheckCircle2 className="w-4.5 h-4.5 text-[var(--color-verified)]" />
                )}
              </div>
              <p className="text-[12px] text-[var(--color-ink-muted)] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {artisan.city} · Studio Pengrajin Rework
              </p>
            </div>
          </div>

          <p className="text-[13px] leading-relaxed text-[var(--color-ink)]/85">
            {artisan.bio ||
              "Pengrajin lokal yang mengolah kain sisa produksi menjadi produk fashion dan kriya bernilai tambah."}
          </p>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="rounded-[12px] bg-white/80 border border-[var(--color-ink)]/15 px-3 py-2">
              <p className="text-[10px] font-bold uppercase text-[var(--color-ink-muted)]">
                Karya Aktif
              </p>
              <p className="font-display text-[18px] font-bold">
                {artisan.reworkProducts.length} Produk
              </p>
            </div>
            <div className="rounded-[12px] bg-[var(--color-mint)] border border-[var(--color-ink)]/20 px-3 py-2">
              <p className="text-[10px] font-bold uppercase flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Eco-Impact
              </p>
              <p className="font-display text-[18px] font-bold">
                {totalEcoImpact.toFixed(1)} kg
              </p>
            </div>
          </div>
        </section>

        {/* Artisan Catalog Grid */}
        <section className="space-y-3">
          <h3 className="font-display text-[16px] font-bold">
            Etalase Karya Rework
          </h3>
          {artisan.reworkProducts.length === 0 ? (
            <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-6 text-center text-[13px] text-[var(--color-ink-muted)]">
              Belum ada karya aktif yang ditampilkan.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {artisan.reworkProducts.map((product) => (
                <ReworkedProductCard key={product.id} item={product} />
              ))}
            </div>
          )}
        </section>
      </main>

      <BottomNavBar variant="b2c" fabColor="terracotta" />
    </div>
  );
}
