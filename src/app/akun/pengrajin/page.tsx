import { getSessionUser } from "@/lib/session";
import { ROLE_META } from "@/constants/account";
import { getArtisanDashboardData } from "@/services/dashboard.service";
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

  const { reworks, orders } = await getArtisanDashboardData(sessionUser.id);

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
          initialReworks={reworks}
          initialOrders={orders}
        />
      </main>

      <BottomNavBar variant="b2c" fabColor="terracotta" />
    </div>
  );
}
