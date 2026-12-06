"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  LocateFixed,
  Lock,
  MapPin,
  Minus,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

export interface LoggedInBuyerInfo {
  id: string;
  role: string;
  name: string;
  city: string;
  address: string | null;
  phone: string;
}

interface InAppOrderBoxProps {
  marketplaceType: "B2B" | "B2C";
  itemId: string;
  itemTitle: string;
  unitPrice: number;
  unitLabel?: string;
  stock: number;
  sellerId: string;
  sellerName: string;
  loggedInBuyer?: LoggedInBuyerInfo | null;
}

export function InAppOrderBox({
  marketplaceType,
  itemId,
  itemTitle,
  unitPrice,
  unitLabel = "pcs",
  stock,
  sellerId,
  sellerName,
  loggedInBuyer = null,
}: InAppOrderBoxProps) {
  const router = useRouter();
  const [buyer, setBuyer] = useState<LoggedInBuyerInfo | null>(loggedInBuyer);
  const initialAddress = buyer
    ? buyer.address
      ? `${buyer.address}, ${buyer.city}`
      : buyer.city
    : "";

  const [qty, setQty] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Auth form fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regCity, setRegCity] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");

  // Order form fields
  const [buyerName, setBuyerName] = useState(buyer?.name ?? "");
  const [city, setCity] = useState(initialAddress);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [locating, setLocating] = useState(false);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const maxQty = Math.max(1, stock);
  const subtotal = qty * unitPrice;
  const platformFee = Math.round(subtotal * 0.05);
  const total = subtotal + platformFee;

  function handleOpenOrder() {
    if (!buyer) {
      setAuthError(null);
      setIsAuthModalOpen(true);
      return;
    }
    setIsModalOpen(true);
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const payload =
        authTab === "login"
          ? { action: "login", email: loginEmail, password: loginPassword }
          : {
              action: "register",
              role: marketplaceType === "B2B" ? "ARTISAN" : "CONSUMER",
              name: regName,
              email: regEmail,
              city: regCity,
              phone: regPhone,
              password: regPassword,
            };

      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal masuk ke akun.");
      }

      const nextBuyer: LoggedInBuyerInfo = {
        id: data.user?.id ?? "",
        role: data.user?.role ?? "CONSUMER",
        name: data.user?.name ?? (regName || "Pembeli Fabric Loop"),
        city: regCity || "Indonesia",
        address: null,
        phone: regPhone || "-",
      };
      setBuyer(nextBuyer);
      setBuyerName(nextBuyer.name);
      if (regCity) setCity(regCity);
      setIsAuthModalOpen(false);
      setIsModalOpen(true);
      router.refresh();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setAuthLoading(false);
    }
  }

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

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!buyerName.trim() || !city.trim()) {
      setError("Nama pemesan dan alamat/kota tujuan wajib diisi.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          marketplaceType,
          itemId,
          sellerId,
          quantity: qty,
          unitPrice,
          buyerName: buyerName.trim(),
          buyerCity: city.trim(),
          shippingAddress: city.trim(),
          notes: notes.trim() || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Gagal membuat pesanan.");
      }

      setIsModalOpen(false);
      router.push("/pesanan?created=1");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  }

  if (buyer?.role === "ADMIN") {
    return (
      <div className="rounded-[16px] bg-[#E0E7FF] border border-[var(--color-indigo)]/30 p-3.5 flex items-start gap-2.5 text-[12px] text-[var(--color-ink)]">
        <ShieldCheck className="w-4.5 h-4.5 text-[var(--color-indigo)] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold">Mode Tinjau Admin</p>
          <p className="text-[var(--color-ink-muted)]">
            Akun Admin hanya meninjau dan memoderasi listing, tidak melakukan transaksi pembelian.
          </p>
        </div>
      </div>
    );
  }

  if (buyer?.id && buyer.id === sellerId) {
    return (
      <div className="rounded-[16px] bg-[var(--color-sage-soft)]/70 border border-[var(--color-ink)]/20 p-3.5 text-[12px] font-semibold text-center text-[var(--color-ink)]">
        Ini adalah listing milik akun Anda sendiri.
      </div>
    );
  }

  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center rounded-full border border-[var(--color-ink)]/25 bg-white px-2 py-1 gap-4">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 disabled:opacity-40 transition"
            aria-label="Kurangi jumlah"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-[14px] font-bold tabular-nums min-w-[20px] text-center">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            disabled={qty >= maxQty}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 disabled:opacity-40 transition"
            aria-label="Tambah jumlah"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="text-right">
          <p className="text-[11px] text-[var(--color-ink-muted)]">
            Subtotal ({qty} {unitLabel})
          </p>
          <p className="text-[16px] font-bold text-[var(--color-ink)] tabular-nums">
            {formatRupiah(subtotal)}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleOpenOrder}
        disabled={stock <= 0}
        className="w-full h-[50px] rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition disabled:opacity-50"
      >
        <ShoppingBag className="w-5 h-5" />
        {stock <= 0 ? "Stok Habis" : "Pesan Sekarang"}
      </button>

      {/* Pop-up Login / Register jika belum login */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[480px] max-h-[90dvh] overflow-y-auto bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-4 border-t sm:border border-[var(--color-ink)]/15 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-[var(--color-mint)] border border-[var(--color-ink)] flex items-center justify-center">
                  <Lock className="w-4 h-4 text-[var(--color-ink)]" />
                </span>
                <div>
                  <h3 className="font-display text-[17px] font-bold leading-tight">
                    Masuk untuk Memesan
                  </h3>
                  <p className="text-[11px] text-[var(--color-ink-muted)]">
                    Login atau daftar akun dulu sebelum melanjutkan pesanan.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-black/5"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 rounded-full bg-white p-1 border border-[var(--color-border)]">
              <button
                type="button"
                onClick={() => {
                  setAuthTab("login");
                  setAuthError(null);
                }}
                className={`rounded-full py-2 text-[13px] font-bold transition ${
                  authTab === "login"
                    ? "bg-[var(--color-indigo)] text-white"
                    : "text-[var(--color-ink-muted)]"
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab("register");
                  setAuthError(null);
                }}
                className={`rounded-full py-2 text-[13px] font-bold transition ${
                  authTab === "register"
                    ? "bg-[var(--color-terracotta)] text-[var(--color-ink)]"
                    : "text-[var(--color-ink-muted)]"
                }`}
              >
                Daftar Akun
              </button>
            </div>

            {authError && (
              <div className="rounded-[12px] bg-[#FEE2E2] border border-[#EF4444]/40 px-3 py-2 text-[12px] font-semibold text-[#991B1B]">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authTab === "login" ? (
                <>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="Email (cth: konsumen@fabricloop.id)"
                    className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[var(--color-indigo)]"
                  />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Kata sandi"
                    className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[var(--color-indigo)]"
                  />
                </>
              ) : (
                <>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Nama Lengkap"
                    className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3.5 py-2.5 text-[14px]"
                  />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="Email aktif"
                    className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3.5 py-2.5 text-[14px]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      placeholder="Kota"
                      className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2.5 text-[13px]"
                    />
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="No. HP"
                      className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3 py-2.5 text-[13px]"
                    />
                  </div>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Buat kata sandi"
                    className="w-full rounded-[12px] bg-white border border-[var(--color-border)] px-3.5 py-2.5 text-[14px]"
                  />
                </>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full h-[46px] rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white font-bold text-[14px] transition disabled:opacity-50"
              >
                {authLoading
                  ? "Memproses..."
                  : authTab === "login"
                  ? "Masuk & Lanjut Pesan"
                  : "Daftar & Lanjut Pesan"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* In-App Checkout Modal (Khusus yang sudah login) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[480px] max-h-[90dvh] overflow-y-auto bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-4 border-t sm:border border-[var(--color-ink)]/15 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[18px] font-bold text-[var(--color-ink)]">
                Konfirmasi Pesanan
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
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

            <form onSubmit={handleSubmitOrder} className="space-y-3">
              {buyer && !isEditingAddress ? (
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
                    {buyerName} · {buyer.phone}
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
                    {buyer && (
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
                    )}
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
                {submitting ? "Memproses Pesanan..." : "Ajukan Pesanan di Aplikasi"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
