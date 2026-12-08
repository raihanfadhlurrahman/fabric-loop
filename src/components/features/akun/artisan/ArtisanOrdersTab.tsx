"use client";

import { Truck } from "lucide-react";
import { ORDER_STATUS_STYLE } from "@/constants/marketplace";
import { formatRupiah } from "@/lib/format";
import type { ArtisanOrderItem } from "@/types";

interface ArtisanOrdersTabProps {
  orders: ArtisanOrderItem[];
  bio: string;
  onBioChange: (value: string) => void;
  onSaveBio: (e: React.FormEvent) => void;
  onUpdateOrderStatus: (id: string, nextStatus: string) => void;
}

export function ArtisanOrdersTab({
  orders,
  bio,
  onBioChange,
  onSaveBio,
  onUpdateOrderStatus,
}: ArtisanOrdersTabProps) {
  return (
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
                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      ORDER_STATUS_STYLE[order.status] ?? "bg-gray-100"
                    }`}
                  >
                    {order.status}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                      order.paymentStatus === "PAID"
                        ? "bg-[var(--color-sage-soft)] text-[#065F46]"
                        : "bg-[#FEE2E2] text-[#991B1B]"
                    }`}
                  >
                    {order.paymentStatus === "PAID"
                      ? "Lunas ✓"
                      : "Belum Bayar"}
                  </span>
                </div>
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
                          onUpdateOrderStatus(order.id, "CANCELLED")
                        }
                        className="rounded-full border border-[#EF4444]/40 text-[#991B1B] px-3 py-1 text-[11px] font-bold"
                      >
                        Tolak
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateOrderStatus(order.id, "PROCESSING")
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
                      onClick={() => onUpdateOrderStatus(order.id, "SHIPPED")}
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
        onSubmit={onSaveBio}
        className="rounded-[18px] bg-white border border-[var(--color-border)] p-4 space-y-2.5"
      >
        <h3 className="font-display text-[14px] font-bold">
          Edit Bio Studio Pengrajin
        </h3>
        <textarea
          rows={2}
          value={bio}
          onChange={(e) => onBioChange(e.target.value)}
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
  );
}
