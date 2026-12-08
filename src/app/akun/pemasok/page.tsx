import { getSessionUser } from "@/lib/session";
import { ROLE_META } from "@/constants/account";
import { getSupplierDashboardData } from "@/services/dashboard.service";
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

  const { fabrics, orders } = await getSupplierDashboardData(sessionUser.id);

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar variant="detail" title="Dashboard Pemasok" />

      <main className="px-4 pb-24 pt-1 flex-1">
        <SupplierDashboardClient
          supplierName={sessionUser.name}
          supplierCity={sessionUser.city}
          isVerified={sessionUser.isVerified}
          initialFabrics={fabrics}
          initialOrders={orders}
        />
      </main>

      <BottomNavBar variant="default" fabColor="mint" />
    </div>
  );
}
