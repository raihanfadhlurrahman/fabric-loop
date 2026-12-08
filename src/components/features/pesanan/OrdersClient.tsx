"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Star, Truck } from "lucide-react";
import { ORDER_STATUS_BADGE } from "@/constants/marketplace";
import { formatRupiah } from "@/lib/format";
import type { OrderCardItem } from "@/types";

export type { OrderCardItem };

interface OrdersClientProps {
  initialOrders: OrderCardItem[];
  created: boolean;
  currentUserId: string;
}

export function OrdersClient({
  initialOrders,
  created,
  currentUserId,
}: OrdersClientProps) {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderCardItem[]>(initialOrders);
  const [filter, setFilter] = useState<"ALL" | "B2B" | "B2C">("ALL");
  const [reviewedIds, setReviewedIds] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const o of initialOrders) {
      if (o.existingRating) map[o.id] = o.existingRating;
    }
    return map;
  });
  const [reviewTarget, setReviewTarget] = useState<OrderCardItem | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  const visibleOrders = orders.filter(
    (o) => filter === "ALL" || o.marketplaceType === filter
  );

  async function updateStatus(id: string, nextStatus: string) {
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
      setNotice(
        `Status pesanan diubah menjadi ${
          ORDER_STATUS_BADGE[nextStatus]?.label ?? nextStatus
        } dan tersimpan.`
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewTarget) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: reviewTarget.id,
          rating,
          comment,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan ulasan.");

      setReviewedIds((prev) => ({ ...prev, [reviewTarget.id]: rating }));
      setNotice(
        `Terima kasih! Ulasan ${rating}★ untuk ${reviewTarget.title} tersimpan.`
      );
      setReviewTarget(null);
      setComment("");
      setRating(5);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3.5">
      {created && (
        <div className="rounded-[14px] bg-[var(--color-mint)] border border-[var(--color-ink)] px-3.5 py-2.5 flex items-center gap-2 text-[13px] font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Pesanan berhasil diajukan dan tercatat di Fabric Loop!</span>
        </div>
      )}

      {notice && (
        <div className="rounded-[14px] bg-[var(--color-sage-soft)] border border-[var(--color-ink)] px-3.5 py-2 text-[12px] font-semibold flex items-center justify-between gap-2">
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

      {/* Filter Pills */}
      <div className="grid grid-cols-3 rounded-full bg-white p-1 border border-[var(--color-border)]">
        {(
          [
            { key: "ALL", label: `Semua (${orders.length})` },
            { key: "B2B", label: "Kain Sisa" },
            { key: "B2C", label: "Karya Rework" },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`rounded-full py-1.5 text-[12px] font-bold transition ${
              filter === item.key
                ? "bg-[var(--color-indigo)] text-white"
                : "text-[var(--color-ink-muted)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {visibleOrders.length === 0 ? (
        <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-8 text-center space-y-3 mt-2">
          <p className="font-display font-bold text-[17px]">
            Belum ada pesanan tercatat
          </p>
          <p className="text-[13px] text-[var(--color-ink-muted)]">
            Jelajahi kain sisa atau karya rework lalu klik{" "}
            <span className="font-semibold">Pesan Sekarang</span> langsung di
            aplikasi.
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <Link
              href="/katalog/kain"
              className="rounded-full bg-[var(--color-indigo)] text-white px-4 py-1.5 text-[12px] font-bold"
            >
              Katalog Kain
            </Link>
            <Link
              href="/katalog/rework"
              className="rounded-full bg-[var(--color-terracotta)] text-[var(--color-ink)] px-4 py-1.5 text-[12px] font-bold"
            >
              Katalog Rework
            </Link>
          </div>
        </div>
      ) : (
        visibleOrders.map((order) => {
          const badge = ORDER_STATUS_BADGE[order.status] ?? {
            label: order.status,
            cls: "bg-gray-100 text-gray-800",
          };
          const givenRating = reviewedIds[order.id];
          const isSeller = currentUserId === order.sellerId;
          const isBuyer = currentUserId === order.buyerId;

          return (
            <div
              key={order.id}
              className="rounded-[16px] bg-white border border-[var(--color-border)] p-3.5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-indigo)]">
                      {order.marketplaceType === "B2B"
                        ? "Kain Sisa"
                        : "Karya Rework"}
                    </span>
                    <span className="rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] px-2 py-0.5 text-[9px] font-bold text-[var(--color-ink-muted)]">
                      {isSeller ? "Pesanan Masuk" : "Pembelian Saya"}
                    </span>
                  </div>
                  <h2 className="font-bold text-[14px] leading-snug">
                    {order.title}
                  </h2>
                  <p className="text-[12px] text-[var(--color-ink-muted)]">
                    {order.sellerName} · {order.sellerCity}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                      order.paymentStatus === "PAID"
                        ? "bg-[var(--color-sage-soft)] text-[#065F46]"
                        : "bg-[#FEE2E2] text-[#991B1B]"
                    }`}
                  >
                    {order.paymentStatus === "PAID" ? "Lunas ✓" : "Belum Dibayar"}
                  </span>
                </div>
              </div>

              {order.notes && (
                <p className="text-[11px] bg-[var(--color-cream)] rounded-[10px] px-2.5 py-1.5 text-[var(--color-ink-muted)]">
                  Catatan: {order.notes}
                </p>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)] text-[13px]">
                <span className="text-[var(--color-ink-muted)]">
                  {order.quantity} {order.unit}
                </span>
                <span className="font-bold tabular-nums">
                  {formatRupiah(order.total)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-1 flex-wrap">
                {isBuyer &&
                  order.paymentStatus !== "PAID" &&
                  order.status !== "CANCELLED" && (
                    <Link
                      href={`/pesanan/${order.id}/bayar`}
                      className="rounded-full bg-[var(--color-terracotta-hover)] text-white px-3 py-1 text-[11px] font-bold"
                    >
                      Bayar Sekarang →
                    </Link>
                  )}
                {order.status === "PENDING" && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateStatus(order.id, "CANCELLED")}
                      className="rounded-full border border-[#EF4444]/40 text-[#991B1B] px-3 py-1 text-[11px] font-bold"
                    >
                      Batalkan
                    </button>
                    {isSeller && (
                      <button
                        type="button"
                        onClick={() => updateStatus(order.id, "PROCESSING")}
                        className="rounded-full bg-[var(--color-indigo)] text-white px-3 py-1 text-[11px] font-bold"
                      >
                        Konfirmasi Penjual
                      </button>
                    )}
                  </>
                )}
                {order.status === "PROCESSING" && isSeller && (
                  <button
                    type="button"
                    onClick={() => updateStatus(order.id, "SHIPPED")}
                    className="rounded-full bg-[var(--color-mint)] border border-[var(--color-ink)] px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Tandai Dikirim
                  </button>
                )}
                {order.status === "SHIPPED" && isBuyer && (
                  <button
                    type="button"
                    onClick={() => updateStatus(order.id, "COMPLETED")}
                    className="rounded-full bg-[var(--color-terracotta)] text-[var(--color-ink)] px-3 py-1 text-[11px] font-bold"
                  >
                    Pesanan Diterima
                  </button>
                )}
                {order.status === "COMPLETED" && isBuyer && !givenRating && (
                  <button
                    type="button"
                    onClick={() => setReviewTarget(order)}
                    className="rounded-full border border-[var(--color-ink)] px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1"
                  >
                    <Star className="w-3.5 h-3.5" />
                    Beri Ulasan
                  </button>
                )}
                {givenRating && (
                  <span className="text-[11px] font-bold text-[var(--color-verified)] inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    Ulasan {givenRating}/5 terkirim
                  </span>
                )}
              </div>
            </div>
          );
        })
      )}

      {/* Modal Ulasan */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReview}
            className="w-full max-w-[440px] rounded-[22px] bg-[var(--color-cream)] border-[1.5px] border-[var(--color-ink)] p-4 space-y-3"
          >
            <h3 className="font-display text-[17px] font-bold">
              Ulasan untuk {reviewTarget.title}
            </h3>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`p-1.5 rounded-full border ${
                    star <= rating
                      ? "bg-[var(--color-sunflower)] border-[var(--color-ink)]"
                      : "bg-white border-[var(--color-border)]"
                  }`}
                >
                  <Star
                    className={`w-4 h-4 ${
                      star <= rating ? "fill-current" : ""
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Bagaimana kualitas kain/produk dan pengirimannya?"
              className="w-full rounded-[12px] border border-[var(--color-border)] bg-white px-3 py-2 text-[13px]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="flex-1 rounded-full border border-[var(--color-border)] bg-white py-2 text-[13px] font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex-1 rounded-full bg-[var(--color-terracotta-hover)] text-white py-2 text-[13px] font-bold"
              >
                Kirim Ulasan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
