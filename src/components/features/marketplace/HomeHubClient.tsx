"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Factory,
  LocateFixed,
  LogIn,
  MapPin,
  Recycle,
  Scissors,
  Shield,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { EcoImpactBadge } from "@/components/ui/EcoImpactBadge";
import { PatchworkArtStrip } from "./PatchworkArtStrip";

export interface FeaturedMaker {
  id: string;
  name: string;
  role: string;
  city: string;
  isVerified: boolean;
  itemCount: number;
}

export interface PersonalHomeStats {
  id: string;
  name: string;
  role: string;
  isVerified: boolean;
  primaryCount: number;
  secondaryCount: number;
  gmv: number;
}

interface HomeHubClientProps {
  makers: FeaturedMaker[];
  fabricCount: number;
  reworkCount: number;
  totalWasteSavedKg: number;
  accountCity: string | null;
  personalStats: PersonalHomeStats | null;
}

const PILOT_CITIES = ["Jakarta", "Yogyakarta", "Tasikmalaya", "Bandung"];
const CITY_STORAGE_KEY = "fabricloop_user_city";

const GRADE_STANDARDS = [
  {
    grade: "Grade A - Export",
    desc: "Sisa roll bersih, kualitas ekspor, siap jahit.",
    bg: "bg-[var(--color-sage-soft)]",
  },
  {
    grade: "Natural Dye",
    desc: "Pewarnaan alami, ramah lingkungan & unik.",
    bg: "bg-[var(--badge-curated)]",
  },
  {
    grade: "Grade B / C",
    desc: "Potongan ujung roll, wajib catatan kondisi jujur.",
    bg: "bg-[#FEF08A]",
  },
];

export function HomeHubClient({
  makers,
  fabricCount,
  reworkCount,
  totalWasteSavedKg,
  accountCity,
  personalStats,
}: HomeHubClientProps) {
  const [activeCity, setActiveCity] = useState<string>(
    accountCity || "Pilih Lokasi"
  );
  const [locating, setLocating] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  async function detectLocationFromGps() {
    if (typeof window === "undefined" || !navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=id`
          );
          if (res.ok) {
            const data = await res.json();
            const detected =
              data.address?.city ||
              data.address?.town ||
              data.address?.county ||
              data.address?.state_district ||
              "Lokasi Terdeteksi";
            const cleanCity = String(detected).replace(/^Kota\s+/i, "");
            setActiveCity(cleanCity);
            localStorage.setItem(CITY_STORAGE_KEY, cleanCity);
          }
        } catch {
          // Abaikan jika reverse geocode gagal
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  }

  useEffect(() => {
    if (accountCity) {
      setActiveCity(accountCity);
      return;
    }
    const saved = localStorage.getItem(CITY_STORAGE_KEY);
    if (saved) {
      setActiveCity(saved);
      return;
    }
    detectLocationFromGps();
  }, [accountCity]);

  function selectCity(city: string) {
    setActiveCity(city);
    localStorage.setItem(CITY_STORAGE_KEY, city);
    setLocationModalOpen(false);
  }

  return (
    <div className="h-dvh overflow-hidden flex flex-col pb-[68px]">
      {/* Mint Header + Shopee-style Location Pill */}
      <header className="bg-[var(--color-mint)] px-4 md:px-6 py-3 rounded-b-[24px] shrink-0 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[var(--color-cream)] border border-[var(--color-ink)]/25 p-1 flex items-center justify-center shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/fabricloop_logonobg.png"
              alt="Logo Fabric Loop"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="font-display text-[19px] md:text-[22px] font-bold tracking-tight text-[var(--color-ink)] leading-none">
              FABRIC LOOP
            </h1>
            <p className="text-[11px] font-medium text-[var(--color-ink)]/75 mt-0.5">
              Ekonomi Sirkular Tekstil
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLocationModalOpen(true)}
          className="rounded-full bg-white/90 border border-[var(--color-ink)]/20 px-3 py-1 text-[11px] font-bold text-[var(--color-ink)] inline-flex items-center gap-1 hover:bg-white transition shrink-0 max-w-[160px]"
          aria-label="Lokasi saat ini"
        >
          <MapPin className="w-3.5 h-3.5 text-[var(--color-terracotta-hover)] shrink-0" />
          <span className="truncate">
            {locating ? "Mendeteksi..." : activeCity}
          </span>
          <ChevronDown className="w-3 h-3 shrink-0 opacity-70" />
        </button>
      </header>

      {/* Main 1-Screen Personalized Dashboard */}
      <main className="flex-1 min-h-0 px-4 md:px-6 py-2.5 md:py-4 flex flex-col justify-between gap-2 overflow-hidden">
        {/* 1. Personalized Role Dashboard Card */}
        {!personalStats ? (
          <section className="rounded-[18px] bg-white border-[1.5px] border-[var(--color-ink)] p-3.5 flex items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-indigo)]">
                Mode Tamu
              </p>
              <h2 className="font-display text-[16px] font-bold leading-tight">
                Masuk untuk Lihat Ringkasanmu
              </h2>
              <p className="text-[11px] text-[var(--color-ink-muted)] truncate">
                Kelola stok kain, karya rework, atau pesanan pribadi.
              </p>
            </div>
            <Link
              href="/akun"
              className="shrink-0 rounded-full bg-[var(--color-indigo)] text-white px-3.5 py-2 text-[12px] font-bold inline-flex items-center gap-1.5 hover:opacity-95 transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              Masuk
            </Link>
          </section>
        ) : personalStats.role === "SUPPLIER" ? (
          <section className="rounded-[18px] bg-[var(--color-sage-soft)]/75 border-[1.5px] border-[var(--color-ink)] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-full bg-white border border-[var(--color-ink)] flex items-center justify-center shrink-0">
                  <Factory className="w-4 h-4 text-[var(--color-ink)]" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <h2 className="font-display text-[15px] font-bold truncate">
                      Halo, {personalStats.name}
                    </h2>
                    {personalStats.isVerified && (
                      <CheckCircle2 className="w-4 h-4 text-[var(--color-verified)] shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--color-ink-muted)]">
                    Ringkasan Pemasok Kain
                  </p>
                </div>
              </div>
              <Link
                href="/akun/pemasok"
                className="shrink-0 rounded-full bg-[var(--color-terracotta-hover)] text-white px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1"
              >
                Kelola Kain
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
                <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
                  Lot Kain Aktif Saya
                </p>
                <p className="font-display text-[18px] font-bold">
                  {personalStats.primaryCount} Item
                </p>
              </div>
              <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
                <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
                  Pesanan Kain Masuk
                </p>
                <p className="font-display text-[18px] font-bold">
                  {personalStats.secondaryCount} Order
                </p>
              </div>
            </div>
          </section>
        ) : personalStats.role === "ARTISAN" ? (
          <section className="rounded-[18px] bg-[var(--badge-artisan)]/55 border-[1.5px] border-[var(--color-ink)] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-full bg-white border border-[var(--color-ink)] flex items-center justify-center shrink-0">
                  <Scissors className="w-4 h-4 text-[var(--color-ink)]" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <h2 className="font-display text-[15px] font-bold truncate">
                      Halo, {personalStats.name}
                    </h2>
                    {personalStats.isVerified && (
                      <CheckCircle2 className="w-4 h-4 text-[var(--color-verified)] shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--color-ink-muted)]">
                    Ringkasan Studio Pengrajin
                  </p>
                </div>
              </div>
              <Link
                href="/akun/pengrajin"
                className="shrink-0 rounded-full bg-[var(--color-terracotta-hover)] text-white px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1"
              >
                Kelola Karya
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
                <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
                  Karya Rework Saya
                </p>
                <p className="font-display text-[18px] font-bold">
                  {personalStats.primaryCount} Karya
                </p>
              </div>
              <Link
                href={`/profil/${personalStats.id}`}
                className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10 hover:border-[var(--color-ink)] transition"
              >
                <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
                  Pesanan Masuk · Etalase
                </p>
                <p className="font-display text-[18px] font-bold flex items-center justify-between">
                  {personalStats.secondaryCount} Order
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--color-indigo)]" />
                </p>
              </Link>
            </div>
          </section>
        ) : personalStats.role === "ADMIN" ? (
          <section className="rounded-[18px] bg-[#E0E7FF] border-[1.5px] border-[var(--color-ink)] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-full bg-white border border-[var(--color-ink)] flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4 text-[var(--color-indigo)]" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-[15px] font-bold truncate">
                    Admin KPI Pilot
                  </h2>
                  <p className="text-[11px] text-[var(--color-ink-muted)]">
                    GMV: {formatRupiah(personalStats.gmv)}
                  </p>
                </div>
              </div>
              <Link
                href="/akun/admin"
                className="shrink-0 rounded-full bg-[var(--color-indigo)] text-white px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1"
              >
                Panel Admin
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
                <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
                  Total Transaksi
                </p>
                <p className="font-display text-[18px] font-bold">
                  {personalStats.primaryCount} Order
                </p>
              </div>
              <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
                <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
                  Mitra Terdaftar
                </p>
                <p className="font-display text-[18px] font-bold">
                  {personalStats.secondaryCount} Mitra
                </p>
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-[18px] bg-[var(--badge-curated)] border-[1.5px] border-[var(--color-ink)] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-full bg-white border border-[var(--color-ink)] flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4 h-4 text-[var(--color-terracotta-hover)]" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-[15px] font-bold truncate">
                    Halo, {personalStats.name}
                  </h2>
                  <p className="text-[11px] text-[var(--color-ink-muted)]">
                    Aktivitas Belanja Sirkular
                  </p>
                </div>
              </div>
              <Link
                href="/pesanan"
                className="shrink-0 rounded-full bg-[var(--color-ink)] text-white px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1"
              >
                Pesanan Saya
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
                <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
                  Pesanan Saya
                </p>
                <p className="font-display text-[18px] font-bold">
                  {personalStats.primaryCount} Order
                </p>
              </div>
              <div className="rounded-[12px] bg-white px-3 py-2 border border-[var(--color-ink)]/10">
                <p className="text-[10px] font-bold text-[var(--color-ink-muted)]">
                  Ulasan Diberikan
                </p>
                <p className="font-display text-[18px] font-bold">
                  {personalStats.secondaryCount} Ulasan
                </p>
              </div>
            </div>
          </section>
        )}

        {/* 2. Eco-Impact Banner */}
        <section className="rounded-[18px] bg-[#FEF9C3] border border-[var(--color-ink)]/15 px-3.5 py-3 flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 text-[9px] font-bold text-[var(--color-ink)]">
              <Recycle className="w-3 h-3 text-[var(--color-verified)]" />
              <span>DAMPAK EKOSISTEM</span>
            </div>
            <h3 className="font-display text-[17px] md:text-[20px] font-bold leading-tight text-[var(--color-ink)]">
              Textile Waste to Fashion
            </h3>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold border border-[var(--color-border)]">
                {fabricCount} Lot Kain
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold border border-[var(--color-border)]">
                {reworkCount} Karya
              </span>
            </div>
          </div>

          <EcoImpactBadge
            valueText={`${totalWasteSavedKg.toLocaleString("id-ID")} kg`}
            subText="waste saved!"
            size="md"
            className="shrink-0"
          />
        </section>

        {/* 2.5 Visual Patchwork Collage Strip */}
        <PatchworkArtStrip />

        {/* 3. Standar Transparansi Material */}
        <section className="rounded-[18px] bg-white border border-[var(--color-border)] p-3 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[var(--color-verified)]" />
            <h3 className="font-display text-[13px] md:text-[14px] font-bold text-[var(--color-ink)]">
              Standar Kualitas Material
            </h3>
          </div>
          <div className="space-y-1">
            {GRADE_STANDARDS.map((item) => (
              <div
                key={item.grade}
                className="flex items-center gap-2 text-[11px]"
              >
                <span
                  className={`shrink-0 rounded-full ${item.bg} border border-[var(--color-ink)]/15 px-2 py-0.5 text-[9px] font-bold`}
                >
                  {item.grade}
                </span>
                <p className="text-[var(--color-ink-muted)] truncate">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Mitra Lokal Terverifikasi */}
        <section className="space-y-1.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-[13px] md:text-[14px] font-bold text-[var(--color-ink)]">
              Mitra Lokal Terverifikasi
            </h3>
            <Link
              href="/cari"
              className="text-[11px] font-bold text-[var(--color-indigo)] hover:underline"
            >
              Lihat Semua →
            </Link>
          </div>

          <div className="flex md:grid md:grid-cols-3 gap-2 overflow-x-auto no-scrollbar">
            {makers.slice(0, 3).map((maker) => {
              const isSupplier = maker.role === "SUPPLIER";
              return (
                <Link
                  key={maker.id}
                  href={`/profil/${maker.id}`}
                  className="shrink-0 w-[170px] md:w-auto rounded-[14px] bg-white border border-[var(--color-border)] hover:border-[var(--color-ink)] px-2.5 py-2 flex flex-col gap-0.5 transition"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        isSupplier
                          ? "bg-[var(--color-sage-soft)] text-[#065F46]"
                          : "bg-[var(--badge-artisan)] text-[var(--color-ink)]"
                      }`}
                    >
                      {isSupplier ? "Pemasok" : "Pengrajin"}
                    </span>
                    {maker.isVerified && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-verified)] shrink-0" />
                    )}
                  </div>
                  <p className="font-bold text-[12px] truncate">{maker.name}</p>
                  <p className="text-[10px] text-[var(--color-ink-muted)] truncate">
                    {maker.city} · {maker.itemCount}{" "}
                    {isSupplier ? "lot" : "karya"}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      {/* Location Picker Modal */}
      {locationModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[420px] bg-[var(--color-cream)] rounded-t-[24px] sm:rounded-[24px] p-5 space-y-3.5 border-t sm:border border-[var(--color-ink)]/15 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[17px] font-bold">
                Lokasi Anda
              </h3>
              <button
                type="button"
                onClick={() => setLocationModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-black/5"
                aria-label="Tutup"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                detectLocationFromGps();
                setLocationModalOpen(false);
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
                    onClick={() => selectCity(city)}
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
      )}

      <BottomNavBar variant="default" fabColor="mint" />
    </div>
  );
}
