"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, Package, Scissors } from "lucide-react";
import { ArtisanModals } from "@/components/features/akun/artisan/ArtisanModals";
import { ArtisanOrdersTab } from "@/components/features/akun/artisan/ArtisanOrdersTab";
import { ArtisanReworksTab } from "@/components/features/akun/artisan/ArtisanReworksTab";
import { ArtisanUploadForm } from "@/components/features/akun/artisan/ArtisanUploadForm";
import type { ArtisanOrderItem, ArtisanReworkItem } from "@/types";

export type { ArtisanOrderItem, ArtisanReworkItem };

interface ArtisanDashboardClientProps {
  artisanId: string;
  artisanName: string;
  artisanCity: string;
  artisanBio: string;
  isVerified: boolean;
  initialReworks: ArtisanReworkItem[];
  initialOrders: ArtisanOrderItem[];
}

export function ArtisanDashboardClient({
  artisanId,
  artisanName,
  artisanCity,
  artisanBio,
  isVerified,
  initialReworks,
  initialOrders,
}: ArtisanDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"karya" | "unggah" | "pesanan">("karya");
  const [reworks, setReworks] = useState<ArtisanReworkItem[]>(initialReworks);
  const [orders, setOrders] = useState<ArtisanOrderItem[]>(initialOrders);
  const [bio, setBio] = useState(artisanBio);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [editTarget, setEditTarget] = useState<ArtisanReworkItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ArtisanReworkItem | null>(
    null
  );

  useEffect(() => {
    setReworks(initialReworks);
  }, [initialReworks]);

  async function handleCreateRework(payload: {
    title: string;
    category: string;
    styleBadge: string;
    materials: string;
    size: string;
    price: string;
    stock: string;
    ecoImpactKg: string;
    description: string;
    imageUrl: string;
  }): Promise<boolean> {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/reworks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah karya.");

      setReworks((prev) => [data.rework, ...prev]);
      setTab("karya");
      setNotice(`Karya "${data.rework.title}" berhasil disimpan ke etalase.`);
      router.refresh();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function patchRework(
    id: string,
    payload: Partial<ArtisanReworkItem>,
    successMsg?: string
  ) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/reworks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui karya.");

      setReworks((prev) => prev.map((r) => (r.id === id ? data.rework : r)));
      if (successMsg) setNotice(successMsg);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    await patchRework(
      editTarget.id,
      {
        title: editTarget.title,
        category: editTarget.category,
        styleBadge: editTarget.styleBadge,
        materials: editTarget.materials,
        size: editTarget.size,
        price: editTarget.price,
        stock: editTarget.stock,
        imageUrl: editTarget.imageUrl,
      },
      `Perubahan pada "${editTarget.title}" berhasil disimpan.`
    );
    setEditTarget(null);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/reworks/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menghapus karya.");

      setReworks((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setNotice(`Karya "${deleteTarget.title}" telah dihapus.`);
      setDeleteTarget(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  async function updateOrderStatus(id: string, nextStatus: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui pesanan.");

      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: nextStatus } : o))
      );
      setNotice(`Status pesanan diperbarui menjadi ${nextStatus} dan tersimpan.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  function handleSaveBio(e: React.FormEvent) {
    e.preventDefault();
    setNotice("Bio studio pengrajin berhasil diperbarui di tampilan.");
  }

  return (
    <div className="space-y-4">
      <section className="rounded-[20px] bg-[var(--color-sunflower)]/50 border-[1.5px] border-[var(--color-ink)] p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-full bg-[var(--badge-artisan)] border-[1.5px] border-[var(--color-ink)] flex items-center justify-center shrink-0">
              <Scissors className="w-5 h-5 text-[var(--color-ink)]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-display text-[17px] font-bold">
                  {artisanName}
                </h2>
                {isVerified && (
                  <CheckCircle2 className="w-4 h-4 text-[var(--color-verified)]" />
                )}
              </div>
              <p className="text-[12px] text-[var(--color-ink)]/80">
                {artisanCity} · Pengrajin Rework
              </p>
            </div>
          </div>
          <Link
            href={`/profil/${artisanId}`}
            className="rounded-full bg-white border border-[var(--color-ink)]/25 px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
          >
            Etalase
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        <Link
          href="/katalog/kain"
          className="w-full rounded-full bg-[var(--color-indigo)] text-white px-4 py-2 text-[12px] font-bold flex items-center justify-center gap-1.5 hover:opacity-95 transition"
        >
          <Package className="w-3.5 h-3.5" />
          Cari Bahan Baku Kain Sisa
        </Link>
      </section>

      {notice && (
        <div className="rounded-[14px] bg-[var(--color-sage-soft)] border border-[var(--color-ink)] px-3.5 py-2.5 text-[12px] font-semibold flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[11px] font-bold underline"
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

      <div className="grid grid-cols-3 rounded-full bg-white p-1 border border-[var(--color-border)]">
        <button
          type="button"
          onClick={() => setTab("karya")}
          className={`rounded-full py-2 text-[12px] font-bold transition ${
            tab === "karya"
              ? "bg-[var(--color-ink)] text-white"
              : "text-[var(--color-ink-muted)]"
          }`}
        >
          Karya ({reworks.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("unggah")}
          className={`rounded-full py-2 text-[12px] font-bold transition ${
            tab === "unggah"
              ? "bg-[var(--color-terracotta)] text-[var(--color-ink)]"
              : "text-[var(--color-ink-muted)]"
          }`}
        >
          + Unggah Karya
        </button>
        <button
          type="button"
          onClick={() => setTab("pesanan")}
          className={`rounded-full py-2 text-[12px] font-bold transition ${
            tab === "pesanan"
              ? "bg-[var(--color-ink)] text-white"
              : "text-[var(--color-ink-muted)]"
          }`}
        >
          Order ({orders.length})
        </button>
      </div>

      {tab === "karya" && (
        <ArtisanReworksTab
          reworks={reworks}
          busy={busy}
          onGoUpload={() => setTab("unggah")}
          onPatchRework={patchRework}
          onSelectEdit={setEditTarget}
          onSelectDelete={setDeleteTarget}
        />
      )}

      {tab === "unggah" && (
        <ArtisanUploadForm busy={busy} onCreate={handleCreateRework} />
      )}

      {tab === "pesanan" && (
        <ArtisanOrdersTab
          orders={orders}
          bio={bio}
          onBioChange={setBio}
          onSaveBio={handleSaveBio}
          onUpdateOrderStatus={updateOrderStatus}
        />
      )}

      <ArtisanModals
        busy={busy}
        editTarget={editTarget}
        deleteTarget={deleteTarget}
        onChangeEditTarget={setEditTarget}
        onSaveEdit={handleSaveEdit}
        onCloseDelete={() => setDeleteTarget(null)}
        onConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}
