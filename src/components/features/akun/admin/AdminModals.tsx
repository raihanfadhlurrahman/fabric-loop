"use client";

import { ADMIN_REJECT_REASONS } from "@/constants/marketplace";
import type { AdminListingRow, AdminUserRow } from "@/types";

interface AdminModalsProps {
  deleteUserTarget: AdminUserRow | null;
  rejectModalTarget: AdminListingRow | null;
  rejectReason: string;
  saving: boolean;
  onCloseDelete: () => void;
  onConfirmDelete: () => void;
  onSelectRejectReason: (reason: string) => void;
  onCloseReject: () => void;
  onConfirmReject: () => void;
}

export function AdminModals({
  deleteUserTarget,
  rejectModalTarget,
  rejectReason,
  saving,
  onCloseDelete,
  onConfirmDelete,
  onSelectRejectReason,
  onCloseReject,
  onConfirmReject,
}: AdminModalsProps) {
  return (
    <>
      {deleteUserTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[400px] bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3 border-t sm:border border-[var(--color-ink)]/15">
            <h3 className="font-display text-[17px] font-bold">
              Hapus Akun Pengguna?
            </h3>
            <p className="text-[13px] text-[var(--color-ink-muted)]">
              Yakin ingin menghapus akun{" "}
              <strong className="text-[var(--color-ink)]">
                {deleteUserTarget.name}
              </strong>{" "}
              ({deleteUserTarget.role}) beserta seluruh listing dan riwayat pesanannya?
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
                disabled={saving}
                onClick={onConfirmDelete}
                className="flex-1 rounded-full bg-[#DC2626] text-white py-2 text-[12px] font-bold disabled:opacity-50"
              >
                {saving ? "Menghapus..." : "Ya, Hapus Akun"}
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectModalTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3 border-t sm:border border-[var(--color-ink)]/15">
            <h3 className="font-display text-[17px] font-bold">
              Alasan Penonaktifan Listing
            </h3>
            <div className="space-y-2">
              {ADMIN_REJECT_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => onSelectRejectReason(reason)}
                  className={`w-full text-left rounded-[12px] px-3 py-2 text-[12px] font-semibold border ${
                    rejectReason === reason
                      ? "bg-[#FEE2E2] border-[#EF4444] text-[#991B1B]"
                      : "bg-white border-[var(--color-border)]"
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onCloseReject}
                className="flex-1 rounded-full border border-[var(--color-border)] bg-white py-2 text-[12px] font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={onConfirmReject}
                className="flex-1 rounded-full bg-[#DC2626] text-white py-2 text-[12px] font-bold disabled:opacity-50"
              >
                Nonaktifkan Listing
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
