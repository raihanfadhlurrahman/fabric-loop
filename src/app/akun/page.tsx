import { Suspense } from "react";
import { getSessionUser } from "@/lib/session";
import { getAccountHubData } from "@/services/account.service";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { AdminBottomNav } from "@/components/layout/AdminBottomNav";
import { AccountHubClient } from "@/components/features/akun/AccountHubClient";

export const dynamic = "force-dynamic";

export default async function AccountHubPage() {
  const currentUser = await getSessionUser();
  const hubData = await getAccountHubData(currentUser);

  return (
    <div className="min-h-screen flex flex-col">
      <TopAppBar
        variant="detail"
        title={currentUser ? "Akun Saya" : "Masuk & Peran"}
      />

      <main className="px-4 pb-24 pt-1 flex-1">
        <AccountHubClient
          currentUser={currentUser}
          demoAccounts={hubData.demoAccounts}
          myOrderCount={hubData.myOrderCount}
          myFabrics={hubData.myFabrics}
          myReworks={hubData.myReworks}
          adminOverview={hubData.adminOverview}
        />
      </main>

      {currentUser?.role === "ADMIN" ? (
        <Suspense fallback={null}>
          <AdminBottomNav />
        </Suspense>
      ) : (
        <BottomNavBar variant="default" fabColor="mint" />
      )}
    </div>
  );
}
