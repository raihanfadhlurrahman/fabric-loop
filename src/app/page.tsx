import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { getHomeHubData } from "@/services/catalog.service";
import { HomeHubClient } from "@/components/features/marketplace/HomeHubClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const sessionUser = await getSessionUser();
  if (sessionUser?.role === "ADMIN") {
    redirect("/akun/admin");
  }

  const hubData = await getHomeHubData(sessionUser);

  return (
    <HomeHubClient
      makers={hubData.makers}
      fabricCount={hubData.fabricCount}
      reworkCount={hubData.reworkCount}
      totalWasteSavedKg={hubData.totalWasteSavedKg}
      accountCity={sessionUser?.city ?? null}
      personalStats={hubData.personalStats}
    />
  );
}
