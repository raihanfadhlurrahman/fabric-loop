"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Factory,
  MapPin,
  Scissors,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";

export interface DirectoryUserItem {
  id: string;
  name: string;
  role: string;
  city: string;
  bio: string | null;
  isVerified: boolean;
  fabricCount: number;
  reworkCount: number;
  orderCount: number;
  reviewCount: number;
}

interface SearchDirectoryClientProps {
  users: DirectoryUserItem[];
}

const ROLE_TABS = [
  { key: "ALL", label: "Semua" },
  { key: "SUPPLIER", label: "Pemasok" },
  { key: "ARTISAN", label: "Pengrajin" },
  { key: "CONSUMER", label: "Konsumen" },
] as const;

const ROLE_BADGE: Record<
  string,
  { label: string; bg: string; icon: typeof Factory }
> = {
  SUPPLIER: {
    label: "Pemasok Kain",
    bg: "bg-[var(--color-sage-soft)]",
    icon: Factory,
  },
  ARTISAN: {
    label: "Pengrajin Rework",
    bg: "bg-[var(--badge-artisan)]",
    icon: Scissors,
  },
  CONSUMER: {
    label: "Konsumen",
    bg: "bg-[var(--badge-curated)]",
    icon: ShoppingBag,
  },
};

export function SearchDirectoryClient({ users }: SearchDirectoryClientProps) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<
    "ALL" | "SUPPLIER" | "ARTISAN" | "CONSUMER"
  >("ALL");

  const q = query.trim().toLowerCase();
  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    const matchesQuery =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.city.toLowerCase().includes(q) ||
      (u.bio ?? "").toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center bg-white rounded-full pl-4 pr-2 py-2 border border-[var(--color-border)] focus-within:border-[var(--color-indigo)] transition">
        <Search className="w-4 h-4 text-[var(--color-ink-muted)] mr-2 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama pemasok, pengrajin, konsumen, atau kota..."
          className="flex-1 bg-transparent text-[13px] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Hapus pencarian"
            className="p-1 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Role Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {ROLE_TABS.map((tab) => {
          const isActive = roleFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRoleFilter(tab.key)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-bold border transition ${
                isActive
                  ? "bg-[var(--color-indigo)] text-white border-[var(--color-indigo)]"
                  : "bg-white text-[var(--color-ink)] border-[var(--color-border)] hover:border-[var(--color-ink)]/40"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-[18px] bg-white border border-[var(--color-border)] p-8 text-center space-y-2">
          <p className="font-display font-bold text-[16px]">
            Pengguna tidak ditemukan
          </p>
          <p className="text-[12px] text-[var(--color-ink-muted)]">
            Coba kata kunci lain atau pilih tab peran Semua.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((user) => {
            const meta = ROLE_BADGE[user.role] ?? ROLE_BADGE.CONSUMER;
            const Icon = meta.icon;
            const statText =
              user.role === "SUPPLIER"
                ? `${user.fabricCount} lot kain aktif`
                : user.role === "ARTISAN"
                ? `${user.reworkCount} karya rework`
                : `${user.orderCount} pesanan · ${user.reviewCount} ulasan`;

            return (
              <Link
                key={user.id}
                href={`/profil/${user.id}`}
                className="group rounded-[18px] bg-white border border-[var(--color-border)] hover:border-[var(--color-ink)] p-4 flex flex-col justify-between gap-3 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-full ${meta.bg} border border-[var(--color-ink)]/20 flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-4.5 h-4.5 text-[var(--color-ink)]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h2 className="font-bold text-[14px] truncate">
                          {user.name}
                        </h2>
                        {user.isVerified && (
                          <CheckCircle2 className="w-4 h-4 text-[var(--color-verified)] shrink-0" />
                        )}
                      </div>
                      <p className="text-[12px] text-[var(--color-ink-muted)] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {user.city}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full ${meta.bg} px-2.5 py-0.5 text-[10px] font-bold`}
                  >
                    {meta.label}
                  </span>
                </div>

                {user.bio && (
                  <p className="text-[12px] text-[var(--color-ink-muted)] line-clamp-2">
                    {user.bio}
                  </p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)] text-[12px]">
                  <span className="font-semibold text-[var(--color-ink-muted)]">
                    {statText}
                  </span>
                  <span className="font-bold text-[var(--color-indigo)] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition">
                    Lihat Profil
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
