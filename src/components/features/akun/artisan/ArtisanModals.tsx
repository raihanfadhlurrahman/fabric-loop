"use client";

import { X } from "lucide-react";
import { ImageUploadField } from "@/components/ui/ImageUploadField";
import { REWORK_FORM_CATEGORIES } from "@/constants/marketplace";
import type { ArtisanReworkItem } from "@/types";

interface ArtisanModalsProps {
  busy: boolean;
  editTarget: ArtisanReworkItem | null;
  deleteTarget: ArtisanReworkItem | null;
  onChangeEditTarget: (next: ArtisanReworkItem | null) => void;
  onSaveEdit: (e: React.FormEvent) => void;
  onCloseDelete: () => void;
  onConfirmDelete: () => void;
}

export function ArtisanModals({
  busy,
  editTarget,
  deleteTarget,
  onChangeEditTarget,
  onSaveEdit,
  onCloseDelete,
  onConfirmDelete,
}: ArtisanModalsProps) {
  return (
    <>
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={onSaveEdit}
            className="w-full max-w-[440px] bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3 border-t sm:border border-[var(--color-ink)]/15"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[17px] font-bold">
                Edit Karya Rework
              </h3>
              <button
                type="button"
                onClick={() => onChangeEditTarget(null)}
                className="p-1 rounded-full hover:bg-black/5"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold mb-1">
                Nama Karya
              </label>
              <input
                type="text"
                required
                value={editTarget.title}
                onChange={(e) =>
                  onChangeEditTarget({ ...editTarget, title: e.target.value })
                }
                className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  Harga (Rp)
                </label>
                <input
                  type="number"
                  required
                  value={editTarget.price}
                  onChange={(e) =>
                    onChangeEditTarget({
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
                    onChangeEditTarget({
                      ...editTarget,
                      stock: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  Kategori
                </label>
                <select
                  value={editTarget.category}
                  onChange={(e) =>
                    onChangeEditTarget({
                      ...editTarget,
                      category: e.target.value,
                    })
                  }
                  className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
                >
                  {REWORK_FORM_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  Ukuran
                </label>
                <input
                  type="text"
                  value={editTarget.size}
                  onChange={(e) =>
                    onChangeEditTarget({ ...editTarget, size: e.target.value })
                  }
                  className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
                />
              </div>
            </div>

            <ImageUploadField
              label="Foto Karya Rework"
              value={editTarget.imageUrl}
              onChange={(url) =>
                onChangeEditTarget({ ...editTarget, imageUrl: url })
              }
            />

            <div>
              <label className="block text-[11px] font-bold mb-1">
                Bahan Baku Asal
              </label>
              <input
                type="text"
                required
                value={editTarget.materials}
                onChange={(e) =>
                  onChangeEditTarget({
                    ...editTarget,
                    materials: e.target.value,
                  })
                }
                className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => onChangeEditTarget(null)}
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

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[400px] bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3 border-t sm:border border-[var(--color-ink)]/15">
            <h3 className="font-display text-[17px] font-bold">
              Hapus Karya Rework?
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
                onClick={onCloseDelete}
                className="flex-1 rounded-full border border-[var(--color-border)] bg-white py-2 text-[12px] font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onConfirmDelete}
                className="flex-1 rounded-full bg-[#DC2626] text-white py-2 text-[12px] font-bold disabled:opacity-50"
              >
                {busy ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
