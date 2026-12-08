"use client";

import { useState } from "react";
import { Lock, X } from "lucide-react";
import type { LoggedInBuyerInfo } from "@/types";

interface OrderAuthModalProps {
  open: boolean;
  marketplaceType: "B2B" | "B2C";
  onClose: () => void;
  onSuccess: (buyer: LoggedInBuyerInfo) => void;
}

export function OrderAuthModal({
  open,
  marketplaceType,
  onClose,
  onSuccess,
}: OrderAuthModalProps) {
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regCity, setRegCity] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal masuk ke akun.");

      onSuccess({
        id: data.user?.id ?? "",
        role: data.user?.role ?? "CONSUMER",
        name: data.user?.name ?? (regName || "Pembeli Fabric Loop"),
        city: regCity || "Indonesia",
        address: null,
        phone: regPhone || "-",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  return (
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
            onClick={onClose}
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
              setError(null);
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
              setError(null);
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

        {error && (
          <div className="rounded-[12px] bg-[#FEE2E2] border border-[#EF4444]/40 px-3 py-2 text-[12px] font-semibold text-[#991B1B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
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
            disabled={loading}
            className="w-full h-[46px] rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white font-bold text-[14px] transition disabled:opacity-50"
          >
            {loading
              ? "Memproses..."
              : authTab === "login"
              ? "Masuk & Lanjut Pesan"
              : "Daftar & Lanjut Pesan"}
          </button>
        </form>
      </div>
    </div>
  );
}
