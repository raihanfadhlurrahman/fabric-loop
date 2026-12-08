"use client";

import { LocateFixed, X } from "lucide-react";
import { PILOT_CITIES } from "@/constants/marketplace";

interface LocationPickerModalProps {
  open: boolean;
  activeCity: string;
  onClose: () => void;
  onDetectGps: () => void;
  onSelectCity: (city: string) => void;
}

export function LocationPickerModal({
  open,
  activeCity,
  onClose,
  onDetectGps,
  onSelectCity,
}: LocationPickerModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-[420px] bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3.5 border-t sm:border border-[var(--color-ink)]/15 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-[17px] font-bold">Lokasi Anda</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/5"
            aria-label="Tutup"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onDetectGps();
            onClose();
          }}
          className="w-full rounded-full bg-[var(--color-mint)] border border-[var(--color-ink)] py-2.5 text-[13px] font-bold inline-flex items-center justify-center gap-1.5"
        >
          <LocateFixed className="w-4 h-4" />
          Deteksi Lokasi Otomatis (GPS)
        </button>

        <div className="space-y-1.5">
          <p className="text-[11px] font-bold text-[var(--color-ink-muted)]">
            Atau pilih kota layanan:
          </p>
          <div className="grid grid-cols-2 gap-2">
            {PILOT_CITIES.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => onSelectCity(city)}
                className={`rounded-full py-2 px-3 text-[12px] font-bold border transition ${
                  activeCity === city
                    ? "bg-[var(--color-indigo)] text-white border-[var(--color-indigo)]"
                    : "bg-white text-[var(--color-ink)] border-[var(--color-border)]"
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
