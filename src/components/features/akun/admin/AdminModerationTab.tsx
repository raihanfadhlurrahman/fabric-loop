"use client";

import Link from "next/link";
import { CheckCircle2, ExternalLink, XCircle } from "lucide-react";
import type { AdminListingRow } from "@/types";

interface AdminModerationTabProps {
  listings: AdminListingRow[];
  filter: "ALL" | "B2B" | "B2C";
  saving: boolean;
  onFilterChange: (next: "ALL" | "B2B" | "B2C") => void;
  onApprove: (item: AdminListingRow) => void;
  onRequestReject: (item: AdminListingRow) => void;
}

export function AdminModerationTab({
  listings,
  filter,
  saving,
  onFilterChange,
  onApprove,
  onRequestReject,
}: AdminModerationTabProps) {
  return (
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
            onClick={() => onFilterChange(f.key)}
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold border ${
              filter === f.key
                ? "bg-[var(--color-ink)] text-white border-[var(--color-ink)]"
                : "bg-white border-[var(--color-border)] text-[var(--color-ink-muted)]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {listings.map((item) => {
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
                      onClick={() => onRequestReject(item)}
                      className="rounded-full border border-[#EF4444]/40 text-[#991B1B] px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <XCircle className="w-3 h-3" />
                      Nonaktifkan
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => onApprove(item)}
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
  );
}
