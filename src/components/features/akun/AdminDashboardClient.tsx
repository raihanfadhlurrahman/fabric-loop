"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Info, Search, Shield } from "lucide-react";
import { ADMIN_REJECT_REASONS, ADMIN_TAB_META } from "@/constants/marketplace";
import { AdminOverviewTab } from "./admin/AdminOverviewTab";
import { AdminVerificationTab } from "./admin/AdminVerificationTab";
import { AdminModerationTab } from "./admin/AdminModerationTab";
import { AdminTransactionsTab } from "./admin/AdminTransactionsTab";
import { AdminModals } from "./admin/AdminModals";
import type {
  AdminKpiMetrics,
  AdminListingRow,
  AdminOrderRow,
  AdminUserRow,
} from "@/types";

interface AdminDashboardClientProps {
  kpis: AdminKpiMetrics;
  initialUsers: AdminUserRow[];
  initialListings: AdminListingRow[];
  initialOrders: AdminOrderRow[];
}

export function AdminDashboardClient({
  kpis,
  initialUsers,
  initialListings,
  initialOrders,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTab = searchParams.get("tab");

  const [tab, setTab] = useState<
    "overview" | "verifikasi" | "moderasi" | "transaksi"
  >("overview");

  useEffect(() => {
    if (
      urlTab === "verifikasi" ||
      urlTab === "moderasi" ||
      urlTab === "transaksi"
    ) {
      setTab(urlTab);
    } else {
      setTab("overview");
    }
  }, [urlTab]);

  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [listings, setListings] = useState<AdminListingRow[]>(initialListings);
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders);

  useEffect(() => setUsers(initialUsers), [initialUsers]);
  useEffect(() => setListings(initialListings), [initialListings]);
  useEffect(() => setOrders(initialOrders), [initialOrders]);

  const [search, setSearch] = useState("");
  const [verifyFilter, setVerifyFilter] = useState<
    "ALL" | "UNVERIFIED" | "VERIFIED" | "CONSUMER"
  >("ALL");
  const [listingFilter, setListingFilter] = useState<"ALL" | "B2B" | "B2C">(
    "ALL"
  );
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [rejectModalTarget, setRejectModalTarget] =
    useState<AdminListingRow | null>(null);
  const [deleteUserTarget, setDeleteUserTarget] =
    useState<AdminUserRow | null>(null);
  const [rejectReason, setRejectReason] = useState(ADMIN_REJECT_REASONS[0]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const q = search.trim().toLowerCase();

  async function patchAdmin(payload: Record<string, unknown>, fallbackErr: string) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || fallbackErr);
      router.refresh();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function toggleVerify(user: AdminUserRow) {
    const next = !user.isVerified;
    const ok = await patchAdmin(
      { action: "toggleVerify", userId: user.id, isVerified: next },
      "Gagal memperbarui verifikasi."
    );
    if (ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isVerified: next } : u))
      );
      setNotice(
        `${user.name} ${
          next ? "berhasil diverifikasi (✓)" : "verifikasi dicabut"
        } dan tersimpan.`
      );
    }
  }

  async function setListingStatus(
    item: AdminListingRow,
    nextStatus: "ACTIVE" | "INACTIVE",
    reason?: string
  ) {
    const ok = await patchAdmin(
      {
        action: "setListingStatus",
        listingId: item.id,
        listingType: item.type,
        status: nextStatus,
      },
      "Gagal memoderasi listing."
    );
    if (ok) {
      setListings((prev) =>
        prev.map((l) => (l.id === item.id ? { ...l, status: nextStatus } : l))
      );
      setNotice(
        reason
          ? `Listing "${item.title}" dinonaktifkan (${reason}) dan tersimpan.`
          : `Listing "${item.title}" disetujui (${nextStatus}) dan tampil di katalog.`
      );
    }
  }

  async function cancelDisputeOrder(order: AdminOrderRow) {
    const ok = await patchAdmin(
      { action: "cancelOrder", orderId: order.id },
      "Gagal membatalkan pesanan."
    );
    if (ok) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, status: "CANCELLED" } : o
        )
      );
      setNotice(`Pesanan "${order.itemTitle}" dibatalkan oleh Admin.`);
    }
  }

  async function handleDeleteUser() {
    if (!deleteUserTarget) return;
    const ok = await patchAdmin(
      { action: "deleteUser", userId: deleteUserTarget.id },
      "Gagal menghapus akun."
    );
    if (ok) {
      setUsers((prev) => prev.filter((u) => u.id !== deleteUserTarget.id));
      setNotice(`Akun "${deleteUserTarget.name}" telah dihapus permanen.`);
      setDeleteUserTarget(null);
    }
  }

  const visibleUsers = users.filter((u) => {
    const matchFilter =
      verifyFilter === "ALL" ||
      (verifyFilter === "CONSUMER"
        ? u.role === "CONSUMER"
        : verifyFilter === "VERIFIED"
        ? u.isVerified && u.role !== "CONSUMER"
        : !u.isVerified && u.role !== "CONSUMER");
    const matchSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.city.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const visibleListings = listings.filter((l) => {
    const matchType = listingFilter === "ALL" || l.type === listingFilter;
    const matchSearch =
      !q ||
      l.title.toLowerCase().includes(q) ||
      l.ownerName.toLowerCase().includes(q) ||
      l.city.toLowerCase().includes(q);
    return matchType && matchSearch;
  });

  const visibleOrders = orders.filter((o) => {
    const matchStatus =
      orderStatusFilter === "ALL" || o.status === orderStatusFilter;
    const matchSearch =
      !q ||
      o.itemTitle.toLowerCase().includes(q) ||
      o.sellerName.toLowerCase().includes(q) ||
      o.buyerName.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const activeMeta = ADMIN_TAB_META[tab];

  return (
    <div className="space-y-4">
      <section className="rounded-[20px] bg-[var(--color-indigo)] text-white p-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Shield className="w-5 h-5 shrink-0" />
          <div>
            <h2 className="font-display text-[17px] font-bold leading-tight">
              ADMIN PANEL · FABRIC LOOP
            </h2>
            <p className="text-[11px] text-white/80">{activeMeta.title}</p>
          </div>
        </div>
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase shrink-0">
          Moderator
        </span>
      </section>

      <section className="rounded-[14px] bg-[#E0E7FF]/60 border border-[var(--color-indigo)]/20 px-3.5 py-2.5 flex items-start gap-2.5 text-[12px] text-[var(--color-ink)]">
        <Info className="w-4 h-4 text-[var(--color-indigo)] shrink-0 mt-0.5" />
        <p className="leading-snug">{activeMeta.desc}</p>
      </section>

      {notice && (
        <div className="rounded-[14px] bg-[var(--color-sage-soft)] border border-[var(--color-ink)] px-3.5 py-2 text-[12px] font-semibold flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[11px] font-bold underline shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-[14px] bg-[#FEE2E2] border border-[#EF4444]/40 px-3.5 py-2 text-[12px] font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {tab === "overview" && (
        <AdminOverviewTab
          kpis={kpis}
          unverifiedCount={users.filter((u) => !u.isVerified && u.role !== "CONSUMER").length}
          inactiveOrPendingListings={listings.filter((l) => l.status !== "ACTIVE").length}
          pendingOrdersCount={orders.filter((o) => o.status === "PENDING").length}
        />
      )}

      {tab !== "overview" && (
        <div className="flex items-center bg-white rounded-full pl-3.5 pr-3 py-2 border border-[var(--color-border)] focus-within:border-[var(--color-indigo)] transition">
          <Search className="w-4 h-4 text-[var(--color-ink-muted)] mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari mitra, email, judul listing, atau penjual..."
            className="flex-1 bg-transparent text-[13px] focus:outline-none"
          />
        </div>
      )}

      {tab === "verifikasi" && (
        <AdminVerificationTab
          users={visibleUsers}
          filter={verifyFilter}
          saving={saving}
          onFilterChange={setVerifyFilter}
          onToggleVerify={toggleVerify}
          onRequestDelete={setDeleteUserTarget}
        />
      )}

      {tab === "moderasi" && (
        <AdminModerationTab
          listings={visibleListings}
          filter={listingFilter}
          saving={saving}
          onFilterChange={setListingFilter}
          onApprove={(item) => setListingStatus(item, "ACTIVE")}
          onRequestReject={setRejectModalTarget}
        />
      )}

      {tab === "transaksi" && (
        <AdminTransactionsTab
          orders={visibleOrders}
          statusFilter={orderStatusFilter}
          saving={saving}
          onStatusFilterChange={setOrderStatusFilter}
          onCancelDispute={cancelDisputeOrder}
        />
      )}

      <AdminModals
        deleteUserTarget={deleteUserTarget}
        rejectModalTarget={rejectModalTarget}
        rejectReason={rejectReason}
        saving={saving}
        onCloseDelete={() => setDeleteUserTarget(null)}
        onConfirmDelete={handleDeleteUser}
        onSelectRejectReason={setRejectReason}
        onCloseReject={() => setRejectModalTarget(null)}
        onConfirmReject={async () => {
          if (!rejectModalTarget) return;
          await setListingStatus(rejectModalTarget, "INACTIVE", rejectReason);
          setRejectModalTarget(null);
        }}
      />
    </div>
  );
}
