"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Home } from "lucide-react";
import type { SessionUser } from "@/lib/session";
import type {
  AccountOption,
  AdminPilotOverview,
  MyFabricSummary,
  MyReworkSummary,
} from "@/types";
import { GuestAuthSection } from "./GuestAuthSection";
import { ProfileSummaryCard } from "./ProfileSummaryCard";

interface AccountHubClientProps {
  currentUser: SessionUser | null;
  demoAccounts: AccountOption[];
  myOrderCount?: number;
  myFabrics?: MyFabricSummary[];
  myReworks?: MyReworkSummary[];
  adminOverview?: AdminPilotOverview | null;
}

export function AccountHubClient({
  currentUser,
  demoAccounts,
}: AccountHubClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch("/api/session", { method: "DELETE" });
    router.refresh();
    setLoading(false);
  }

  if (!currentUser) {
    return (
      <GuestAuthSection
        demoAccounts={demoAccounts}
        onSuccess={() => router.refresh()}
      />
    );
  }

  return (
    <div className="space-y-4">
      <ProfileSummaryCard
        user={currentUser}
        loading={loading}
        onLogout={handleLogout}
      />

      {/* Info ringkas tanpa tombol dashboard duplikat */}
      <section className="rounded-[18px] bg-[var(--color-mint)]/45 border border-[var(--color-ink)]/15 p-4 flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="font-bold text-[13px] text-[var(--color-ink)]">
            Ringkasan &amp; Kelola Peran Ada di Beranda
          </p>
          <p className="text-[12px] text-[var(--color-ink-muted)]">
            Pantau stok, karya rework, dan statistikmu langsung dari halaman Home.
          </p>
        </div>
        <Link
          href="/"
          className="shrink-0 rounded-full bg-[var(--color-ink)] text-white px-3.5 py-2 text-[12px] font-bold inline-flex items-center gap-1.5"
        >
          <Home className="w-3.5 h-3.5" />
          Ke Home
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    </div>
  );
}
