"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Minus,
  Package,
  Pencil,
  Plus,
  Scissors,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { ImageUploadField } from "@/components/ui/ImageUploadField";

export interface ArtisanReworkItem {
  id: string;
  title: string;
  category: string;
  styleBadge: string;
  materials: string;
  size: string;
  price: number;
  stock: number;
  ecoImpactKg: number;
  status: string;
  imageUrl: string;
}

export interface ArtisanOrderItem {
  id: string;
  itemTitle: string;
  buyerName: string;
  buyerCity: string;
  quantity: number;
  total: number;
  status: string;
  notes: string | null;
}

interface ArtisanDashboardClientProps {
  artisanId: string;
  artisanName: string;
  artisanCity: string;
  artisanBio: string;
  isVerified: boolean;
  initialReworks: ArtisanReworkItem[];
  initialOrders: ArtisanOrderItem[];
}

const CATEGORIES = ["Jaket", "Tas & Tote", "Aksesori", "Pakaian", "Patchwork"];
const STYLE_BADGES = ["Artisan", "Pilihan", "Playful", "Visual Badge"] as const;

const BADGE_BG: Record<string, string> = {
  Artisan: "bg-[var(--badge-artisan)]",
  Pilihan: "bg-[var(--badge-curated)]",
  Playful: "bg-[var(--badge-playful)]",
  "Visual Badge": "bg-[var(--badge-visual)]",
};

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-[#FEF08A] text-[#111827]",
  PROCESSING: "bg-[#E0E7FF] text-[#3730A3]",
  SHIPPED: "bg-[#D1FAE5] text-[#065F46]",
  COMPLETED: "bg-[#DCFCE7] text-[#166534]",
  CANCELLED: "bg-[#FEE2E2] text-[#991B1B]",
};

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

  useEffect(() => {
    setReworks(initialReworks);
  }, [initialReworks]);

  // Upload Form State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Jaket");
  const [styleBadge, setStyleBadge] = useState<string>("Artisan");
  const [materials, setMaterials] = useState("");
  const [size, setSize] = useState("All Size");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("3");
  const [ecoImpactKg, setEcoImpactKg] = useState("1.8");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // Edit & Delete Modals
  const [editTarget, setEditTarget] = useState<ArtisanReworkItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ArtisanReworkItem | null>(
    null
  );

  async function handleCreateRework(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/reworks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          styleBadge,
          materials,
          size,
          price,
          stock,
          ecoImpactKg,
          description,
          imageUrl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah karya.");

      setReworks((prev) => [data.rework, ...prev]);
      setTitle("");
      setMaterials("");
      setPrice("");
      setDescription("");
      setImageUrl("");
      setTab("karya");
      setNotice(`Karya "${data.rework.title}" berhasil disimpan ke etalase.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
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
      {/* Artisan Header Card */}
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

      {/* Pill Tabs */}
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

      {/* TAB 1: KARYA REWORK */}
      {tab === "karya" && (
        <section className="space-y-3">
          {reworks.length === 0 ? (
            <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-6 text-center space-y-2">
              <p className="font-bold text-[14px]">Belum ada karya rework</p>
              <button
                type="button"
                onClick={() => setTab("unggah")}
                className="rounded-full bg-[var(--color-terracotta)] px-4 py-1.5 text-[12px] font-bold"
              >
                Unggah Karya Pertama
              </button>
            </div>
          ) : (
            reworks.map((item) => (
              <div
                key={item.id}
                className="rounded-[16px] bg-white border border-[var(--color-border)] p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block rounded-full ${
                        BADGE_BG[item.styleBadge] ?? "bg-[var(--badge-artisan)]"
                      } px-2.5 py-0.5 text-[10px] font-bold mb-1`}
                    >
                      {item.styleBadge} · {item.category}
                    </span>
                    <h3 className="font-bold text-[14px]">{item.title}</h3>
                    <p className="text-[11px] text-[var(--color-ink-muted)]">
                      Bahan: {item.materials} · Ukuran {item.size}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      patchRework(item.id, {
                        status: item.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
                      })
                    }
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                      item.status === "ACTIVE"
                        ? "bg-[var(--color-sage-soft)] text-[#065F46]"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {item.status}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)] gap-2 flex-wrap">
                  <div>
                    <span className="font-bold text-[14px] tabular-nums">
                      {formatRupiah(item.price)}
                    </span>
                    <span className="ml-2 text-[11px] text-[var(--color-verified)] font-semibold">
                      Saves {item.ecoImpactKg}kg
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-full border border-[var(--color-border)] px-1.5 py-0.5 gap-2">
                      <button
                        type="button"
                        disabled={busy || item.stock <= 0}
                        onClick={() =>
                          patchRework(item.id, {
                            stock: Math.max(0, item.stock - 1),
                          })
                        }
                        className="p-0.5 hover:bg-black/5 rounded-full disabled:opacity-40"
                        aria-label="Kurangi stok"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[12px] font-bold tabular-nums min-w-[32px] text-center">
                        {item.stock} pcs
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          patchRework(item.id, { stock: item.stock + 1 })
                        }
                        className="p-0.5 hover:bg-black/5 rounded-full disabled:opacity-40"
                        aria-label="Tambah stok"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditTarget(item)}
                      className="rounded-full border border-[var(--color-border)] hover:border-[var(--color-indigo)] px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded-full border border-[#EF4444]/40 text-[#991B1B] px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB 2: UNGGAH PRODUK REWORK */}
      {tab === "unggah" && (
        <form
          onSubmit={handleCreateRework}
          className="rounded-[20px] bg-white border border-[var(--color-border)] p-4 space-y-3"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4.5 h-4.5 text-[var(--color-terracotta-hover)]" />
            <h3 className="font-display text-[16px] font-bold">
              Form Unggah Karya Rework
            </h3>
          </div>

          <div>
            <label className="block text-[12px] font-bold mb-1">
              Nama Produk Rework *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="cth: Reworked Patchwork Denim Jacket"
              className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[12px] font-bold mb-1">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-bold mb-1">
                Style Badge
              </label>
              <select
                value={styleBadge}
                onChange={(e) => setStyleBadge(e.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] bg-white"
              >
                {STYLE_BADGES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-bold mb-1">
              Bahan Baku Asal (Transparansi Upcycle) *
            </label>
            <input
              type="text"
              required
              value={materials}
              onChange={(e) => setMaterials(e.target.value)}
              placeholder="cth: Upcycled Export Denim & Katun Perca"
              className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[12px] font-bold mb-1">Ukuran</label>
              <input
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold mb-1">Stok *</label>
              <input
                type="number"
                required
                min={1}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold mb-1">
                Eco-Impact (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={ecoImpactKg}
                onChange={(e) => setEcoImpactKg(e.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-bold mb-1">
              Harga Jual (Rp) *
            </label>
            <input
              type="number"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="285000"
              className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
            />
          </div>

          <ImageUploadField
            label="Foto Karya Rework"
            value={imageUrl}
            onChange={setImageUrl}
          />

          <div>
            <label className="block text-[12px] font-bold mb-1">
              Deskripsi Karya
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritakan proses pengerjaan ulang dan keunikan produk..."
              className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white font-bold text-[14px] py-3 transition disabled:opacity-50"
          >
            {busy ? "Menyimpan..." : "Publikasikan Karya Rework"}
          </button>
        </form>
      )}

      {/* TAB 3: ORDER & BIO TOKO */}
      {tab === "pesanan" && (
        <div className="space-y-4">
          <section className="space-y-3">
            {orders.length === 0 ? (
              <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-6 text-center text-[13px] text-[var(--color-ink-muted)]">
                Belum ada pesanan karya rework yang masuk.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-[16px] bg-white border border-[var(--color-border)] p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[14px]">{order.itemTitle}</p>
                      <p className="text-[12px] text-[var(--color-ink-muted)]">
                        Pembeli: {order.buyerName} ({order.buyerCity}) ·{" "}
                        {order.quantity} pcs
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        STATUS_STYLE[order.status] ?? "bg-gray-100"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
                    <span className="font-bold text-[14px] tabular-nums">
                      {formatRupiah(order.total)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {order.status === "PENDING" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              updateOrderStatus(order.id, "CANCELLED")
                            }
                            className="rounded-full border border-[#EF4444]/40 text-[#991B1B] px-3 py-1 text-[11px] font-bold"
                          >
                            Tolak
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateOrderStatus(order.id, "PROCESSING")
                            }
                            className="rounded-full bg-[var(--color-indigo)] text-white px-3 py-1 text-[11px] font-bold"
                          >
                            Proses
                          </button>
                        </>
                      )}
                      {order.status === "PROCESSING" && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, "SHIPPED")}
                          className="rounded-full bg-[var(--color-mint)] border border-[var(--color-ink)] px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          Kirim
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </section>

          <form
            onSubmit={handleSaveBio}
            className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-2.5"
          >
            <h3 className="font-display text-[14px] font-bold">
              Edit Bio Studio Pengrajin
            </h3>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
            />
            <button
              type="submit"
              className="rounded-full bg-[var(--color-ink)] text-white px-4 py-1.5 text-[12px] font-bold"
            >
              Simpan Bio
            </button>
          </form>
        </div>
      )}

      {/* Modal Edit Karya */}
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-[440px] bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3 border-t sm:border border-[var(--color-ink)]/15"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[17px] font-bold">
                Edit Karya Rework
              </h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="p-1 rounded-full hover:bg-black/5"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold mb-1">
                Nama Karya
              </label>
              <input
                type="text"
                required
                value={editTarget.title}
                onChange={(e) =>
                  setEditTarget({ ...editTarget, title: e.target.value })
                }
                className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  Harga (Rp)
                </label>
                <input
                  type="number"
                  required
                  value={editTarget.price}
                  onChange={(e) =>
                    setEditTarget({
                      ...editTarget,
                      price: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Stok</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={editTarget.stock}
                  onChange={(e) =>
                    setEditTarget({
                      ...editTarget,
                      stock: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  Kategori
                </label>
                <select
                  value={editTarget.category}
                  onChange={(e) =>
                    setEditTarget({ ...editTarget, category: e.target.value })
                  }
                  className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  Ukuran
                </label>
                <input
                  type="text"
                  value={editTarget.size}
                  onChange={(e) =>
                    setEditTarget({ ...editTarget, size: e.target.value })
                  }
                  className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
                />
              </div>
            </div>

            <ImageUploadField
              label="Foto Karya Rework"
              value={editTarget.imageUrl}
              onChange={(url) =>
                setEditTarget({ ...editTarget, imageUrl: url })
              }
            />

            <div>
              <label className="block text-[11px] font-bold mb-1">
                Bahan Baku Asal
              </label>
              <input
                type="text"
                required
                value={editTarget.materials}
                onChange={(e) =>
                  setEditTarget({ ...editTarget, materials: e.target.value })
                }
                className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="flex-1 rounded-full border border-[var(--color-border)] bg-white py-2 text-[12px] font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busy}
                className="flex-1 rounded-full bg-[var(--color-indigo)] text-white py-2 text-[12px] font-bold disabled:opacity-50"
              >
                {busy ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[400px] bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3 border-t sm:border border-[var(--color-ink)]/15">
            <h3 className="font-display text-[17px] font-bold">
              Hapus Karya Rework?
            </h3>
            <p className="text-[13px] text-[var(--color-ink-muted)]">
              Yakin ingin menghapus{" "}
              <strong className="text-[var(--color-ink)]">
                {deleteTarget.title}
              </strong>{" "}
              secara permanen?
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-full border border-[var(--color-border)] bg-white py-2 text-[12px] font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirmDelete}
                className="flex-1 rounded-full bg-[#DC2626] text-white py-2 text-[12px] font-bold disabled:opacity-50"
              >
                {busy ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
