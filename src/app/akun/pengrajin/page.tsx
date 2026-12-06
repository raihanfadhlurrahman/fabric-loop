import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { ROLE_META } from "@/constants/account";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { RoleAccessGuard } from "@/components/features/akun/RoleAccessGuard";
import { ArtisanDashboardClient } from "@/components/features/akun/ArtisanDashboardClient";

export const dynamic = "force-dynamic";

export default async function ArtisanDashboardPage() {
  const sessionUser = await getSessionUser();

  if (!sessionUser || sessionUser.role !== "ARTISAN") {
    const currentLabel = sessionUser
      ? ROLE_META[sessionUser.role]?.label ?? sessionUser.role
      : null;
    return (
      <div className="min-h-screen flex flex-col">
        <TopAppBar variant="detail" title="Dashboard Pengrajin" />
        <main className="px-4 pb-24 pt-1 flex-1">
          <RoleAccessGuard
            requiredRoleLabel="Pengrajin Rework"
            currentRoleLabel={currentLabel}
          />
        </main>
        <BottomNavBar variant="b2c" fabColor="terracotta" />
      </div>
    );
  }

  const [reworks, orders] = await Promise.all([
    prisma.reworkProduct.findMany({
      where: { artisanId: sessionUser.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { sellerId: sessionUser.id, marketplaceType: "B2C" },
      include: {
        reworkProduct: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar variant="detail" title="Dashboard Pengrajin" />

      <main className="px-4 pb-24 pt-1 flex-1">
        <ArtisanDashboardClient
          artisanId={sessionUser.id}
          artisanName={sessionUser.name}
          artisanCity={sessionUser.city}
          artisanBio={
            sessionUser.bio ??
            "Studio upcycle lokal yang mengolah kain sisa menjadi produk fashion bernilai tambah."
          }
          isVerified={sessionUser.isVerified}
          initialReworks={reworks.map((r) => ({
            id: r.id,
            title: r.title,
            category: r.category,
            styleBadge: r.styleBadge,
            materials: r.materials,
            size: r.size,
            price: r.price,
            stock: r.stock,
            ecoImpactKg: r.ecoImpactKg,
            status: r.status,
            imageUrl: r.imageUrl,
          }))}
          initialOrders={orders.map((o) => ({
            id: o.id,
            itemTitle: o.reworkProduct?.title ?? "Produk Rework",
            buyerName: o.buyerName ?? "Konsumen",
            buyerCity: o.buyerCity ?? "Jakarta",
            quantity: o.quantity,
            total: o.total,
            status: o.status,
            notes: o.notes,
          }))}
        />
      </main>

      <BottomNavBar variant="b2c" fabColor="terracotta" />
    </div>
  );
}
