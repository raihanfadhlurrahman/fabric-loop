"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronDown, MapPin, Recycle, ShieldCheck } from "lucide-react";
import { GRADE_STANDARDS } from "@/constants/marketplace";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { EcoImpactBadge } from "@/components/ui/EcoImpactBadge";
import { PatchworkArtStrip } from "./PatchworkArtStrip";
import { HomePersonalizedCard } from "./HomePersonalizedCard";
import { LocationPickerModal } from "./LocationPickerModal";
import type { FeaturedMaker, PersonalHomeStats } from "@/types";

interface HomeHubClientProps {
  makers: FeaturedMaker[];
  fabricCount: number;
  reworkCount: number;
  totalWasteSavedKg: number;
  accountCity: string | null;
  personalStats: PersonalHomeStats | null;
}

const CITY_STORAGE_KEY = "fabricloop_user_city";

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
      () => setLocating(false),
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

      <main className="flex-1 min-h-0 px-4 md:px-6 py-2.5 md:py-4 flex flex-col justify-between gap-2 overflow-hidden">
        <HomePersonalizedCard stats={personalStats} />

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

        <PatchworkArtStrip />

        <section className="rounded-[18px] bg-white border border-[var(--color-border)] p-3 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[var(--color-verified)]" />
            <h3 className="font-display text-[13px] md:text-[14px] font-bold text-[var(--color-ink)]">
              Standar Kualitas Material
            </h3>
          </div>
          <div className="space-y-1">
            {GRADE_STANDARDS.map((item) => (
              <div key={item.grade} className="flex items-center gap-2 text-[11px]">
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

      <LocationPickerModal
        open={locationModalOpen}
        activeCity={activeCity}
        onClose={() => setLocationModalOpen(false)}
        onDetectGps={detectLocationFromGps}
        onSelectCity={selectCity}
      />

      <BottomNavBar variant="default" fabColor="mint" />
    </div>
  );
}
