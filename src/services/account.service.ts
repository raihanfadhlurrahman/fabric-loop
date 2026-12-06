import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/session";
import type {
  AccountHubData,
  AccountOption,
  AdminPilotOverview,
  MyFabricSummary,
  MyReworkSummary,
} from "@/types";

const ACCOUNT_SELECT = {
  id: true,
  name: true,
  role: true,
  city: true,
  isVerified: true,
} as const;

export async function getAccountHubData(
  currentUser: SessionUser | null
): Promise<AccountHubData> {
  if (!currentUser) {
    const demoAccounts: AccountOption[] = await prisma.user.findMany({
      select: ACCOUNT_SELECT,
      orderBy: { createdAt: "asc" },
      take: 4,
    });

    return {
      demoAccounts,
      myOrderCount: 0,
      myFabrics: [],
      myReworks: [],
      adminOverview: null,
    };
  }

  const myOrderCount = await prisma.order.count({
    where: {
      OR: [{ buyerId: currentUser.id }, { sellerId: currentUser.id }],
    },
  });

  let myFabrics: MyFabricSummary[] = [];
  let myReworks: MyReworkSummary[] = [];
  let adminOverview: AdminPilotOverview | null = null;

  if (currentUser.role === "SUPPLIER") {
    myFabrics = await prisma.fabricListing.findMany({
      where: { sellerId: currentUser.id },
      select: {
        id: true,
        title: true,
        grade: true,
        price: true,
        unit: true,
        stock: true,
        status: true,
      },
      orderBy: { createdAt: "desc" },
    });
  } else if (currentUser.role === "ARTISAN") {
    myReworks = await prisma.reworkProduct.findMany({
      where: { artisanId: currentUser.id },
      select: {
        id: true,
        title: true,
        category: true,
        price: true,
        stock: true,
        status: true,
      },
      orderBy: { createdAt: "desc" },
    });
  } else if (currentUser.role === "ADMIN") {
    const [fabricCount, reworkCount, orderCount, gmvAgg, accounts] =
      await Promise.all([
        prisma.fabricListing.count(),
        prisma.reworkProduct.count(),
        prisma.order.count(),
        prisma.order.aggregate({
          where: {
            status: { in: ["PROCESSING", "SHIPPED", "COMPLETED"] },
          },
          _sum: { total: true },
        }),
        prisma.user.findMany({
          select: ACCOUNT_SELECT,
          orderBy: { createdAt: "asc" },
        }),
      ]);

    adminOverview = {
      fabricCount,
      reworkCount,
      orderCount,
      totalGmv: gmvAgg._sum.total ?? 0,
      accounts,
    };
  }

  return {
    demoAccounts: [],
    myOrderCount,
    myFabrics,
    myReworks,
    adminOverview,
  };
}
