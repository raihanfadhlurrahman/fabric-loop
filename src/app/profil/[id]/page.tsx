import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Factory,
  MapPin,
  Scissors,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { ScrapFabricCard } from "@/components/features/marketplace/ScrapFabricCard";
import { ReworkedProductCard } from "@/components/features/marketplace/ReworkedProductCard";

export const dynamic = "force-dynamic";

const ROLE_META: Record<
  string,
  { label: string; headerBg: string; badgeBg: string; icon: typeof Factory }
> = {
  SUPPLIER: {
    label: "Pemasok Kain Sisa",
    headerBg: "bg-[var(--color-mint)]/55",
    badgeBg: "bg-[var(--color-sage-soft)]",
    icon: Factory,
  },
  ARTISAN: {
    label: "Studio Pengrajin Rework",
    headerBg: "bg-[var(--color-sunflower)]/45",
    badgeBg: "bg-[var(--badge-artisan)]",
    icon: Scissors,
  },
  CONSUMER: {
    label: "Pembeli Ekosistem (Konsumen)",
    headerBg: "bg-[var(--badge-curated)]",
    badgeBg: "bg-[var(--badge-curated)]",
    icon: ShoppingBag,
  },
};

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      role: true,
      city: true,
      bio: true,
      isVerified: true,
      createdAt: true,
      fabricListings: {
        where: { status: "ACTIVE" },
        include: {
          seller: {
            select: {
              id: true,
              name: true,
              city: true,
              phone: true,
              isVerified: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      reworkProducts: {
        where: { status: "ACTIVE" },
        include: {
          artisan: {
            select: {
              id: true,
              name: true,
              city: true,
              phone: true,
              isVerified: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      reviews: {
        include: {
          order: {
            select: {
              marketplaceType: true,
              fabricListing: { select: { title: true } },
              reworkProduct: { select: { title: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      _count: {
        select: {
          ordersAsBuyer: true,
        },
      },
    },
  });

  if (!user || user.role === "ADMIN") notFound();

  const meta = ROLE_META[user.role] ?? ROLE_META.CONSUMER;
  const Icon = meta.icon;

  const totalEcoImpact =
    user.role === "SUPPLIER"
      ? user.fabricListings.reduce((sum, f) => sum + f.ecoImpactKg, 0)
      : user.reworkProducts.reduce((sum, r) => sum + r.ecoImpactKg, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar variant="detail" title={user.name} />

      <main className="px-4 md:px-6 pb-24 space-y-5 flex-1">
        {/* Profile Header */}
        <section
          className={`rounded-[20px] ${meta.headerBg} border-[1.5px] border-[var(--color-ink)] p-4 space-y-3`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-13 h-13 rounded-full ${meta.badgeBg} border-[1.5px] border-[var(--color-ink)] flex items-center justify-center shrink-0`}
            >
              <Icon className="w-6 h-6 text-[var(--color-ink)]" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="font-display text-[20px] font-bold leading-tight">
                  {user.name}
                </h2>
                {user.isVerified && (
                  <CheckCircle2 className="w-4.5 h-4.5 text-[var(--color-verified)]" />
                )}
              </div>
              <p className="text-[12px] text-[var(--color-ink-muted)] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {user.city} · {meta.label}
              </p>
            </div>
          </div>

          <p className="text-[13px] leading-relaxed text-[var(--color-ink)]/85">
            {user.bio ||
              (user.role === "SUPPLIER"
                ? "Pemasok kain sisa produksi layak pakai di ekosistem Fabric Loop."
                : user.role === "ARTISAN"
                ? "Pengrajin lokal yang mengolah kain sisa menjadi produk fashion dan kriya bernilai tambah."
                : "Anggota ekosistem Fabric Loop yang mendukung produk rework lokal.")}
          </p>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {user.role === "CONSUMER" ? (
              <>
                <div className="rounded-[12px] bg-white/80 border border-[var(--color-ink)]/15 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase text-[var(--color-ink-muted)]">
                    Total Pesanan
                  </p>
                  <p className="font-display text-[18px] font-bold">
                    {user._count.ordersAsBuyer} Transaksi
                  </p>
                </div>
                <div className="rounded-[12px] bg-[var(--color-mint)] border border-[var(--color-ink)]/20 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase flex items-center gap-1">
                    <Star className="w-3 h-3" /> Ulasan Diberikan
                  </p>
                  <p className="font-display text-[18px] font-bold">
                    {user.reviews.length} Ulasan
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-[12px] bg-white/80 border border-[var(--color-ink)]/15 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase text-[var(--color-ink-muted)]">
                    {user.role === "SUPPLIER" ? "Lot Aktif" : "Karya Aktif"}
                  </p>
                  <p className="font-display text-[18px] font-bold">
                    {user.role === "SUPPLIER"
                      ? `${user.fabricListings.length} Lot`
                      : `${user.reworkProducts.length} Produk`}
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
              </>
            )}
          </div>
        </section>

        {/* Role-Specific Public Content */}
        {user.role === "SUPPLIER" && (
          <section className="space-y-3">
            <h3 className="font-display text-[16px] font-bold">
              Katalog Kain Sisa
            </h3>
            {user.fabricListings.length === 0 ? (
              <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-6 text-center text-[13px] text-[var(--color-ink-muted)]">
                Belum ada lot kain sisa aktif.
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {user.fabricListings.map((fabric) => (
                  <ScrapFabricCard key={fabric.id} item={fabric} />
                ))}
              </div>
            )}
          </section>
        )}

        {user.role === "ARTISAN" && (
          <section className="space-y-3">
            <h3 className="font-display text-[16px] font-bold">
              Etalase Karya Rework
            </h3>
            {user.reworkProducts.length === 0 ? (
              <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-6 text-center text-[13px] text-[var(--color-ink-muted)]">
                Belum ada karya rework aktif.
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {user.reworkProducts.map((product) => (
                  <ReworkedProductCard key={product.id} item={product} />
                ))}
              </div>
            )}
          </section>
        )}

        {user.role === "CONSUMER" && (
          <section className="space-y-3">
            <h3 className="font-display text-[16px] font-bold">
              Riwayat Ulasan Publik
            </h3>
            {user.reviews.length === 0 ? (
              <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-6 text-center text-[13px] text-[var(--color-ink-muted)]">
                Konsumen ini belum menuliskan ulasan publik.
              </div>
            ) : (
              <div className="space-y-2.5">
                {user.reviews.map((rev) => {
                  const itemTitle =
                    rev.order.fabricListing?.title ??
                    rev.order.reworkProduct?.title ??
                    "Produk Fabric Loop";
                  return (
                    <div
                      key={rev.id}
                      className="rounded-[16px] bg-white border border-[var(--color-border)] p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-[13px]">{itemTitle}</p>
                        <span className="rounded-full bg-[var(--color-sunflower)] px-2.5 py-0.5 text-[11px] font-bold inline-flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current" />
                          {rev.rating}/5
                        </span>
                      </div>
                      {rev.comment && (
                        <p className="text-[12px] text-[var(--color-ink-muted)]">
                          {rev.comment}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      <BottomNavBar
        variant={user.role === "ARTISAN" ? "b2c" : "default"}
        fabColor={user.role === "ARTISAN" ? "terracotta" : "mint"}
      />
    </div>
  );
}
