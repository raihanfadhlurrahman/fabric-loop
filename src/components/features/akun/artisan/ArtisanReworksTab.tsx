"use client";

import { Minus, Pencil, Plus, Trash2 } from "lucide-react";
import { BADGE_BG } from "@/constants/marketplace";
import { formatRupiah } from "@/lib/format";
import type { ArtisanReworkItem } from "@/types";

interface ArtisanReworksTabProps {
  reworks: ArtisanReworkItem[];
  busy: boolean;
  onGoUpload: () => void;
  onPatchRework: (
    id: string,
    payload: Partial<ArtisanReworkItem>,
    successMsg?: string
  ) => void;
  onSelectEdit: (item: ArtisanReworkItem) => void;
  onSelectDelete: (item: ArtisanReworkItem) => void;
}

export function ArtisanReworksTab({
  reworks,
  busy,
  onGoUpload,
  onPatchRework,
  onSelectEdit,
  onSelectDelete,
}: ArtisanReworksTabProps) {
  if (reworks.length === 0) {
    return (
      <section className="space-y-3">
        <div className="rounded-[16px] bg-white border border-[var(--color-border)] p-6 text-center space-y-2">
          <p className="font-bold text-[14px]">Belum ada karya rework</p>
          <button
            type="button"
            onClick={onGoUpload}
            className="rounded-full bg-[var(--color-terracotta)] px-4 py-1.5 text-[12px] font-bold"
          >
            Unggah Karya Pertama
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      {reworks.map((item) => (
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
                onPatchRework(item.id, {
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
                    onPatchRework(item.id, {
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
                    onPatchRework(item.id, { stock: item.stock + 1 })
                  }
                  className="p-0.5 hover:bg-black/5 rounded-full disabled:opacity-40"
                  aria-label="Tambah stok"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onSelectEdit(item)}
                className="rounded-full border border-[var(--color-border)] hover:border-[var(--color-indigo)] px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1"
              >
                <Pencil className="w-3 h-3" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onSelectDelete(item)}
                className="rounded-full border border-[#EF4444]/40 text-[#991B1B] px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                Hapus
              </button>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
