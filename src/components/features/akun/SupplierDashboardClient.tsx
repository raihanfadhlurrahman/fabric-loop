"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Factory,
  Minus,
  PackagePlus,
  Pencil,
  Plus,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

export interface SupplierFabricItem {
  id: string;
  title: string;
  fabricType: string;
  composition: string;
  color: string;
  grade: string;
  defectNote: string | null;
  price: number;
  unit: string;
  stock: number;
  city: string;
  status: string;
  imageUrl: string;
}

export interface SupplierOrderItem {
  id: string;
  itemTitle: string;
  buyerName: string;
  buyerCity: string;
  quantity: number;
  unit: string;
  total: number;
  status: string;
  notes: string | null;
}

interface SupplierDashboardClientProps {
  supplierName: string;
  supplierCity: string;
  isVerified: boolean;
  initialFabrics: SupplierFabricItem[];
  initialOrders: SupplierOrderItem[];
}

const FABRIC_TYPES = [
  "Denim",
  "Katun",
  "Linen",
  "Polyester",
  "Rayon",
  "Rajut",
  "Tenun",
  "Campuran",
];

const GRADES = ["Grade A - Export", "Natural Dye", "Grade B", "Grade C"];

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-[#FEF08A] text-[#111827]",
  PROCESSING: "bg-[#E0E7FF] text-[#3730A3]",
  SHIPPED: "bg-[#D1FAE5] text-[#065F46]",
  COMPLETED: "bg-[#DCFCE7] text-[#166534]",
  CANCELLED: "bg-[#FEE2E2] text-[#991B1B]",
};

export function SupplierDashboardClient({
  supplierName,
  supplierCity,
  isVerified,
  initialFabrics,
  initialOrders,
}: SupplierDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"stok" | "unggah" | "pesanan">("stok");
  const [fabrics, setFabrics] = useState<SupplierFabricItem[]>(initialFabrics);
  const [orders, setOrders] = useState<SupplierOrderItem[]>(initialOrders);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFabrics(initialFabrics);
  }, [initialFabrics]);

  // Upload Form State
  const [title, setTitle] = useState("");
  const [fabricType, setFabricType] = useState("Katun");
  const [composition, setComposition] = useState("");
  const [color, setColor] = useState("");
  const [widthCm, setWidthCm] = useState("150");
  const [weightOrLength, setWeightOrLength] = useState("");
  const [unit, setUnit] = useState<"kg" | "m">("kg");
  const [grade, setGrade] = useState("Grade A - Export");
  const [defectNote, setDefectNote] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [city, setCity] = useState(supplierCity);
  const [imageUrl, setImageUrl] = useState("");

  // Edit & Delete Modals
  const [editTarget, setEditTarget] = useState<SupplierFabricItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SupplierFabricItem | null>(
    null
  );

  async function handleCreateFabric(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/fabrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          fabricType,
          composition: composition || `100% ${fabricType}`,
          color: color || "Natural",
          widthCm,
          weightOrLength,
          unit,
          grade,
          defectNote,
          price,
          stock,
          city,
          imageUrl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah kain.");

      setFabrics((prev) => [data.fabric, ...prev]);
      setTitle("");
      setComposition("");
      setColor("");
      setWeightOrLength("");
      setDefectNote("");
      setPrice("");
      setStock("10");
      setImageUrl("");
      setTab("stok");
      setNotice(`Listing "${data.fabric.title}" berhasil disimpan ke katalog.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  async function patchFabric(
    id: string,
    payload: Partial<SupplierFabricItem>,
    successMsg?: string
  ) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/fabrics/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui kain.");

      setFabrics((prev) => prev.map((f) => (f.id === id ? data.fabric : f)));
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
    await patchFabric(
      editTarget.id,
      {
        title: editTarget.title,
        fabricType: editTarget.fabricType,
        grade: editTarget.grade,
        price: editTarget.price,
        stock: editTarget.stock,
        defectNote: editTarget.defectNote,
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
      const res = await fetch(`/api/fabrics/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menghapus listing.");

      setFabrics((prev) => prev.filter((f) => f.id !== deleteTarget.id));
      setNotice(`Listing "${deleteTarget.title}" telah dihapus.`);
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

  return (
    <div className="space-y-4">
      {/* Supplier Header Card */}
      <section className="rounded-[20px] bg-[var(--color-mint)] border-[1.5px] border-[var(--color-ink)] p-4 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-full bg-white border-[1.5px] border-[var(--color-ink)] flex items-center justify-center shrink-0">
            <Factory className="w-5 h-5 text-[var(--color-ink)]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-display text-[17px] font-bold">
                {supplierName}
              </h2>
              {isVerified && (
                <CheckCircle2 className="w-4 h-4 text-[var(--color-verified)]" />
              )}
            </div>
            <p className="text-[12px] text-[var(--color-ink)]/80">
              {supplierCity} · Pemasok Kain Sisa
            </p>
          </div>
        </div>
        {!isVerified && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF08A] px-2.5 py-1 text-[10px] font-bold">
            <Clock className="w-3 h-3" />
            Belum Verifikasi
          </span>
        )}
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
          onClick={() => setTab("stok")}
          className={`rounded-full py-2 text-[12px] font-bold transition ${
            tab === "stok"
              ? "bg-[var(--color-indigo)] text-white"
              : "text-[var(--color-ink-muted)]"
          }`}
        >
          Stok ({fabrics.length})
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
          + Unggah Kain
        </button>
        <button
          type="button"
          onClick={() => setTab("pesanan")}
          className={`rounded-full py-2 text-[12px] font-bold transition ${
            tab === "pesanan"
              ? "bg-[var(--color-indigo)] text-white"
              : "text-[var(--color-ink-muted)]"
          }`}
        >
          Order ({orders.length})
        </button>
      </div>

      {/* TAB 1: STOK KAIN */}
      {tab === "stok" && (
        <section className="space-y-3">
          {fabrics.length === 0 ? (
            <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-6 text-center space-y-2">
              <p className="font-bold text-[14px]">Belum ada lot kain sisa</p>
              <button
                type="button"
                onClick={() => setTab("unggah")}
                className="rounded-full bg-[var(--color-terracotta)] px-4 py-1.5 text-[12px] font-bold"
              >
                Unggah Kain Pertama
              </button>
            </div>
          ) : (
            fabrics.map((item) => (
              <div
                key={item.id}
                className="rounded-[16px] bg-white border border-[var(--color-border)] p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-[#FEF3C7] border border-[var(--color-ink)]/20 px-2 py-0.5 text-[10px] font-semibold mb-1">
                      {item.grade}
                    </span>
                    <h3 className="font-bold text-[14px] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[12px] text-[var(--color-ink-muted)]">
                      {item.fabricType} · {item.color} · {item.city}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      patchFabric(item.id, {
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

                {item.defectNote && (
                  <p className="text-[11px] bg-[var(--color-cream)] rounded-[10px] px-2.5 py-1.5 text-[var(--color-ink-muted)]">
                    Catatan: {item.defectNote}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1.5 border-t border-[var(--color-border)] gap-2 flex-wrap">
                  <span className="font-bold text-[14px] tabular-nums">
                    {formatRupiah(item.price)}/{item.unit}
                  </span>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-full border border-[var(--color-border)] px-1.5 py-0.5 gap-2">
                      <button
                        type="button"
                        disabled={busy || item.stock <= 0}
                        onClick={() =>
                          patchFabric(item.id, {
                            stock: Math.max(0, item.stock - 1),
                          })
                        }
                        className="p-0.5 hover:bg-black/5 rounded-full disabled:opacity-40"
                        aria-label="Kurangi stok"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[12px] font-bold tabular-nums min-w-[28px] text-center">
                        {item.stock} {item.unit}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          patchFabric(item.id, { stock: item.stock + 1 })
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

      {/* TAB 2: UNGGAH KAIN SISA */}
      {tab === "unggah" && (
        <form
          onSubmit={handleCreateFabric}
          className="rounded-[20px] bg-white border border-[var(--color-border)] p-4 space-y-3"
        >
          <div className="flex items-center gap-2">
            <PackagePlus className="w-4.5 h-4.5 text-[var(--color-indigo)]" />
            <h3 className="font-display text-[16px] font-bold">
              Form Unggah Kain Sisa
            </h3>
          </div>

          <div>
            <label className="block text-[12px] font-bold mb-1">
              Nama Lot Kain *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="cth: Export Denim Scraps Indigo 12oz"
              className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[12px] font-bold mb-1">
                Jenis Kain
              </label>
              <select
                value={fabricType}
                onChange={(e) => setFabricType(e.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] bg-white focus:outline-none focus:border-[var(--color-indigo)]"
              >
                {FABRIC_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-bold mb-1">
                Kondisi / Grade
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] bg-white focus:outline-none focus:border-[var(--color-indigo)]"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[12px] font-bold mb-1">
                Komposisi Serat *
              </label>
              <input
                type="text"
                required
                value={composition}
                onChange={(e) => setComposition(e.target.value)}
                placeholder="cth: 80% Cotton, 20% Linen"
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold mb-1">Warna *</label>
              <input
                type="text"
                required
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="cth: Indigo Denim"
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[12px] font-bold mb-1">
                Lebar (cm)
              </label>
              <input
                type="number"
                value={widthCm}
                onChange={(e) => setWidthCm(e.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold mb-1">
                Ukuran/Berat
              </label>
              <input
                type="text"
                value={weightOrLength}
                onChange={(e) => setWeightOrLength(e.target.value)}
                placeholder="cth: 1.5kg"
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold mb-1">Satuan</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as "kg" | "m")}
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] bg-white"
              >
                <option value="kg">per kg</option>
                <option value="m">per meter</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-[12px] font-bold mb-1">
                Harga (Rp/{unit}) *
              </label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="45000"
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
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
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[12px] font-bold mb-1">
                Kota Asal *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold mb-1">
                URL Foto (Opsional)
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-bold mb-1">
              Catatan Kondisi / Cacat (Wajib Jujur)
            </label>
            <textarea
              rows={2}
              value={defectNote}
              onChange={(e) => setDefectNote(e.target.value)}
              placeholder="cth: Potongan sisa ujung gulungan 1-2m, bersih, bebas noda"
              className="w-full rounded-[12px] border border-[var(--color-border)] px-3 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white font-bold text-[14px] py-3 transition disabled:opacity-50"
          >
            {busy ? "Menyimpan..." : "Publikasikan Listing Kain"}
          </button>
        </form>
      )}

      {/* TAB 3: PESANAN KAIN MASUK */}
      {tab === "pesanan" && (
        <section className="space-y-3">
          {orders.length === 0 ? (
            <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-6 text-center text-[13px] text-[var(--color-ink-muted)]">
              Belum ada pesanan kain sisa yang masuk.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-[16px] bg-white border border-[var(--color-border)] p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[14px]">{order.itemTitle}</p>
                    <p className="text-[12px] text-[var(--color-ink-muted)]">
                      Pembeli: {order.buyerName} ({order.buyerCity}) ·{" "}
                      {order.quantity} {order.unit}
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

                {order.notes && (
                  <p className="text-[11px] bg-[var(--color-cream)] rounded-[10px] px-2.5 py-1.5 text-[var(--color-ink-muted)]">
                    Catatan pembeli: {order.notes}
                  </p>
                )}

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
                          Terima &amp; Proses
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
                        Kirim Barang
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Modal Edit Kain */}
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-[440px] bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3 border-t sm:border border-[var(--color-ink)]/15"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[17px] font-bold">
                Edit Lot Kain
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
              <label className="block text-[11px] font-bold mb-1">Nama Lot</label>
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
                  Harga (Rp/{editTarget.unit})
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

            <div>
              <label className="block text-[11px] font-bold mb-1">Grade</label>
              <select
                value={editTarget.grade}
                onChange={(e) =>
                  setEditTarget({ ...editTarget, grade: e.target.value })
                }
                className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold mb-1">
                Catatan Kondisi
              </label>
              <textarea
                rows={2}
                value={editTarget.defectNote ?? ""}
                onChange={(e) =>
                  setEditTarget({ ...editTarget, defectNote: e.target.value })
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
              Hapus Lot Kain?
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
