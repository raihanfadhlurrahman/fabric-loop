import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { ROLE_META } from "@/constants/account";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { RoleAccessGuard } from "@/components/features/akun/RoleAccessGuard";
import { SupplierDashboardClient } from "@/components/features/akun/SupplierDashboardClient";

export const dynamic = "force-dynamic";

export default async function SupplierDashboardPage() {
  const sessionUser = await getSessionUser();

  if (!sessionUser || sessionUser.role !== "SUPPLIER") {
    const currentLabel = sessionUser
      ? ROLE_META[sessionUser.role]?.label ?? sessionUser.role
      : null;
    return (
      <div className="min-h-screen flex flex-col">
        <TopAppBar variant="detail" title="Dashboard Pemasok" />
        <main className="px-4 pb-24 pt-1 flex-1">
          <RoleAccessGuard
            requiredRoleLabel="Pemasok Kain"
            currentRoleLabel={currentLabel}
          />
        </main>
        <BottomNavBar variant="default" fabColor="mint" />
      </div>
    );
  }

  const [fabrics, orders] = await Promise.all([
    prisma.fabricListing.findMany({
      where: { sellerId: sessionUser.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { sellerId: sessionUser.id, marketplaceType: "B2B" },
      include: {
        fabricListing: { select: { title: true, unit: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar variant="detail" title="Dashboard Pemasok" />

      <main className="px-4 pb-24 pt-1 flex-1">
        <SupplierDashboardClient
          supplierName={sessionUser.name}
          supplierCity={sessionUser.city}
          isVerified={sessionUser.isVerified}
          initialFabrics={fabrics.map((f) => ({
            id: f.id,
            title: f.title,
            fabricType: f.fabricType,
            composition: f.composition,
            color: f.color,
            grade: f.grade,
            defectNote: f.defectNote,
            price: f.price,
            unit: f.unit,
            stock: f.stock,
            city: f.city,
            status: f.status,
            imageUrl: f.imageUrl,
          }))}
          initialOrders={orders.map((o) => ({
            id: o.id,
            itemTitle: o.fabricListing?.title ?? "Lot Kain Sisa",
            buyerName: o.buyerName ?? "Pengrajin",
            buyerCity: o.buyerCity ?? "Yogyakarta",
            quantity: o.quantity,
            unit: o.fabricListing?.unit ?? "kg",
            total: o.total,
            status: o.status,
            notes: o.notes,
          }))}
        />
      </main>

      <BottomNavBar variant="default" fabColor="mint" />
    </div>
  );
}
