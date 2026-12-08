import { getDirectoryUsers } from "@/services/community.service";
import { TopAppBar } from "@/components/layout/TopAppBar";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { SearchDirectoryClient } from "@/components/features/cari/SearchDirectoryClient";

export const dynamic = "force-dynamic";

export default async function SearchDirectoryPage() {
  const directoryUsers = await getDirectoryUsers();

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
