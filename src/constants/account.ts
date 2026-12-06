import { Factory, Scissors, Shield, ShoppingBag } from "lucide-react";

export const ROLE_META: Record<
  string,
  { label: string; shortDesc: string; badgeBg: string; icon: typeof Factory }
> = {
  SUPPLIER: {
    label: "Pemasok (B2B)",
    shortDesc: "Pabrik / konveksi penyedia kain sisa",
    badgeBg: "bg-[var(--color-sage-soft)]",
    icon: Factory,
  },
  ARTISAN: {
    label: "Pengrajin Rework",
    shortDesc: "Beli kain sisa & jual produk rework",
    badgeBg: "bg-[var(--badge-artisan)]",
    icon: Scissors,
  },
  CONSUMER: {
    label: "Pembeli (Konsumen)",
    shortDesc: "Jelajahi & pesan produk rework lokal",
    badgeBg: "bg-[var(--badge-curated)]",
    icon: ShoppingBag,
  },
  ADMIN: {
    label: "Admin Ekosistem",
    shortDesc: "Moderasi listing, verifikasi & KPI pilot",
    badgeBg: "bg-[#E0E7FF]",
    icon: Shield,
  },
};

export const REGISTER_ROLES = [
  {
    value: "SUPPLIER",
    title: "Pemasok (Pabrik / Konveksi)",
    desc: "Salurkan kain sisa produksi layak pakai ke pengrajin",
    icon: Factory,
  },
  {
    value: "ARTISAN",
    title: "Pengrajin (Rework / UMKM)",
    desc: "Beli bahan baku kain sisa & pasarkan karya rework",
    icon: Scissors,
  },
  {
    value: "CONSUMER",
    title: "Pembeli (Konsumen)",
    desc: "Temukan & pesan produk fashion/kriya hasil rework",
    icon: ShoppingBag,
  },
] as const;
