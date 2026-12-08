import { Suspense } from "react";
import { getSessionUser } from "@/lib/session";
import { ROLE_META } from "@/constants/account";
import { getAdminDashboardData } from "@/services/admin.service";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { AdminBottomNav } from "@/components/layout/AdminBottomNav";
import { RoleAccessGuard } from "@/components/features/akun/RoleAccessGuard";
import { AdminDashboardClient } from "@/components/features/akun/AdminDashboardClient";

export const dynamic = "force-dynamic";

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

  const { kpis, initialUsers, initialListings, initialOrders } =
    await getAdminDashboardData();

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
