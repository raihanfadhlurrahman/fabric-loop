import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { OrdersClient } from "@/components/features/pesanan/OrdersClient";

export const dynamic = "force-dynamic";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>;
}) {
  const [{ created }, sessionUser] = await Promise.all([
    searchParams,
    getSessionUser(),
  ]);

  if (!sessionUser) {
    return (
      <div className="min-h-screen flex flex-col">
        <TopAppBar variant="detail" title="Daftar Pesanan" />
        <main className="px-4 md:px-6 pb-24 pt-2 flex-1">
          <section className="rounded-[20px] bg-white border-[1.5px] border-[var(--color-ink)] p-6 text-center space-y-3 mt-4 max-w-md mx-auto">
            <div className="w-12 h-12 rounded-full bg-[var(--color-mint)] border border-[var(--color-ink)] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5 text-[var(--color-ink)]" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-[18px] font-bold">
                Masuk untuk Melihat Pesanan
              </h2>
              <p className="text-[13px] text-[var(--color-ink-muted)]">
                Riwayat transaksi kain sisa dan karya rework bersifat pribadi. Silakan masuk atau daftar akun terlebih dahulu.
              </p>
            </div>
            <Link
              href="/akun"
              className="w-full rounded-full bg-[var(--color-indigo)] text-white px-4 py-2.5 text-[13px] font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-95 transition"
            >
              Masuk / Daftar Akun
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        </main>
        <BottomNavBar variant="default" fabColor="terracotta" />
      </div>
    );
  }

  const whereClause =
    sessionUser.role === "ADMIN"
      ? {}
      : {
          OR: [{ buyerId: sessionUser.id }, { sellerId: sessionUser.id }],
        };

  const orders = await prisma.order.findMany({
    where: whereClause,
    include: {
      seller: { select: { id: true, name: true, city: true } },
      fabricListing: { select: { title: true, unit: true } },
      reworkProduct: { select: { title: true } },
      reviews: {
        where: { reviewerId: sessionUser.id },
        select: { rating: true },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  const initialOrders = orders.map((order) => ({
    id: order.id,
    marketplaceType: order.marketplaceType,
    title:
      order.fabricListing?.title ??
      order.reworkProduct?.title ??
      "Item Fabric Loop",
    unit: order.fabricListing?.unit ?? "pcs",
    sellerId: order.seller.id,
    sellerName: order.seller.name,
    sellerCity: order.seller.city,
    buyerId: order.buyerId,
    quantity: order.quantity,
    total: order.total,
    status: order.status,
    notes: order.notes,
    existingRating: order.reviews[0]?.rating ?? null,
  }));

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar variant="detail" title="Daftar Pesanan" />

      <main className="px-4 md:px-6 pb-24 space-y-3 flex-1">
        <OrdersClient
          initialOrders={initialOrders}
          created={created === "1"}
          currentUserId={sessionUser.id}
        />
      </main>

      <BottomNavBar variant="default" fabColor="terracotta" />
    </div>
  );
}
