"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Info,
  MapPin,
  Phone,
  Search,
  Shield,
  Trash2,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  city: string;
  isVerified: boolean;
  purchasedSummary?: string[];
}

export interface AdminListingRow {
  id: string;
  type: "B2B" | "B2C";
  title: string;
  ownerName: string;
  city: string;
  status: string;
}

export interface AdminOrderRow {
  id: string;
  marketplaceType: string;
  itemTitle: string;
  buyerName: string;
  sellerName: string;
  total: number;
  status: string;
}

export interface AdminCityMetric {
  city: string;
  suppliers: number;
  artisans: number;
  listings: number;
}

export interface AdminTrendingItem {
  title: string;
  type: "B2B" | "B2C";
  totalQty: number;
  orderCount: number;
  totalRevenue: number;
}

export interface AdminKpiMetrics {
  activeSuppliers: number;
  activeFabrics: number;
  activeArtisans: number;
  consumerCount: number;
  conversionRate: number;
  materialVolumeSold: number;
  gmv: number;
  reworkSold: number;
  cityBreakdown: AdminCityMetric[];
  trendingItems: AdminTrendingItem[];
}

interface AdminDashboardClientProps {
  kpis: AdminKpiMetrics;
  initialUsers: AdminUserRow[];
  initialListings: AdminListingRow[];
  initialOrders: AdminOrderRow[];
}

const REJECT_REASONS = [
  "Foto material tidak jelas / buram",
  "Catatan kondisi/cacat belum jujur",
  "Material kotor atau tidak layak olah",
];

const TAB_META = {
  overview: {
    title: "Ringkasan KPI & Antrean",
    desc: "Pantau kesehatan ekosistem Fabric Loop (7 KPI Pilot) dan antrean mitra atau listing yang perlu ditindaklanjuti hari ini.",
  },
  verifikasi: {
    title: "Verifikasi Mitra (Trust & Safety)",
    desc: "Periksa data usaha Pemasok & Pengrajin. Menyetujui verifikasi (✓) akan menampilkan lencana terpercaya di seluruh katalog & profil publik.",
  },
  moderasi: {
    title: "Moderasi Katalog Material",
    desc: "Pastikan foto jelas dan grade kondisi kain/karya jujur. Listing yang dinonaktifkan otomatis disembunyikan dari katalog Kain Sisa maupun Karya Rework.",
  },
  transaksi: {
    title: "Pengawasan Transaksi & Sengketa",
    desc: "Pantau seluruh pesanan Kain Sisa & Karya Rework. Pembatalan sengketa oleh Admin akan menghentikan pesanan dan mengembalikan stok produk jika sempat terpotong.",
  },
} as const;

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
  >(
    urlTab === "verifikasi" || urlTab === "moderasi" || urlTab === "transaksi"
      ? urlTab
      : "overview"
  );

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

  useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

  useEffect(() => {
    setListings(initialListings);
  }, [initialListings]);

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);
  const [search, setSearch] = useState("");
  const [verifyFilter, setVerifyFilter] = useState<
    "ALL" | "UNVERIFIED" | "VERIFIED" | "CONSUMER"
  >("ALL");
  const [listingFilter, setListingFilter] = useState<"ALL" | "B2B" | "B2C">(
    "ALL"
  );
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");
  const [rejectModalTarget, setRejectModalTarget] =
    useState<AdminListingRow | null>(null);
  const [deleteUserTarget, setDeleteUserTarget] =
    useState<AdminUserRow | null>(null);
  const [rejectReason, setRejectReason] = useState(REJECT_REASONS[0]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const q = search.trim().toLowerCase();

  const unverifiedCount = users.filter((u) => !u.isVerified).length;
  const inactiveOrPendingListings = listings.filter(
    (l) => l.status !== "ACTIVE"
  ).length;
  const pendingOrdersCount = orders.filter(
    (o) => o.status === "PENDING"
  ).length;

  async function toggleVerify(user: AdminUserRow) {
    setSaving(true);
    setError(null);
    const next = !user.isVerified;
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggleVerify",
          userId: user.id,
          isVerified: next,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui verifikasi.");

      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isVerified: next } : u))
      );
      setNotice(
        `${user.name} ${
          next ? "berhasil diverifikasi (✓)" : "verifikasi dicabut"
        } dan tersimpan ke database.`
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSaving(false);
    }
  }

  async function setListingStatus(
    item: AdminListingRow,
    nextStatus: "ACTIVE" | "INACTIVE",
    reason?: string
  ) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "setListingStatus",
          listingId: item.id,
          listingType: item.type,
          status: nextStatus,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal memoderasi listing.");

      setListings((prev) =>
        prev.map((l) => (l.id === item.id ? { ...l, status: nextStatus } : l))
      );
      setNotice(
        reason
          ? `Listing "${item.title}" dinonaktifkan (${reason}) dan tersimpan.`
          : `Listing "${item.title}" disetujui (${nextStatus}) dan tampil di katalog.`
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSaving(false);
    }
  }

  async function cancelDisputeOrder(order: AdminOrderRow) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cancelOrder",
          orderId: order.id,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal membatalkan pesanan.");

      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, status: "CANCELLED" } : o
        )
      );
      setNotice(
        `Pesanan "${order.itemTitle}" dibatalkan oleh Admin dan tersimpan ke database.`
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSaving(false);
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

  async function handleDeleteUser() {
    if (!deleteUserTarget) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "deleteUser",
          userId: deleteUserTarget.id,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menghapus akun.");

      setUsers((prev) => prev.filter((u) => u.id !== deleteUserTarget.id));
      setNotice(`Akun "${deleteUserTarget.name}" telah dihapus permanen.`);
      setDeleteUserTarget(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSaving(false);
    }
  }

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

  const activeMeta = TAB_META[tab];

  return (
    <div className="space-y-4">
      {/* Indigo Admin Authority Header (Tanpa duplikasi tab dengan BottomNav) */}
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

      {/* Deskripsi Fungsi Fitur Admin */}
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

      {/* TAB 0: OVERVIEW / RINGKASAN */}
      {tab === "overview" && (
        <div className="space-y-4">
          {/* Action Queue */}
          <section className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-2.5">
            <h3 className="font-display text-[15px] font-bold">
              Antrean Tugas Admin
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Link
                href="/akun/admin?tab=verifikasi"
                className="rounded-[14px] bg-[#FEF08A]/70 border border-[var(--color-ink)]/15 p-3 flex items-center justify-between hover:border-[var(--color-ink)] transition"
              >
                <div>
                  <p className="font-display text-[20px] font-bold">
                    {unverifiedCount}
                  </p>
                  <p className="text-[11px] font-semibold">
                    Mitra Belum Verifikasi
                  </p>
                </div>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/akun/admin?tab=moderasi"
                className="rounded-[14px] bg-[var(--color-sage-soft)]/70 border border-[var(--color-ink)]/15 p-3 flex items-center justify-between hover:border-[var(--color-ink)] transition"
              >
                <div>
                  <p className="font-display text-[20px] font-bold">
                    {inactiveOrPendingListings}
                  </p>
                  <p className="text-[11px] font-semibold">
                    Listing Nonaktif/Tinjau
                  </p>
                </div>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/akun/admin?tab=transaksi"
                className="rounded-[14px] bg-[#E0E7FF] border border-[var(--color-ink)]/15 p-3 flex items-center justify-between hover:border-[var(--color-indigo)] transition"
              >
                <div>
                  <p className="font-display text-[20px] font-bold">
                    {pendingOrdersCount}
                  </p>
                  <p className="text-[11px] font-semibold">
                    Pesanan Pending
                  </p>
                </div>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </section>

          {/* 7 Metrik KPI Pilot */}
          <section className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-3">
            <h3 className="font-display text-[15px] font-bold">
              7 Metrik KPI Pilot
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-[12px] bg-[var(--color-cream)] p-3 border border-[var(--color-border)]">
                <p className="text-[10px] font-bold uppercase text-[var(--color-ink-muted)]">
                  Total GMV
                </p>
                <p className="font-display text-[18px] font-bold tabular-nums">
                  {formatRupiah(kpis.gmv)}
                </p>
              </div>
              <div className="rounded-[12px] bg-[var(--color-cream)] p-3 border border-[var(--color-border)]">
                <p className="text-[10px] font-bold uppercase text-[var(--color-ink-muted)]">
                  Conversion Rate
                </p>
                <p className="font-display text-[18px] font-bold tabular-nums">
                  {kpis.conversionRate.toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="rounded-[12px] bg-[var(--color-sage-soft)]/55 p-2.5">
                <p className="font-display text-[18px] font-bold">
                  {kpis.activeSuppliers}
                </p>
                <p className="text-[10px] font-semibold">Pemasok</p>
              </div>
              <div className="rounded-[12px] bg-[var(--badge-artisan)]/55 p-2.5">
                <p className="font-display text-[18px] font-bold">
                  {kpis.activeArtisans}
                </p>
                <p className="text-[10px] font-semibold">Pengrajin</p>
              </div>
              <div className="rounded-[12px] bg-[var(--badge-curated)] p-2.5">
                <p className="font-display text-[18px] font-bold">
                  {kpis.consumerCount}
                </p>
                <p className="text-[10px] font-semibold">Konsumen</p>
              </div>
              <div className="rounded-[12px] bg-[var(--color-sage-soft)]/55 p-2.5">
                <p className="font-display text-[18px] font-bold">
                  {kpis.activeFabrics}
                </p>
                <p className="text-[10px] font-semibold">Listing Kain</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-[12px] bg-[#E0E7FF]/60 p-2.5">
                <p className="font-display text-[16px] font-bold">
                  {kpis.materialVolumeSold} kg/m
                </p>
                <p className="text-[10px] font-semibold">
                  Volume Material Terjual
                </p>
              </div>
              <div className="rounded-[12px] bg-[var(--badge-curated)] p-2.5">
                <p className="font-display text-[16px] font-bold">
                  {kpis.reworkSold} pcs
                </p>
                <p className="text-[10px] font-semibold">
                  Produk Rework Terjual
                </p>
              </div>
            </div>
          </section>

          {/* Trend Dagangan Paling Laku */}
          <section className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-2.5">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[var(--color-terracotta-hover)]" />
              <h3 className="font-display text-[15px] font-bold">
                Trend Dagangan Paling Laku
              </h3>
            </div>
            {kpis.trendingItems.length === 0 ? (
              <p className="text-[12px] text-[var(--color-ink-muted)]">
                Belum ada data pembelian untuk dianalisis.
              </p>
            ) : (
              <div className="divide-y divide-[var(--color-border)]">
                {kpis.trendingItems.map((item, idx) => (
                  <div
                    key={`${item.type}-${item.title}`}
                    className="py-2 flex items-center justify-between gap-2 text-[12px]"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-[var(--color-indigo)] mr-1.5">
                        #{idx + 1}
                      </span>
                      <span className="font-bold">{item.title}</span>
                      <span className="ml-1.5 rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] px-2 py-0.5 text-[9px] font-bold">
                        {item.type === "B2B" ? "Kain Sisa" : "Karya Rework"}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold tabular-nums">
                        {item.totalQty} terjual ({item.orderCount}x)
                      </p>
                      <p className="text-[10px] text-[var(--color-ink-muted)] tabular-nums">
                        {formatRupiah(item.totalRevenue)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Breakdown per Wilayah Pilot */}
          <section className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-2.5">
            <h3 className="font-display text-[15px] font-bold">
              Sebaran Wilayah Pilot
            </h3>
            <div className="divide-y divide-[var(--color-border)]">
              {kpis.cityBreakdown.map((row) => (
                <div
                  key={row.city}
                  className="py-2 flex items-center justify-between text-[12px]"
                >
                  <span className="font-bold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[var(--color-indigo)]" />
                    {row.city}
                  </span>
                  <span className="text-[var(--color-ink-muted)]">
                    {row.suppliers} Pemasok · {row.artisans} Pengrajin ·{" "}
                    <strong className="text-[var(--color-ink)]">
                      {row.listings}
                    </strong>{" "}
                    Listing
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Search Bar untuk Tab Verifikasi, Moderasi, Transaksi */}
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

      {/* TAB 1: VERIFIKASI PENGGUNA */}
      {tab === "verifikasi" && (
        <section className="space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { key: "ALL", label: "Semua" },
                { key: "UNVERIFIED", label: "Belum Verifikasi" },
                { key: "VERIFIED", label: "Terverifikasi ✓" },
                { key: "CONSUMER", label: "Konsumen" },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setVerifyFilter(f.key)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold border ${
                  verifyFilter === f.key
                    ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                    : "bg-white border-[var(--color-border)] text-[var(--color-ink-muted)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {visibleUsers.map((u) => (
              <div
                key={u.id}
                className="rounded-[16px] bg-white border border-[var(--color-border)] p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/profil/${u.id}`}
                        className="font-bold text-[14px] hover:underline truncate"
                      >
                        {u.name}
                      </Link>
                      {u.isVerified && (
                        <CheckCircle2 className="w-4 h-4 text-[var(--color-verified)] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--color-ink-muted)]">
                      {u.role} · {u.city}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {u.role !== "CONSUMER" && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => toggleVerify(u)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold transition disabled:opacity-50 ${
                          u.isVerified
                            ? "border border-[var(--color-border)] text-[var(--color-ink-muted)]"
                            : "bg-[var(--color-mint)] border border-[var(--color-ink)] text-[var(--color-ink)]"
                        }`}
                      >
                        {u.isVerified ? "Batalkan ✓" : "Verifikasi ✓"}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setDeleteUserTarget(u)}
                      className="rounded-full border border-[#EF4444]/40 text-[#991B1B] p-1.5 hover:bg-[#FEE2E2] transition disabled:opacity-50"
                      aria-label={`Hapus akun ${u.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {u.purchasedSummary && u.purchasedSummary.length > 0 && (
                  <p className="text-[11px] text-[var(--color-ink)] bg-[var(--badge-curated)]/70 rounded-[10px] px-2.5 py-1.5">
                    <strong>Pernah dibeli:</strong> {u.purchasedSummary.join(", ")}
                  </p>
                )}
                <div className="text-[11px] text-[var(--color-ink-muted)] bg-[var(--color-cream)] rounded-[10px] px-2.5 py-1.5 flex items-center justify-between gap-2">
                  <span className="truncate">{u.email}</span>
                  <span className="inline-flex items-center gap-1 font-semibold shrink-0">
                    <Phone className="w-3 h-3" />
                    {u.phone}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: MODERASI LISTING */}
      {tab === "moderasi" && (
        <section className="space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { key: "ALL", label: "Semua" },
                { key: "B2B", label: "Kain Sisa" },
                { key: "B2C", label: "Karya Rework" },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setListingFilter(f.key)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold border ${
                  listingFilter === f.key
                    ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                    : "bg-white border-[var(--color-border)] text-[var(--color-ink-muted)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {visibleListings.map((item) => {
              const detailHref =
                item.type === "B2B"
                  ? `/katalog/kain/${item.id}`
                  : `/katalog/rework/${item.id}`;
              return (
                <div
                  key={`${item.type}-${item.id}`}
                  className="rounded-[16px] bg-white border border-[var(--color-border)] p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold mb-1 ${
                          item.type === "B2B"
                            ? "bg-[var(--color-sage-soft)] text-[#065F46]"
                            : "bg-[var(--badge-artisan)] text-[var(--color-ink)]"
                        }`}
                      >
                        {item.type === "B2B" ? "Kain Sisa" : "Karya Rework"}
                      </span>
                      <h4 className="font-bold text-[13px]">{item.title}</h4>
                      <p className="text-[11px] text-[var(--color-ink-muted)]">
                        {item.ownerName} · {item.city}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        item.status === "ACTIVE"
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : "bg-[#FEE2E2] text-[#991B1B]"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-[var(--color-border)]">
                    <Link
                      href={detailHref}
                      className="text-[11px] font-bold text-[var(--color-indigo)] inline-flex items-center gap-1 hover:underline"
                    >
                      Tinjau <ExternalLink className="w-3 h-3" />
                    </Link>
                    <div className="flex items-center gap-1.5">
                      {item.status === "ACTIVE" ? (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => setRejectModalTarget(item)}
                          className="rounded-full border border-[#EF4444]/40 text-[#991B1B] px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1 disabled:opacity-50"
                        >
                          <XCircle className="w-3 h-3" />
                          Nonaktifkan
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => setListingStatus(item, "ACTIVE")}
                          className="rounded-full bg-[var(--color-indigo)] text-white px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Setujui
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: PANTAU TRANSAKSI & SENGKETA */}
      {tab === "transaksi" && (
        <section className="space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              "ALL",
              "PENDING",
              "PROCESSING",
              "SHIPPED",
              "COMPLETED",
              "CANCELLED",
            ].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setOrderStatusFilter(st)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold border ${
                  orderStatusFilter === st
                    ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                    : "bg-white border-[var(--color-border)] text-[var(--color-ink-muted)]"
                }`}
              >
                {st === "ALL" ? "Semua" : st}
              </button>
            ))}
          </div>

          {visibleOrders.length === 0 ? (
            <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-6 text-center text-[13px] text-[var(--color-ink-muted)]">
              Tidak ada transaksi yang cocok.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {visibleOrders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-[16px] bg-white border border-[var(--color-border)] p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-[var(--color-indigo)]">
                        {o.marketplaceType === "B2B"
                          ? "Kain Sisa"
                          : "Karya Rework"}
                      </span>
                      <p className="font-bold text-[13px]">{o.itemTitle}</p>
                      <p className="text-[11px] text-[var(--color-ink-muted)]">
                        Pembeli: {o.buyerName} → Penjual: {o.sellerName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[13px] tabular-nums">
                        {formatRupiah(o.total)}
                      </p>
                      <span className="text-[10px] font-bold uppercase text-[var(--color-ink-muted)]">
                        {o.status}
                      </span>
                    </div>
                  </div>
                  {(o.status === "PENDING" || o.status === "PROCESSING") && (
                    <div className="flex justify-end pt-1 border-t border-[var(--color-border)]">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => cancelDisputeOrder(o)}
                        className="rounded-full border border-[#EF4444]/40 text-[#991B1B] px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1 disabled:opacity-50"
                      >
                        <AlertTriangle className="w-3 h-3" />
                        Batalkan Sengketa
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Modal Konfirmasi Hapus Akun */}
      {deleteUserTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[400px] bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3 border-t sm:border border-[var(--color-ink)]/15">
            <h3 className="font-display text-[17px] font-bold">
              Hapus Akun Pengguna?
            </h3>
            <p className="text-[13px] text-[var(--color-ink-muted)]">
              Yakin ingin menghapus akun{" "}
              <strong className="text-[var(--color-ink)]">
                {deleteUserTarget.name}
              </strong>{" "}
              ({deleteUserTarget.role}) beserta seluruh listing dan riwayat pesanannya?
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteUserTarget(null)}
                className="flex-1 rounded-full border border-[var(--color-border)] bg-white py-2 text-[12px] font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleDeleteUser}
                className="flex-1 rounded-full bg-[#DC2626] text-white py-2 text-[12px] font-bold disabled:opacity-50"
              >
                {saving ? "Menghapus..." : "Ya, Hapus Akun"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Alasan Penonaktifan Listing */}
      {rejectModalTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3 border-t sm:border border-[var(--color-ink)]/15">
            <h3 className="font-display text-[17px] font-bold">
              Alasan Penonaktifan Listing
            </h3>
            <div className="space-y-2">
              {REJECT_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setRejectReason(reason)}
                  className={`w-full text-left rounded-[12px] px-3 py-2 text-[12px] font-semibold border ${
                    rejectReason === reason
                      ? "bg-[#FEE2E2] border-[#EF4444] text-[#991B1B]"
                      : "bg-white border-[var(--color-border)]"
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setRejectModalTarget(null)}
                className="flex-1 rounded-full border border-[var(--color-border)] bg-white py-2 text-[12px] font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  await setListingStatus(
                    rejectModalTarget,
                    "INACTIVE",
                    rejectReason
                  );
                  setRejectModalTarget(null);
                }}
                className="flex-1 rounded-full bg-[#DC2626] text-white py-2 text-[12px] font-bold disabled:opacity-50"
              >
                Nonaktifkan Listing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
