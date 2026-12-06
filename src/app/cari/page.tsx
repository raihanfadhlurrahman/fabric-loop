import { prisma } from "@/lib/prisma";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { SearchDirectoryClient } from "@/components/features/cari/SearchDirectoryClient";

export const dynamic = "force-dynamic";

export default async function SearchDirectoryPage() {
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

  const directoryUsers = users.map((u) => ({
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

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar variant="detail" title="Cari Komunitas" />

      <main className="px-4 md:px-6 pb-24 pt-1 flex-1">
        <SearchDirectoryClient users={directoryUsers} />
      </main>

      <BottomNavBar variant="default" fabColor="mint" />
    </div>
  );
}
