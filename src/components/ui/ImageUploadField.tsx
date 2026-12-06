"use client";

import { useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { compressImageToDataUrl } from "@/lib/image-compress";

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  onChange: (nextUrl: string) => void;
}

export function ImageUploadField({
  label = "Foto Produk",
  value,
  onChange,
}: ImageUploadFieldProps) {
  const [compressing, setCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setCompressing(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses foto.");
    } finally {
      setCompressing(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-[12px] font-bold">{label}</label>

      {value ? (
        <div className="relative w-full h-36 rounded-[14px] overflow-hidden border border-[var(--color-border)] bg-[var(--color-cream)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Preview produk"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-2 right-2 rounded-full bg-white/90 border border-[var(--color-ink)]/20 p-1.5 text-[#991B1B] hover:bg-white transition"
            aria-label="Hapus foto"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center gap-1.5 h-28 rounded-[14px] border-2 border-dashed border-[var(--color-indigo)]/35 bg-[var(--color-cream)]/50 hover:bg-[var(--color-sage-soft)]/30 cursor-pointer transition">
          <ImagePlus className="w-5 h-5 text-[var(--color-indigo)]" />
          <span className="text-[12px] font-bold text-[var(--color-ink)]">
            {compressing ? "Mengompres foto..." : "Pilih Foto dari Galeri / File"}
          </span>
          <span className="text-[10px] text-[var(--color-ink-muted)]">
            Otomatis dikompres agar cepat tersimpan
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}

      {error && (
        <p className="text-[11px] font-semibold text-red-600">{error}</p>
      )}
    </div>
  );
}
