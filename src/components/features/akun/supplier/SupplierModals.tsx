"use client";

import { X } from "lucide-react";
import { FABRIC_GRADES } from "@/constants/marketplace";
import { ImageUploadField } from "@/components/ui/ImageUploadField";
import type { SupplierFabricItem } from "@/types";

interface SupplierEditModalProps {
  editTarget: SupplierFabricItem | null;
  deleteTarget: SupplierFabricItem | null;
  busy: boolean;
  onChangeEdit: (next: SupplierFabricItem) => void;
  onCloseEdit: () => void;
  onSaveEdit: (e: React.FormEvent) => void;
  onCloseDelete: () => void;
  onConfirmDelete: () => void;
}

export function SupplierModals({
  editTarget,
  deleteTarget,
  busy,
  onChangeEdit,
  onCloseEdit,
  onSaveEdit,
  onCloseDelete,
  onConfirmDelete,
}: SupplierEditModalProps) {
  return (
    <>
      {editTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={onSaveEdit}
            className="w-full max-w-[440px] max-h-[90dvh] overflow-y-auto bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3 border-t sm:border border-[var(--color-ink)]/15"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[17px] font-bold">
                Edit Lot Kain
              </h3>
              <button
                type="button"
                onClick={onCloseEdit}
                className="p-1 rounded-full hover:bg-black/5"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold mb-1">
                Nama Lot
              </label>
              <input
                type="text"
                required
                value={editTarget.title}
                onChange={(e) =>
                  onChangeEdit({ ...editTarget, title: e.target.value })
                }
                className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  Harga (Rp/{editTarget.unit})
                </label>
                <input
                  type="number"
                  required
                  value={editTarget.price}
                  onChange={(e) =>
                    onChangeEdit({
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
                    onChangeEdit({
                      ...editTarget,
                      stock: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold mb-1">Grade</label>
              <select
                value={editTarget.grade}
                onChange={(e) =>
                  onChangeEdit({ ...editTarget, grade: e.target.value })
                }
                className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
              >
                {FABRIC_GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <ImageUploadField
              label="Foto Kain Sisa"
              value={editTarget.imageUrl}
              onChange={(url) => onChangeEdit({ ...editTarget, imageUrl: url })}
            />

            <div>
              <label className="block text-[11px] font-bold mb-1">
                Catatan Kondisi
              </label>
              <textarea
                rows={2}
                value={editTarget.defectNote ?? ""}
                onChange={(e) =>
                  onChangeEdit({ ...editTarget, defectNote: e.target.value })
                }
                className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2 text-[13px]"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onCloseEdit}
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
              Hapus Lot Kain?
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
