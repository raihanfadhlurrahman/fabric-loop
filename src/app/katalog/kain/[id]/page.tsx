import { notFound } from "next/navigation";
import { CheckCircle2, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { formatRupiah } from "@/lib/format";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { EcoImpactBadge } from "@/components/ui/EcoImpactBadge";
import { InAppOrderBox } from "@/components/features/marketplace/InAppOrderBox";
import { BottomNavBar } from "@/components/layout/BottomNavBar";

export const dynamic = "force-dynamic";

export default async function ScrapFabricDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [item, sessionUser] = await Promise.all([
    prisma.fabricListing.findUnique({
      where: { id },
      include: {
        seller: {
          select: { id: true, name: true, city: true, phone: true, isVerified: true },
        },
      },
    }),
    getSessionUser(),
  ]);

  if (!item) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar variant="detail" title={item.title} />

      <main className="px-4 pb-24 space-y-5 flex-1">
        {/* Hero Image */}
        <div className="relative aspect-square w-full overflow-hidden rounded-[22px] bg-[var(--color-sage-soft)] border border-[var(--color-border)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover"
          />
          <span className="absolute top-3 left-3 rounded-full bg-[#FEF3C7] border border-[var(--color-ink)] px-3 py-1 text-[11px] font-semibold">
            {item.grade}
          </span>
        </div>

        {/* Summary Header + Eco-Impact Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-[24px] font-semibold leading-tight text-[var(--color-ink)]">
              {item.title}
            </h2>
            <p className="text-[14px] text-[var(--color-ink-muted)]">
              {item.composition}, {item.weightOrLength}
            </p>
            <p className="text-[18px] font-bold text-[var(--color-ink)] tabular-nums pt-0.5">
              {formatRupiah(item.price)}/{item.unit}
            </p>
          </div>
          <EcoImpactBadge
            valueText={`Saves ${item.ecoImpactKg}kg`}
            subText="waste"
            size="md"
            className="shrink-0"
          />
        </div>

        {/* Specifications */}
        <section className="space-y-2">
          <h3 className="text-[14px] font-bold text-[var(--color-ink)]">
            Specifications
          </h3>
          <div className="rounded-[16px] bg-white border border-[var(--color-border)] divide-y divide-[var(--color-border)] text-[13px]">
            <div className="flex justify-between px-3.5 py-2.5">
              <span className="text-[var(--color-ink-muted)]">Jenis Kain</span>
              <span className="font-semibold">{item.fabricType}</span>
            </div>
            <div className="flex justify-between px-3.5 py-2.5">
              <span className="text-[var(--color-ink-muted)]">Warna</span>
              <span className="font-semibold">{item.color}</span>
            </div>
            {item.widthCm && (
              <div className="flex justify-between px-3.5 py-2.5">
                <span className="text-[var(--color-ink-muted)]">Lebar Kain</span>
                <span className="font-semibold">{item.widthCm} cm</span>
              </div>
            )}
            <div className="flex justify-between px-3.5 py-2.5">
              <span className="text-[var(--color-ink-muted)]">Stok Tersedia</span>
              <span className="font-semibold">
                {item.stock} {item.unit}
              </span>
            </div>
            {item.defectNote && (
              <div className="px-3.5 py-2.5 space-y-0.5">
                <span className="text-[var(--color-ink-muted)] block">
                  Catatan Kondisi
                </span>
                <span className="font-medium text-[var(--color-ink)]">
                  {item.defectNote}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Supplier Identity Card */}
        <section className="rounded-[16px] bg-white border border-[var(--color-border)] p-3.5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[14px] text-[var(--color-ink)]">
                {item.seller.name}
              </span>
              {item.seller.isVerified && (
                <CheckCircle2 className="w-4 h-4 text-[var(--color-verified)]" />
              )}
            </div>
            <p className="text-[12px] text-[var(--color-ink-muted)] flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5" /> {item.city}
            </p>
          </div>
          <span className="rounded-full bg-[var(--color-sage-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--color-ink)]">
            Pemasok Kain
          </span>
        </section>

        {/* Quantity Stepper + In-App Order */}
        <InAppOrderBox
          marketplaceType="B2B"
          itemId={item.id}
          itemTitle={item.title}
          unitPrice={item.price}
          unitLabel={item.unit}
          stock={item.stock}
          sellerId={item.seller.id}
          sellerName={item.seller.name}
          loggedInBuyer={
            sessionUser
              ? {
                  id: sessionUser.id,
                  role: sessionUser.role,
                  name: sessionUser.name,
                  city: sessionUser.city,
                  address: sessionUser.address,
                  phone: sessionUser.phone,
                }
              : null
          }
        />
      </main>

      <BottomNavBar variant="default" fabColor="terracotta" />
    </div>
  );
}
