"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { REGISTER_ROLES } from "@/constants/account";
import type { AccountOption } from "@/types";
import { QuickSwitchGrid } from "./QuickSwitchGrid";

interface GuestAuthSectionProps {
  demoAccounts: AccountOption[];
  onSuccess: () => void;
}

export function GuestAuthSection({
  demoAccounts,
  onSuccess,
}: GuestAuthSectionProps) {
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [regRole, setRegRole] = useState<"SUPPLIER" | "ARTISAN" | "CONSUMER">(
    "CONSUMER"
  );
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regCity, setRegCity] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");

  async function postSession(payload: Record<string, string>, fallbackError: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || fallbackError);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    postSession(
      { action: "login", email: loginEmail, password: loginPassword },
      "Gagal masuk."
    );
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    postSession(
      {
        action: "register",
        role: regRole,
        name: regName,
        email: regEmail,
        city: regCity,
        phone: regPhone,
        password: regPassword,
      },
      "Gagal mendaftar."
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-[20px] bg-[var(--color-mint)] border-[1.5px] border-[var(--color-ink)] p-4 flex items-center justify-between gap-3">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/75 px-2.5 py-0.5 text-[11px] font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>EKOSISTEM SIRKULAR</span>
          </div>
          <h2 className="font-display text-[20px] font-bold leading-tight">
            Masuk ke Akun Fabric Loop
          </h2>
          <p className="text-[13px] text-[var(--color-ink)]/80">
            Kelola stok kain sisa, etalase produk rework, dan lacak seluruh pesanan langsung di dalam aplikasi.
          </p>
        </div>
        <div className="w-14 h-14 rounded-full bg-[var(--color-cream)] border-[1.5px] border-[var(--color-ink)] p-2 flex items-center justify-center shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/fabricloop_logonobg.png"
            alt="Logo Fabric Loop"
            className="w-full h-full object-contain"
          />
        </div>
      </section>

      <section className="rounded-[20px] bg-white border border-[var(--color-border)] p-4 space-y-4">
        <div className="grid grid-cols-2 rounded-full bg-[var(--color-cream)] p-1 border border-[var(--color-border)]">
          <button
            type="button"
            onClick={() => {
              setAuthTab("login");
              setError(null);
            }}
            className={`rounded-full py-2 text-[13px] font-bold transition ${
              authTab === "login"
                ? "bg-[var(--color-indigo)] text-white"
                : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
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
                : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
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

        {authTab === "login" ? (
          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="block text-[12px] font-bold mb-1">Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-cream)]/40 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[var(--color-indigo)]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold mb-1">Kata Sandi</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-cream)]/40 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[var(--color-indigo)]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white font-bold text-[15px] py-3 transition disabled:opacity-60"
            >
              {loading ? "Memproses..." : "Masuk Sekarang"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div className="space-y-2">
              <label className="block text-[12px] font-bold">Pilih Peran Anda</label>
              <div className="space-y-2">
                {REGISTER_ROLES.map((item) => {
                  const Icon = item.icon;
                  const selected = regRole === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setRegRole(item.value)}
                      className={`w-full text-left rounded-[14px] p-3 border transition flex items-start gap-3 ${
                        selected
                          ? "bg-[var(--color-sage-soft)]/50 border-[2px] border-[var(--color-indigo)]"
                          : "bg-[var(--color-cream)]/50 border-[var(--color-border)] hover:border-[var(--color-ink)]/30"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-white border border-[var(--color-border)] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-[var(--color-ink)]" />
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-[var(--color-ink)]">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[var(--color-ink-muted)]">
                          {item.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Nama Lengkap / Nama Usaha"
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-cream)]/40 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[var(--color-indigo)]"
              />
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="Email aktif"
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-cream)]/40 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[var(--color-indigo)]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={regCity}
                  onChange={(e) => setRegCity(e.target.value)}
                  placeholder="Kota (cth: Tasikmalaya)"
                  className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-cream)]/40 px-3.5 py-2.5 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
                />
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="No. Telepon"
                  className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-cream)]/40 px-3.5 py-2.5 text-[13px] focus:outline-none focus:border-[var(--color-indigo)]"
                />
              </div>
              <input
                type="password"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Buat kata sandi"
                className="w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-cream)]/40 px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[var(--color-indigo)]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[var(--color-terracotta-hover)] hover:bg-[var(--color-terracotta)] text-white font-bold text-[15px] py-3 transition disabled:opacity-60"
            >
              {loading ? "Mendaftarkan..." : "Daftar & Masuk"}
            </button>
          </form>
        )}
      </section>

      <QuickSwitchGrid
        demoAccounts={demoAccounts}
        loading={loading}
        onQuickSwitch={(userId) =>
          postSession({ action: "switch", userId }, "Gagal mengganti peran.")
        }
      />
    </div>
  );
}
