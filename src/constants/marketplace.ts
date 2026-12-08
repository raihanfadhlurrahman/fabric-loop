export const PILOT_CITIES = ["Jakarta", "Yogyakarta", "Tasikmalaya", "Bandung"];
export const CORE_PILOT_CITIES = ["Tasikmalaya", "Yogyakarta", "Jakarta"];

export const FABRIC_FILTER_CHIPS = [
  "Semua",
  "Indigo Denim",
  "Sage Green",
  "Katun",
  "Linen",
  "Grade A - Export",
  "Tasikmalaya",
  "Jakarta",
];

export const REWORK_CATEGORIES = [
  "Semua",
  "Jaket",
  "Tas & Tote",
  "Aksesori",
  "Pakaian",
  "Patchwork",
];

export const FABRIC_TYPES = [
  "Denim",
  "Katun",
  "Linen",
  "Polyester",
  "Rayon",
  "Rajut",
  "Tenun",
  "Campuran",
];

export const FABRIC_GRADES = [
  "Grade A - Export",
  "Natural Dye",
  "Grade B",
  "Grade C",
];

export const REWORK_FORM_CATEGORIES = [
  "Jaket",
  "Tas & Tote",
  "Aksesori",
  "Pakaian",
  "Patchwork",
];

export const STYLE_BADGES = [
  "Artisan",
  "Pilihan",
  "Playful",
  "Visual Badge",
] as const;

export const BADGE_BG: Record<string, string> = {
  Artisan: "bg-[var(--badge-artisan)]",
  Pilihan: "bg-[var(--badge-curated)]",
  Playful: "bg-[var(--badge-playful)]",
  "Visual Badge": "bg-[var(--badge-visual)]",
};

export const GRADE_STANDARDS = [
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

export const ORDER_STATUS_BADGE: Record<
  string,
  { label: string; cls: string }
> = {
  PENDING: {
    label: "Menunggu Konfirmasi",
    cls: "bg-[#FEF08A] text-[#111827]",
  },
  PROCESSING: {
    label: "Diproses",
    cls: "bg-[#E0E7FF] text-[#3730A3]",
  },
  SHIPPED: {
    label: "Dikirim",
    cls: "bg-[#D1FAE5] text-[#065F46]",
  },
  COMPLETED: {
    label: "Selesai",
    cls: "bg-[#DCFCE7] text-[#166534]",
  },
  CANCELLED: {
    label: "Dibatalkan",
    cls: "bg-[#FEE2E2] text-[#991B1B]",
  },
};

export const ORDER_STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-[#FEF08A] text-[#111827]",
  PROCESSING: "bg-[#E0E7FF] text-[#3730A3]",
  SHIPPED: "bg-[#D1FAE5] text-[#065F46]",
  COMPLETED: "bg-[#DCFCE7] text-[#166534]",
  CANCELLED: "bg-[#FEE2E2] text-[#991B1B]",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  QRIS: "QRIS Instan (Semua E-Wallet & Bank)",
  VA_BCA: "BCA Virtual Account",
  VA_MANDIRI: "Mandiri Virtual Account",
  VA_BRI: "BRI Virtual Account",
  GOPAY: "GoPay / OVO",
};

export const ADMIN_REJECT_REASONS = [
  "Foto material tidak jelas / buram",
  "Catatan kondisi/cacat belum jujur",
  "Material kotor atau tidak layak olah",
];

export const ADMIN_TAB_META = {
  overview: {
    title: "Ringkasan KPI & Antrean",
    desc: "Pantau kesehatan ekosistem Fabric Loop (7 KPI Pilot) dan antrean mitra atau listing yang perlu ditindaklanjuti hari ini.",
  },
  verifikasi: {
    title: "Verifikasi Mitra (Trust & Safety)",
    desc: "Periksa data usaha Pemasok & Pengrajin. Menyetujui verifikasi (✓) akan menampilkan lencana terpercaya di seluruh katalog & profil publik.",
  },
  moderasi: {
    title: "Moderasi Katalog Material",
    desc: "Pastikan foto jelas dan grade kondisi kain/karya jujur. Listing yang dinonaktifkan otomatis disembunyikan dari katalog Kain Sisa maupun Karya Rework.",
  },
  transaksi: {
    title: "Pengawasan Transaksi & Sengketa",
    desc: "Pantau seluruh pesanan Kain Sisa & Karya Rework. Pembatalan sengketa oleh Admin akan menghentikan pesanan dan mengembalikan stok produk jika sempat terpotong.",
  },
} as const;
