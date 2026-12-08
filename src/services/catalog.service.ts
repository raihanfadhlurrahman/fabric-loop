import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/session";
import type {
  FabricListingDTO,
  FeaturedMaker,
  PersonalHomeStats,
  ReworkProductDTO,
} from "@/types";

export async function getHomeHubData(sessionUser: SessionUser | null): Promise<{
  makers: FeaturedMaker[];
  fabricCount: number;
  reworkCount: number;
  totalWasteSavedKg: number;
  personalStats: PersonalHomeStats | null;
}> {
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

  let personalStats: PersonalHomeStats | null = null;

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

  return {
    makers: makers.map((m) => ({
      id: m.id,
      name: m.name,
      role: m.role,
      city: m.city,
      isVerified: m.isVerified,
      itemCount:
        m.role === "SUPPLIER"
          ? m._count.fabricListings
          : m._count.reworkProducts,
    })),
    fabricCount,
    reworkCount,
    totalWasteSavedKg: 1240,
    personalStats,
  };
}

export async function getFilteredFabrics(
  q: string,
  filter: string
): Promise<FabricListingDTO[]> {
  const allFabrics = await prisma.fabricListing.findMany({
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
  });

  const qLower = q.toLowerCase();
  const filterLower = filter.toLowerCase();

  return allFabrics.filter((item) => {
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(qLower) ||
      item.fabricType.toLowerCase().includes(qLower) ||
      item.color.toLowerCase().includes(qLower) ||
      item.city.toLowerCase().includes(qLower);

    const matchesChip =
      filter === "Semua" ||
      item.color.toLowerCase().includes(filterLower) ||
      item.fabricType.toLowerCase().includes(filterLower) ||
      item.grade.toLowerCase().includes(filterLower) ||
      item.city.toLowerCase().includes(filterLower);

    return matchesQuery && matchesChip;
  });
}

export async function getFabricById(id: string): Promise<FabricListingDTO | null> {
  return prisma.fabricListing.findUnique({
    where: { id },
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
  });
}

export async function getFilteredReworks(
  q: string,
  category: string
): Promise<ReworkProductDTO[]> {
  const allReworks = await prisma.reworkProduct.findMany({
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
  });

  const qLower = q.toLowerCase();
  const catLower = category.toLowerCase();

  return allReworks.filter((item) => {
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(qLower) ||
      item.category.toLowerCase().includes(qLower) ||
      item.artisan.name.toLowerCase().includes(qLower);

    const matchesCategory =
      category === "Semua" || item.category.toLowerCase() === catLower;

    return matchesQuery && matchesCategory;
  });
}

export async function getReworkById(id: string): Promise<ReworkProductDTO | null> {
  return prisma.reworkProduct.findUnique({
    where: { id },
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
  });
}

export async function createFabricListing(
  sellerId: string,
  sellerCity: string,
  input: Record<string, unknown>
) {
  return prisma.fabricListing.create({
    data: {
      sellerId,
      title: String(input.title).trim(),
      fabricType: String(input.fabricType),
      composition: String(input.composition).trim(),
      color: String(input.color).trim(),
      widthCm: input.widthCm ? Number(input.widthCm) : null,
      weightOrLength: String(input.weightOrLength || "1 kg").trim(),
      unit: input.unit === "m" ? "m" : "kg",
      grade: String(input.grade || "Grade A - Export"),
      defectNote: input.defectNote ? String(input.defectNote).trim() : null,
      price: Number(input.price),
      stock: Number(input.stock),
      city: String(input.city || sellerCity).trim(),
      imageUrl:
        String(input.imageUrl || "").trim() ||
        "/images/products/fabric-denim.jpg",
      status: "ACTIVE",
    },
  });
}

export async function updateFabricListing(
  id: string,
  userId: string,
  userRole: string,
  body: Record<string, unknown>
) {
  const existing = await prisma.fabricListing.findUnique({
    where: { id },
    select: { id: true, sellerId: true },
  });
  if (!existing) throw new Error("NOT_FOUND");
  if (existing.sellerId !== userId && userRole !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }

  return prisma.fabricListing.update({
    where: { id },
    data: {
      ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
      ...(body.fabricType !== undefined
        ? { fabricType: String(body.fabricType) }
        : {}),
      ...(body.composition !== undefined
        ? { composition: String(body.composition).trim() }
        : {}),
      ...(body.color !== undefined ? { color: String(body.color).trim() } : {}),
      ...(body.grade !== undefined ? { grade: String(body.grade) } : {}),
      ...(body.defectNote !== undefined
        ? { defectNote: body.defectNote ? String(body.defectNote).trim() : null }
        : {}),
      ...(body.price !== undefined ? { price: Number(body.price) } : {}),
      ...(body.unit !== undefined
        ? { unit: body.unit === "m" ? "m" : "kg" }
        : {}),
      ...(body.stock !== undefined
        ? { stock: Math.max(0, Number(body.stock)) }
        : {}),
      ...(body.city !== undefined ? { city: String(body.city).trim() } : {}),
      ...(body.imageUrl !== undefined
        ? { imageUrl: String(body.imageUrl).trim() }
        : {}),
      ...(body.status !== undefined
        ? { status: body.status === "INACTIVE" ? "INACTIVE" : "ACTIVE" }
        : {}),
    },
  });
}

export async function deleteFabricListing(
  id: string,
  userId: string,
  userRole: string
) {
  const existing = await prisma.fabricListing.findUnique({
    where: { id },
    select: { id: true, sellerId: true },
  });
  if (!existing) throw new Error("NOT_FOUND");
  if (existing.sellerId !== userId && userRole !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.updateMany({
      where: { fabricListingId: id },
      data: { fabricListingId: null },
    });
    await tx.fabricListing.delete({ where: { id } });
  });
}

export async function createReworkProduct(
  artisanId: string,
  artisanCity: string,
  input: Record<string, unknown>
) {
  return prisma.reworkProduct.create({
    data: {
      artisanId,
      title: String(input.title).trim(),
      category: String(input.category || "Jaket"),
      styleBadge: String(input.styleBadge || "Artisan"),
      materials: String(input.materials).trim(),
      size: String(input.size || "All Size").trim(),
      price: Number(input.price),
      stock: Number(input.stock),
      ecoImpactKg: input.ecoImpactKg ? Number(input.ecoImpactKg) : 1.5,
      description:
        String(input.description || "").trim() ||
        "Produk upcycle handmade dari kain sisa pilihan.",
      city: artisanCity,
      imageUrl:
        String(input.imageUrl || "").trim() ||
        "/images/products/rework-abstract-shirt.jpg",
      status: "ACTIVE",
    },
  });
}

export async function updateReworkProduct(
  id: string,
  userId: string,
  userRole: string,
  body: Record<string, unknown>
) {
  const existing = await prisma.reworkProduct.findUnique({
    where: { id },
    select: { id: true, artisanId: true },
  });
  if (!existing) throw new Error("NOT_FOUND");
  if (existing.artisanId !== userId && userRole !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }

  return prisma.reworkProduct.update({
    where: { id },
    data: {
      ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
      ...(body.category !== undefined
        ? { category: String(body.category) }
        : {}),
      ...(body.styleBadge !== undefined
        ? { styleBadge: String(body.styleBadge) }
        : {}),
      ...(body.materials !== undefined
        ? { materials: String(body.materials).trim() }
        : {}),
      ...(body.size !== undefined ? { size: String(body.size).trim() } : {}),
      ...(body.price !== undefined ? { price: Number(body.price) } : {}),
      ...(body.stock !== undefined
        ? { stock: Math.max(0, Number(body.stock)) }
        : {}),
      ...(body.ecoImpactKg !== undefined
        ? { ecoImpactKg: Number(body.ecoImpactKg) }
        : {}),
      ...(body.description !== undefined
        ? { description: String(body.description).trim() }
        : {}),
      ...(body.imageUrl !== undefined
        ? { imageUrl: String(body.imageUrl).trim() }
        : {}),
      ...(body.status !== undefined
        ? { status: body.status === "INACTIVE" ? "INACTIVE" : "ACTIVE" }
        : {}),
    },
  });
}

export async function deleteReworkProduct(
  id: string,
  userId: string,
  userRole: string
) {
  const existing = await prisma.reworkProduct.findUnique({
    where: { id },
    select: { id: true, artisanId: true },
  });
  if (!existing) throw new Error("NOT_FOUND");
  if (existing.artisanId !== userId && userRole !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.updateMany({
      where: { reworkProductId: id },
      data: { reworkProductId: null },
    });
    await tx.reworkProduct.delete({ where: { id } });
  });
}
