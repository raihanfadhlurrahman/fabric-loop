"use client";

import { CheckCircle2, Clock, LogOut, MapPin } from "lucide-react";
import { ROLE_META } from "@/constants/account";
import type { SessionUser } from "@/lib/session";

interface ProfileSummaryCardProps {
  user: SessionUser;
  loading: boolean;
  onLogout: () => void;
}

export function ProfileSummaryCard({
  user,
  loading,
  onLogout,
}: ProfileSummaryCardProps) {
  const meta = ROLE_META[user.role] ?? ROLE_META.CONSUMER;
  const RoleIcon = meta.icon;

  return (
    <section className="rounded-[20px] bg-white border border-[var(--color-border)] p-4 space-y-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`w-12 h-12 rounded-full ${meta.badgeBg} border-[1.5px] border-[var(--color-ink)] flex items-center justify-center shrink-0`}
          >
            <RoleIcon className="w-5 h-5 text-[var(--color-ink)]" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="font-display text-[18px] font-bold leading-tight">
                {user.name}
              </h2>
              {user.isVerified ? (
                <CheckCircle2
                  className="w-4.5 h-4.5 text-[var(--color-verified)]"
                  aria-label="Terverifikasi"
                />
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF08A] px-2 py-0.5 text-[10px] font-bold">
                  <Clock className="w-3 h-3" />
                  Menunggu Verifikasi
                </span>
              )}
            </div>
            <p className="text-[12px] text-[var(--color-ink-muted)] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {user.city} · {user.email}
            </p>
            <span
              className={`inline-block mt-1 rounded-full ${meta.badgeBg} px-2.5 py-0.5 text-[11px] font-bold`}
            >
              {meta.label}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          disabled={loading}
          className="rounded-full border border-[var(--color-border)] px-3 py-1.5 text-[12px] font-bold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:border-[var(--color-ink)] flex items-center gap-1 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar
        </button>
      </div>

      {user.bio && (
        <p className="text-[13px] text-[var(--color-ink-muted)] border-t border-[var(--color-border)] pt-2.5">
          {user.bio}
        </p>
      )}
    </section>
  );
}
