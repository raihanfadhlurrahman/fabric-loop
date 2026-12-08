import { prisma } from "@/lib/prisma";
import { CORE_PILOT_CITIES } from "@/constants/marketplace";
import type {
  AdminKpiMetrics,
  AdminListingRow,
  AdminOrderRow,
  AdminTrendingItem,
  AdminUserRow,
} from "@/types";

export async function getAdminDashboardData(): Promise<{
  kpis: AdminKpiMetrics;
  initialUsers: AdminUserRow[];
  initialListings: AdminListingRow[];
  initialOrders: AdminOrderRow[];
}> {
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

  const trendMap = new Map<string, AdminTrendingItem>();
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

  const cityBreakdown = CORE_PILOT_CITIES.map((city) => ({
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

  const kpis: AdminKpiMetrics = {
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

  const initialUsers: AdminUserRow[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    city: u.city,
    isVerified: u.isVerified,
    purchasedSummary: u.ordersAsBuyer.map(
      (o) =>
        `${o.fabricListing?.title ?? o.reworkProduct?.title ?? "Item"} (${
          o.quantity
        })`
    ),
  }));

  const initialListings: AdminListingRow[] = [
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

  const initialOrders: AdminOrderRow[] = orders.map((o) => ({
    id: o.id,
    marketplaceType: o.marketplaceType,
    itemTitle:
      o.fabricListing?.title ?? o.reworkProduct?.title ?? "Item Fabric Loop",
    buyerName: o.buyerName ?? "Pembeli",
    sellerName: o.seller.name,
    total: o.total,
    status: o.status,
  }));

  return { kpis, initialUsers, initialListings, initialOrders };
}

export async function adminToggleVerifyUser(
  userId: string,
  isVerified: boolean
) {
  return prisma.user.update({
    where: { id: userId },
    data: { isVerified },
    select: { id: true, name: true, isVerified: true },
  });
}

export async function adminModerateListing(
  listingId: string,
  listingType: "B2B" | "B2C",
  status: "ACTIVE" | "INACTIVE"
) {
  if (listingType === "B2B") {
    return prisma.fabricListing.update({
      where: { id: listingId },
      data: { status },
      select: { id: true, status: true },
    });
  }
  return prisma.reworkProduct.update({
    where: { id: listingId },
    data: { status },
    select: { id: true, status: true },
  });
}

export async function adminCancelDisputeOrder(orderId: string) {
  const existing = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      status: true,
      marketplaceType: true,
      fabricListingId: true,
      reworkProductId: true,
      quantity: true,
    },
  });

  if (!existing) throw new Error("NOT_FOUND");

  return prisma.$transaction(async (tx) => {
    if (existing.status === "PROCESSING") {
      if (existing.marketplaceType === "B2B" && existing.fabricListingId) {
        await tx.fabricListing.update({
          where: { id: existing.fabricListingId },
          data: { stock: { increment: existing.quantity }, status: "ACTIVE" },
        });
      } else if (
        existing.marketplaceType === "B2C" &&
        existing.reworkProductId
      ) {
        await tx.reworkProduct.update({
          where: { id: existing.reworkProductId },
          data: { stock: { increment: existing.quantity }, status: "ACTIVE" },
        });
      }
    }

    return tx.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
      select: { id: true, status: true },
    });
  });
}

export async function adminDeleteUserAccount(
  userId: string,
  currentAdminId: string
) {
  if (userId === currentAdminId) throw new Error("SELF_DELETE");

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, name: true },
  });
  if (!target) throw new Error("NOT_FOUND");
  if (target.role === "ADMIN") throw new Error("ADMIN_PROTECTED");

  await prisma.$transaction(async (tx) => {
    await tx.review.deleteMany({ where: { reviewerId: userId } });
    await tx.order.deleteMany({
      where: { OR: [{ buyerId: userId }, { sellerId: userId }] },
    });
    await tx.user.delete({ where: { id: userId } });
  });

  return target.name;
}
