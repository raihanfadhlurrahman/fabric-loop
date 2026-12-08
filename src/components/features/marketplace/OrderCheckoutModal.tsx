"use client";

import { useState } from "react";
import {
  CreditCard,
  ExternalLink,
  LocateFixed,
  MapPin,
  Pencil,
  QrCode,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { LoggedInBuyerInfo } from "@/types";

interface OrderCheckoutModalProps {
  open: boolean;
  itemTitle: string;
  sellerName: string;
  qty: number;
  unitLabel: string;
  subtotal: number;
  platformFee: number;
  total: number;
  buyer: LoggedInBuyerInfo;
  initialAddress: string;
  onClose: () => void;
  onSubmitOrder: (payload: {
    buyerName: string;
    city: string;
    notes: string;
    paymentMethod: string;
  }) => Promise<void>;
}

const PAYMENT_OPTIONS = [
  { id: "QRIS", label: "QRIS Instan", icon: QrCode },
  { id: "VA_BCA", label: "VA BCA", icon: CreditCard },
  { id: "VA_MANDIRI", label: "VA Mandiri", icon: CreditCard },
  { id: "GOPAY", label: "GoPay / OVO", icon: Smartphone },
];

export function OrderCheckoutModal({
  open,
  itemTitle,
  sellerName,
  qty,
  unitLabel,
  subtotal,
  platformFee,
  total,
  buyer,
  initialAddress,
  onClose,
  onSubmitOrder,
}: OrderCheckoutModalProps) {
  const [city, setCity] = useState(initialAddress || buyer.city);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [locating, setLocating] = useState(false);
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("QRIS");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function handleUseGps() {
    if (!navigator.geolocation) {
      setError("Browser tidak mendukung deteksi lokasi GPS.");
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        const coordText = `GPS (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`;
        setCity((prev) =>
          prev.trim() ? `${prev.trim()} · ${coordText}` : coordText
        );
        setLocating(false);
      },
      () => {
        setError("Izin lokasi ditolak. Silakan ketik alamat secara manual.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  const gmapsQuery = coords
    ? `${coords.lat},${coords.lng}`
    : encodeURIComponent(city.trim() || "Indonesia");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!city.trim()) {
      setError("Alamat/kota tujuan wajib diisi.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmitOrder({
        buyerName: buyer.name,
        city: city.trim(),
        notes: notes.trim(),
        paymentMethod,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-[480px] max-h-[90dvh] overflow-y-auto bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-4 border-t sm:border border-[var(--color-ink)]/15 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-[18px] font-bold text-[var(--color-ink)]">
            Konfirmasi Pesanan
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/5"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-[14px] bg-white border border-[var(--color-border)] p-3 text-[13px] space-y-1">
          <p className="font-bold text-[var(--color-ink)]">{itemTitle}</p>
          <p className="text-[12px] text-[var(--color-ink-muted)]">
            Penjual: {sellerName} · {qty} {unitLabel}
          </p>
          <div className="pt-2 mt-2 border-t border-[var(--color-border)] space-y-1 text-[12px]">
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">Subtotal</span>
              <span className="font-semibold tabular-nums">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-ink-muted)]">
                Biaya Layanan Platform (5%)
              </span>
              <span className="font-semibold tabular-nums">
                {formatRupiah(platformFee)}
              </span>
            </div>
            <div className="flex justify-between text-[14px] font-bold pt-1">
              <span>Total Estimasi</span>
              <span className="tabular-nums">{formatRupiah(total)}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {!isEditingAddress ? (
            <div className="rounded-[14px] bg-white border border-[var(--color-border)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-indigo)]">
                  Dikirim ke Alamat Akun
                </span>
                <button
                  type="button"
                  onClick={() => setIsEditingAddress(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--color-indigo)] hover:underline"
                >
                  <Pencil className="w-3 h-3" />
                  Ubah Alamat
                </button>
              </div>
              <p className="text-[13px] font-bold text-[var(--color-ink)]">
                {buyer.name} · {buyer.phone}
              </p>
              <p className="text-[12px] text-[var(--color-ink-muted)] flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--color-terracotta-hover)]" />
                <span>{city}</span>
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-[12px] font-bold">
                  Kota / Alamat Tujuan Pengiriman *
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCity(initialAddress || buyer.city);
                    setCoords(null);
                    setIsEditingAddress(false);
                  }}
                  className="text-[11px] font-bold text-[var(--color-ink-muted)] underline"
                >
                  Pakai Alamat Akun
                </button>
              </div>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Contoh: Jl. Kaliurang Km 5, Sleman, Yogyakarta"
                className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[var(--color-indigo)]"
              />
              <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleUseGps}
                  disabled={locating}
                  className="rounded-full bg-[var(--color-sage-soft)] border border-[var(--color-ink)]/20 px-3 py-1 text-[11px] font-bold inline-flex items-center gap-1 hover:opacity-90 transition disabled:opacity-50"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  {locating ? "Mendeteksi GPS..." : "Gunakan Lokasi GPS"}
                </button>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${gmapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-white border border-[var(--color-border)] px-3 py-1 text-[11px] font-bold text-[var(--color-indigo)] inline-flex items-center gap-1 hover:border-[var(--color-indigo)] transition"
                >
                  <ExternalLink className="w-3 h-3" />
                  Cek di Google Maps
                </a>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-[12px] font-bold">
              Metode Pembayaran *
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_OPTIONS.map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`rounded-[12px] px-3 py-2 text-left border text-[12px] font-bold flex items-center gap-2 transition ${
                      active
                        ? "bg-[var(--color-sage-soft)]/60 border-[2px] border-[var(--color-indigo)] text-[var(--color-ink)]"
                        : "bg-white border-[var(--color-border)] text-[var(--color-ink-muted)] hover:border-[var(--color-ink)]/40"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[var(--color-indigo)]" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-bold mb-1">
              Catatan untuk Penjual (Opsional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Misal: Mohon pilihkan warna yang seragam / kirim via kargo."
              className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3.5 py-2 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
            />
          </div>

          {error && (
            <p className="text-[12px] font-semibold text-red-600">{error}</p>
          )}

          <div className="flex items-center gap-2 text-[11px] text-[var(--color-ink-muted)] bg-[var(--color-sage-soft)]/60 rounded-[10px] px-3 py-2">
            <ShieldCheck className="w-4 h-4 text-[var(--color-verified)] shrink-0" />
            <span>
              Transaksi tercatat &amp; dipantau langsung di dalam aplikasi Fabric Loop.
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-[48px] rounded-full bg-[var(--color-indigo)] text-white font-bold text-[14px] hover:opacity-95 transition disabled:opacity-50"
          >
            {submitting ? "Membuat Tagihan..." : "Lanjut ke Pembayaran"}
          </button>
        </form>
      </div>
    </div>
  );
}
