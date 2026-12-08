"use client";

import { AlertTriangle } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { AdminOrderRow } from "@/types";

interface AdminTransactionsTabProps {
  orders: AdminOrderRow[];
  statusFilter: string;
  saving: boolean;
  onStatusFilterChange: (next: string) => void;
  onCancelDispute: (order: AdminOrderRow) => void;
}

const STATUS_FILTERS = [
  "ALL",
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
];

export function AdminTransactionsTab({
  orders,
  statusFilter,
  saving,
  onStatusFilterChange,
  onCancelDispute,
}: AdminTransactionsTabProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => onStatusFilterChange(st)}
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold border ${
              statusFilter === st
                ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                : "bg-white border-[var(--color-border)] text-[var(--color-ink-muted)]"
            }`}
          >
            {st === "ALL" ? "Semua" : st}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-6 text-center text-[13px] text-[var(--color-ink-muted)]">
          Tidak ada transaksi yang cocok.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {orders.map((o) => (
            <div
              key={o.id}
              className="rounded-[16px] bg-white border border-[var(--color-border)] p-3.5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[var(--color-indigo)]">
                    {o.marketplaceType === "B2B" ? "Kain Sisa" : "Karya Rework"}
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
                    onClick={() => onCancelDispute(o)}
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
  );
}
