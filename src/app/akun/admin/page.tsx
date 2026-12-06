import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { ROLE_META } from "@/constants/account";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { AdminBottomNav } from "@/components/layout/AdminBottomNav";
import { RoleAccessGuard } from "@/components/features/akun/RoleAccessGuard";
import { AdminDashboardClient } from "@/components/features/akun/AdminDashboardClient";

export const dynamic = "force-dynamic";

const PILOT_CITIES = ["Tasikmalaya", "Yogyakarta", "Jakarta"];

export default async function AdminDashboardPage() {
  const sessionUser = await getSessionUser();

  if (!sessionUser || sessionUser.role !== "ADMIN") {
    const currentLabel = sessionUser
      ? ROLE_META[sessionUser.role]?.label ?? sessionUser.role
      : null;
    return (
      <div className="min-h-screen flex flex-col">
        <TopAppBar variant="detail" title="Admin & KPI Pilot" />
        <main className="px-4 pb-24 pt-1 flex-1">
          <RoleAccessGuard
            requiredRoleLabel="Admin Ekosistem"
            currentRoleLabel={currentLabel}
          />
        </main>
        <BottomNavBar variant="default" fabColor="mint" />
      </div>
    );
  }

  const [users, fabrics, reworks, orders] = await Promise.all([
    prisma.user.findMany({
      where: { role: { in: ["SUPPLIER", "ARTISAN", "CONSUMER"] } },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        city: true,
        isVerified: true,
        ordersAsBuyer: {
          select: {
            quantity: true,
            fabricListing: { select: { title: true } },
            reworkProduct: { select: { title: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.fabricListing.findMany({
      include: { seller: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.reworkProduct.findMany({
      include: { artisan: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      include: {
        seller: { select: { name: true } },
        fabricListing: { select: { title: true } },
        reworkProduct: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const completedOrders = orders.filter((o) => o.status === "COMPLETED");
  const validOrders = orders.filter((o) =>
    ["PROCESSING", "SHIPPED", "COMPLETED"].includes(o.status)
  );

  // Hitung Trend Dagangan Terlaris (dari semua pesanan yang tidak dibatalkan)
  const trendMap = new Map<
    string,
    {
      title: string;
      type: "B2B" | "B2C";
      totalQty: number;
      orderCount: number;
      totalRevenue: number;
    }
  >();

  for (const o of orders) {
    if (o.status === "CANCELLED") continue;
    const title =
      o.fabricListing?.title ?? o.reworkProduct?.title ?? "Item Fabric Loop";
    const key = `${o.marketplaceType}:${title}`;
    const existing = trendMap.get(key) ?? {
      title,
      type: o.marketplaceType === "B2B" ? "B2B" : "B2C",
      totalQty: 0,
      orderCount: 0,
      totalRevenue: 0,
    };
    existing.totalQty += o.quantity;
    existing.orderCount += 1;
    existing.totalRevenue += o.total;
    trendMap.set(key, existing);
  }

  const trendingItems = Array.from(trendMap.values())
    .sort((a, b) => b.totalQty - a.totalQty || b.orderCount - a.orderCount)
    .slice(0, 6);

  const cityBreakdown = PILOT_CITIES.map((city) => ({
    city,
    suppliers: users.filter(
      (u) =>
        u.role === "SUPPLIER" &&
        u.city.toLowerCase().includes(city.toLowerCase())
    ).length,
    artisans: users.filter(
      (u) =>
        u.role === "ARTISAN" &&
        u.city.toLowerCase().includes(city.toLowerCase())
    ).length,
    listings:
      fabrics.filter((f) => f.city.toLowerCase().includes(city.toLowerCase()))
        .length +
      reworks.filter((r) => r.city.toLowerCase().includes(city.toLowerCase()))
        .length,
  }));

  const kpis = {
    activeSuppliers: users.filter((u) => u.role === "SUPPLIER").length,
    activeFabrics: fabrics.filter((f) => f.status === "ACTIVE").length,
    activeArtisans: users.filter((u) => u.role === "ARTISAN").length,
    consumerCount: users.filter((u) => u.role === "CONSUMER").length,
    conversionRate:
      orders.length > 0 ? (completedOrders.length / orders.length) * 100 : 0,
    materialVolumeSold: validOrders
      .filter((o) => o.marketplaceType === "B2B")
      .reduce((sum, o) => sum + o.quantity, 0),
    gmv: validOrders.reduce((sum, o) => sum + o.total, 0),
    reworkSold: validOrders
      .filter((o) => o.marketplaceType === "B2C")
      .reduce((sum, o) => sum + o.quantity, 0),
    cityBreakdown,
    trendingItems,
  };

  const initialUsers = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    city: u.city,
    isVerified: u.isVerified,
    purchasedSummary: u.ordersAsBuyer.map(
      (o) =>
        `${o.fabricListing?.title ?? o.reworkProduct?.title ?? "Item"} (${o.quantity})`
    ),
  }));

  const initialListings = [
    ...fabrics.map((f) => ({
      id: f.id,
      type: "B2B" as const,
      title: f.title,
      ownerName: f.seller.name,
      city: f.city,
      status: f.status,
    })),
    ...reworks.map((r) => ({
      id: r.id,
      type: "B2C" as const,
      title: r.title,
      ownerName: r.artisan.name,
      city: r.city,
      status: r.status,
    })),
  ];

  const initialOrders = orders.map((o) => ({
    id: o.id,
    marketplaceType: o.marketplaceType,
    itemTitle:
      o.fabricListing?.title ?? o.reworkProduct?.title ?? "Item Fabric Loop",
    buyerName: o.buyerName ?? "Pembeli",
    sellerName: o.seller.name,
    total: o.total,
    status: o.status,
  }));

  return (
    <div className="min-h-screen flex flex-col">
      <main className="px-4 md:px-6 pb-24 pt-4 flex-1">
        <Suspense fallback={null}>
          <AdminDashboardClient
            kpis={kpis}
            initialUsers={initialUsers}
            initialListings={initialListings}
            initialOrders={initialOrders}
          />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <AdminBottomNav />
      </Suspense>
    </div>
  );
}
