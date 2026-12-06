import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { HomeHubClient } from "@/components/features/marketplace/HomeHubClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const sessionUser = await getSessionUser();
  if (sessionUser?.role === "ADMIN") {
    redirect("/akun/admin");
  }

  const [makers, fabricCount, reworkCount] = await Promise.all([
    prisma.user.findMany({
      where: { role: { in: ["SUPPLIER", "ARTISAN"] } },
      select: {
        id: true,
        name: true,
        role: true,
        city: true,
        isVerified: true,
        _count: {
          select: {
            fabricListings: true,
            reworkProducts: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
      take: 8,
    }),
    prisma.fabricListing.count({ where: { status: "ACTIVE" } }),
    prisma.reworkProduct.count({ where: { status: "ACTIVE" } }),
  ]);

  let personalStats: {
    id: string;
    name: string;
    role: string;
    isVerified: boolean;
    primaryCount: number;
    secondaryCount: number;
    gmv: number;
  } | null = null;

  if (sessionUser) {
    if (sessionUser.role === "SUPPLIER") {
      const [lotCount, incomingOrders] = await Promise.all([
        prisma.fabricListing.count({
          where: { sellerId: sessionUser.id, status: "ACTIVE" },
        }),
        prisma.order.count({
          where: { sellerId: sessionUser.id, marketplaceType: "B2B" },
        }),
      ]);
      personalStats = {
        id: sessionUser.id,
        name: sessionUser.name,
        role: sessionUser.role,
        isVerified: sessionUser.isVerified,
        primaryCount: lotCount,
        secondaryCount: incomingOrders,
        gmv: 0,
      };
    } else if (sessionUser.role === "ARTISAN") {
      const [workCount, incomingOrders] = await Promise.all([
        prisma.reworkProduct.count({
          where: { artisanId: sessionUser.id, status: "ACTIVE" },
        }),
        prisma.order.count({
          where: { sellerId: sessionUser.id, marketplaceType: "B2C" },
        }),
      ]);
      personalStats = {
        id: sessionUser.id,
        name: sessionUser.name,
        role: sessionUser.role,
        isVerified: sessionUser.isVerified,
        primaryCount: workCount,
        secondaryCount: incomingOrders,
        gmv: 0,
      };
    } else if (sessionUser.role === "ADMIN") {
      const [orderCount, gmvAgg] = await Promise.all([
        prisma.order.count(),
        prisma.order.aggregate({
          where: { status: { in: ["PROCESSING", "SHIPPED", "COMPLETED"] } },
          _sum: { total: true },
        }),
      ]);
      personalStats = {
        id: sessionUser.id,
        name: sessionUser.name,
        role: sessionUser.role,
        isVerified: sessionUser.isVerified,
        primaryCount: orderCount,
        secondaryCount: makers.length,
        gmv: gmvAgg._sum.total ?? 0,
      };
    } else {
      const [myOrders, myReviews] = await Promise.all([
        prisma.order.count({ where: { buyerId: sessionUser.id } }),
        prisma.review.count({ where: { reviewerId: sessionUser.id } }),
      ]);
      personalStats = {
        id: sessionUser.id,
        name: sessionUser.name,
        role: sessionUser.role,
        isVerified: sessionUser.isVerified,
        primaryCount: myOrders,
        secondaryCount: myReviews,
        gmv: 0,
      };
    }
  }

  const totalWasteSavedKg = 1240;

  return (
    <HomeHubClient
      makers={makers.map((m) => ({
        id: m.id,
        name: m.name,
        role: m.role,
        city: m.city,
        isVerified: m.isVerified,
        itemCount:
          m.role === "SUPPLIER"
            ? m._count.fabricListings
            : m._count.reworkProducts,
      }))}
      fabricCount={fabricCount}
      reworkCount={reworkCount}
      totalWasteSavedKg={totalWasteSavedKg}
      accountCity={sessionUser?.city ?? null}
      personalStats={personalStats}
    />
  );
}
