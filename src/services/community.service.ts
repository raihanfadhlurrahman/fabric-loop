import { prisma } from "@/lib/prisma";
import type { DirectoryUserItem } from "@/types";

export async function getDirectoryUsers(): Promise<DirectoryUserItem[]> {
  const users = await prisma.user.findMany({
    where: { role: { in: ["SUPPLIER", "ARTISAN", "CONSUMER"] } },
    select: {
      id: true,
      name: true,
      role: true,
      city: true,
      bio: true,
      isVerified: true,
      _count: {
        select: {
          fabricListings: { where: { status: "ACTIVE" } },
          reworkProducts: { where: { status: "ACTIVE" } },
          ordersAsBuyer: true,
          reviews: true,
        },
      },
    },
    orderBy: [{ isVerified: "desc" }, { createdAt: "asc" }],
  });

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    role: u.role,
    city: u.city,
    bio: u.bio,
    isVerified: u.isVerified,
    fabricCount: u._count.fabricListings,
    reworkCount: u._count.reworkProducts,
    orderCount: u._count.ordersAsBuyer,
    reviewCount: u._count.reviews,
  }));
}

export async function getPublicProfileById(id: string) {
  return prisma.user.findUnique({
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
}

export async function getArtisanProfileById(id: string) {
  return prisma.user.findUnique({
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
    },
  });
}
