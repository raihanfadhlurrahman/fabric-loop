"use client";

import Link from "next/link";
import { CheckCircle2, Phone, Trash2 } from "lucide-react";
import type { AdminUserRow } from "@/types";

interface AdminVerificationTabProps {
  users: AdminUserRow[];
  filter: "ALL" | "UNVERIFIED" | "VERIFIED" | "CONSUMER";
  saving: boolean;
  onFilterChange: (next: "ALL" | "UNVERIFIED" | "VERIFIED" | "CONSUMER") => void;
  onToggleVerify: (user: AdminUserRow) => void;
  onRequestDelete: (user: AdminUserRow) => void;
}

export function AdminVerificationTab({
  users,
  filter,
  saving,
  onFilterChange,
  onToggleVerify,
  onRequestDelete,
}: AdminVerificationTabProps) {
  return (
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
        {users.map((u) => (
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
                    onClick={() => onToggleVerify(u)}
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
                  onClick={() => onRequestDelete(u)}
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
  );
}
