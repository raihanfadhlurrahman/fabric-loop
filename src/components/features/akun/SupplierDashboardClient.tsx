"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Factory,
  Minus,
  Pencil,
  Plus,
  Trash2,
  Truck,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { ORDER_STATUS_STYLE } from "@/constants/marketplace";
import { SupplierUploadForm } from "./supplier/SupplierUploadForm";
import { SupplierModals } from "./supplier/SupplierModals";
import type { SupplierFabricItem, SupplierOrderItem } from "@/types";

interface SupplierDashboardClientProps {
  supplierName: string;
  supplierCity: string;
  isVerified: boolean;
  initialFabrics: SupplierFabricItem[];
  initialOrders: SupplierOrderItem[];
}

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
  const [editTarget, setEditTarget] = useState<SupplierFabricItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SupplierFabricItem | null>(
    null
  );

  useEffect(() => setFabrics(initialFabrics), [initialFabrics]);
  useEffect(() => setOrders(initialOrders), [initialOrders]);

  async function handleCreateFabric(payload: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/fabrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah kain.");

      setFabrics((prev) => [data.fabric, ...prev]);
      setTab("stok");
      setNotice(`Listing "${data.fabric.title}" berhasil disimpan ke katalog.`);
      router.refresh();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      return false;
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
      <section className="rounded-[20px] bg-[var(--color-mint)] border-[1.5px] border-[var(--color-ink)] p-4 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-full bg-white border-[1.5px] border-[var(--color-ink)] flex items-center justify-center shrink-0">
            <Factory className="w-5 h-5 text-[var(--color-ink)]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-display text-[17px] font-bold">{supplierName}</h2>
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
          <button type="button" onClick={() => setNotice(null)} className="text-[11px] font-bold underline">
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
        {(
          [
            { key: "stok", label: `Stok (${fabrics.length})`, activeCls: "bg-[var(--color-indigo)] text-white" },
            { key: "unggah", label: "+ Unggah Kain", activeCls: "bg-[var(--color-terracotta)] text-[var(--color-ink)]" },
            { key: "pesanan", label: `Order (${orders.length})`, activeCls: "bg-[var(--color-indigo)] text-white" },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full py-2 text-[12px] font-bold transition ${
              tab === t.key ? t.activeCls : "text-[var(--color-ink-muted)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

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
                    <h3 className="font-bold text-[14px] leading-snug">{item.title}</h3>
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
                        onClick={() => patchFabric(item.id, { stock: Math.max(0, item.stock - 1) })}
                        className="p-0.5 hover:bg-black/5 rounded-full disabled:opacity-40"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[12px] font-bold tabular-nums min-w-[28px] text-center">
                        {item.stock} {item.unit}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => patchFabric(item.id, { stock: item.stock + 1 })}
                        className="p-0.5 hover:bg-black/5 rounded-full disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditTarget(item)}
                      className="rounded-full border border-[var(--color-border)] px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded-full border border-[#EF4444]/40 text-[#991B1B] px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {tab === "unggah" && (
        <SupplierUploadForm
          defaultCity={supplierCity}
          busy={busy}
          onSubmit={handleCreateFabric}
        />
      )}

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
                      Pembeli: {order.buyerName} ({order.buyerCity}) · {order.quantity} {order.unit}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${ORDER_STATUS_STYLE[order.status] ?? "bg-gray-100"}`}>
                      {order.status}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${order.paymentStatus === "PAID" ? "bg-[var(--color-sage-soft)] text-[#065F46]" : "bg-[#FEE2E2] text-[#991B1B]"}`}>
                      {order.paymentStatus === "PAID" ? "Lunas ✓" : "Belum Bayar"}
                    </span>
                  </div>
                </div>
                {order.notes && (
                  <p className="text-[11px] bg-[var(--color-cream)] rounded-[10px] px-2.5 py-1.5 text-[var(--color-ink-muted)]">
                    Catatan pembeli: {order.notes}
                  </p>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
                  <span className="font-bold text-[14px] tabular-nums">{formatRupiah(order.total)}</span>
                  <div className="flex items-center gap-1.5">
                    {order.status === "PENDING" && (
                      <>
                        <button type="button" onClick={() => updateOrderStatus(order.id, "CANCELLED")} className="rounded-full border border-[#EF4444]/40 text-[#991B1B] px-3 py-1 text-[11px] font-bold">
                          Tolak
                        </button>
                        <button type="button" onClick={() => updateOrderStatus(order.id, "PROCESSING")} className="rounded-full bg-[var(--color-indigo)] text-white px-3 py-1 text-[11px] font-bold">
                          Terima &amp; Proses
                        </button>
                      </>
                    )}
                    {order.status === "PROCESSING" && (
                      <button type="button" onClick={() => updateOrderStatus(order.id, "SHIPPED")} className="rounded-full bg-[var(--color-mint)] border border-[var(--color-ink)] px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5" /> Kirim Barang
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      <SupplierModals
        editTarget={editTarget}
        deleteTarget={deleteTarget}
        busy={busy}
        onChangeEdit={setEditTarget}
        onCloseEdit={() => setEditTarget(null)}
        onSaveEdit={handleSaveEdit}
        onCloseDelete={() => setDeleteTarget(null)}
        onConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}
