# FABRIC LOOP — UI/UX Visual Guidelines & Component Specification

**Concept:** Eco-Circular Modern & Vibrant (PWA Mobile-First, B2B Textile Waste to B2C Reworked Fashion)  
**Keywords:** `Youthful` · `Upcycled` · `Aesthetic` · `Transparent` · `Circular`  
**Target Platform:** Progressive Web App (Mobile-first `375px–430px`, responsive up to Desktop `1280px`)

---

## 1. Visual Design Principles

1. **Dual-Marketplace Clarity:** Pemasok/Pengrajin (B2B) dan Konsumen (B2C) harus langsung memahami mode pasar yang sedang aktif melalui warna header, *Dual-Marketplace Toggle*, dan struktur kartu.
2. **Radical Material Transparency:** Setiap material kain sisa wajib menampilkan informasi jujur (komposisi serat, berat/ukuran, grade kondisi `A/B/C`, asal kota, dan status verifikasi pemasok) secara ringkas dan mudah dipindai.
3. **Tactile & Neo-Editorial Craft:** Menggabungkan warna bumi yang segar (*Mint, Terracotta, Cream, Indigo*) dengan sudut membulat lembut (`16px–24px`), garis tepi halus (*crisp borders*), dan tipografi ekspresif agar terasa modern, muda, dan dekat dengan dunia fashion/kriya.
4. **Eco-Impact First:** Dampak lingkungan (jumlah kg limbah tekstil yang diselamatkan) ditampilkan sebagai elemen visual yang membanggakan (*Eco-Impact Circular Badge*), bukan sekadar teks kecil.
5. **In-App Transaction & Retention First:** Seluruh alur pemesanan, konfirmasi, dan komunikasi dilakukan **di dalam aplikasi** (*zero external redirect* seperti WhatsApp) agar riwayat transaksi, perlindungan pengguna, dan komisi platform terjaga.

---

## 2. Color System & Semantic Tokens

### 2.1 Core Brand Palette
| Token | Hex | Visual Role | Usage Rules |
| :--- | :--- | :--- | :--- |
| `--color-mint` | `#86EFAC` | Primary Eco-Mint | Header Home & B2B Catalog, Eco-Impact circular badge, active B2C bottom nav background, Home central FAB. |
| `--color-terracotta` | `#FB923C` | Primary Action / B2C Accent | Toggle B2C aktif, tombol `"See All"`, central FAB pada katalog, tombol CTA utama `"Pesan Sekarang"` (atau `#EA580C` saat hover/pressed). |
| `--color-indigo` | `#4338CA` | B2B Authority Accent | Toggle B2B `"RECYCLED FABRIC (B2B)"` aktif, filter chip aktif B2B (`Indigo Denim`), tautan/badge teknis B2B. |
| `--color-cream` | `#FFFBEB` | Primary Canvas | Latar belakang utama seluruh halaman aplikasi, permukaan kartu sekunder, area detail produk. |

### 2.2 Supporting & Neutral Palette
| Token | Hex | Role | Usage Rules |
| :--- | :--- | :--- | :--- |
| `--color-sunflower` | `#FDE047` | B2C Rework Header | Latar belakang header pada halaman `REWORKED CATALOG` (B2C). |
| `--color-sage-soft` | `#D1FAE5` | Subtle Surface | Background search bar di atas header Mint, chip filter tidak aktif bernuansa alam. |
| `--color-surface-white` | `#FFFFFF` | Elevated Card Surface | Latar belakang kartu produk, modal, bottom navigation default, dan input form. |
| `--color-ink` | `#111827` | Primary Text & Border | Teks judul, harga, ikon utama, tombol ikon search, dan outline tipis (`1px–1.5px`) pada badge tertentu. |
| `--color-ink-muted` | `#4B5563` | Secondary Text | Subjudul, nama pengrajin (`by StitchUp`), spesifikasi material, placeholder. |
| `--color-verified` | `#16A34A` | Trust & Verification | Ikon centang hijau (`✓`) di sebelah harga/nama pemasok terverifikasi. |
| `--color-border` | `#E5E7EB` | Hairline Divider | Garis pemisah tipis antar spesifikasi atau border kartu di atas latar `#FFFBEB`. |

### 2.3 Artisanal Badge Palette (B2C Reworked Catalog)
Digunakan khusus untuk badge identitas/gaya pada kartu produk B2C:
- **Artisan / Craft:** `#FBCFE8` (Soft Pink), teks `#111827`
- **Curated / Pilihan:** `#FEF3C7` (Warm Sand), teks `#111827`
- **Playful / Statement:** `#FEF08A` (Soft Yellow), teks `#111827`
- **Visual / Patchwork:** `#E9D5FF` (Soft Lavender), teks `#111827`

### 2.4 Contrast & Accessibility Rules
- Teks di atas `#86EFAC` (Mint), `#FDE047` (Sunflower), `#FB923C` (Terracotta), dan `#FFFBEB` (Cream) **wajib** menggunakan `--color-ink` (`#111827`), kecuali tombol CTA utama `#EA580C`/`#FB923C` dengan teks putih tebal (`font-weight: 700`, `>= 16px`) yang diuji rasio kontrasnya (`>= 4.5:1` atau `>= 3:1` untuk teks besar).
- Teks di atas `#4338CA` (Indigo) **wajib** menggunakan `#FFFFFF`.

---

## 3. Typography System

### 3.1 Font Families
- **Display / Headers:** `Clash Display` (Fallback: `'Space Grotesk', sans-serif`)
  - Digunakan untuk: Brand title (`FABRIC LOOP`), Page Header (`SCRAP FABRIC CATALOG`, `REWORKED CATALOG`, `SCRAP LINEN`), Hero Headline (`Textile Waste to Fashion`), dan nama produk di halaman detail.
- **UI / Body / Data:** `Space Grotesk` (Fallback: `system-ui, sans-serif`)
  - Digunakan untuk: Search input, toggle pills, filter chips, judul kartu produk, harga (`Rp 45.000/kg`), spesifikasi teknis, nama pengrajin, dan tombol aksi.

### 3.2 Type Scale
| Role | Font | Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-hero` | Clash Display | `24px–28px` | `700` (Bold) | `1.15` | `-0.02em` |
| `header-title` | Clash Display | `18px–20px` | `700` (Bold) | `1.2` | `0.02em` (Uppercase untuk katalog) |
| `product-detail-title` | Clash Display | `24px` | `600` (SemiBold) | `1.2` | `-0.01em` |
| `card-title` | Space Grotesk | `14px–15px` | `700` (Bold) | `1.3` | `0` |
| `price-label` | Space Grotesk | `14px` | `700` (Bold) | `1.2` | `-0.01em` (tabular-nums) |
| `body-regular` | Space Grotesk | `14px` | `400–500` | `1.45` | `0` |
| `badge-label` | Space Grotesk | `11px–12px` | `600` (SemiBold) | `1.1` | `0.01em` |
| `micro-toggle` | Space Grotesk | `10px–11px` | `700` (Bold) | `1.1` | `0.03em` (Uppercase) |

---

## 4. Layout, Spacing, Radius & Elevation

- **Base Grid:** `4px` unit scale (`4, 8, 12, 16, 20, 24, 32`).
- **Page Horizontal Padding:** `16px` pada mobile (`< 640px`), `24px` pada tablet/desktop.
- **App Container (PWA):** `max-width: 480px` centered di desktop dengan *subtle shell frame* atau responsif penuh (`max-width: 1200px`) dengan sidebar/top-nav adaptif jika layar lebar.
- **Border Radius:**
  - Pill / Toggle / Search Bar / Chips / Primary CTA: `9999px` (`rounded-full`)
  - Hero Banner & Product Detail Image: `20px–24px`
  - Product Card & Image Thumbnail: `16px`
  - Top Header Bottom Corners (Home & Catalog): `0 0 24px 24px`
- **Elevation & Borders:**
  - Hindari drop-shadow berat yang buram. Gunakan gaya *clean neo-editorial*: border tipis `1px solid #E5E7EB` atau `1.5px solid #111827` pada badge penting, serta shadow halus `0 4px 12px rgba(17, 24, 39, 0.06)` hanya pada *Floating Cart FAB* dan *Bottom Navigation Bar*.

---

## 5. Detailed UI Component Specifications

### 5.1 Navigation & App Shell

#### A. `TopAppBar`
- **Variants:**
  1. `home`: Background `#86EFAC`, rounded bottom `24px`, kiri `FABRIC LOOP` (Clash Display Bold), kanan ikon Hamburger Menu, diikuti `SearchBarPill` dan `DualMarketplaceToggle` yang menempel di bawahnya.
  2. `catalog-b2b`: Background `#86EFAC`, rounded bottom `24px`, kiri ikon Menu, tengah `SCRAP FABRIC CATALOG` (uppercase), kanan ikon Verified/Profile.
  3. `catalog-b2c`: Background `#FDE047`, rounded bottom `24px`, kiri ikon Menu, tengah `REWORKED CATALOG` (uppercase), kanan ikon Artisan/Profile.
  4. `detail`: Background `#FFFBEB` (tanpa rounded block), kiri tombol Back (`←`), tengah judul produk uppercase (misal `SCRAP LINEN`), kanan ikon Profile/Store.
- **Height:** `56px` (compact) hingga `140px` (untuk `home` yang memuat search bar).

#### B. `BottomNavBar` + Central `CartFAB`
- **Struktur:** 4 item navigasi sejajar horizontal + 1 tombol *Floating Action Button* (FAB) melingkar di tengah yang sedikit menonjol ke atas (`-16px` offset).
- **Nav Items (MVP):**
  1. `Home` (ikon rumah)
  2. `Explore / Search` (ikon kaca pembesar)
  3. *(Slot tengah untuk Cart/Order FAB)*
  4. `Orders / Activity` (ikon dokumen/list pesanan)
  5. `Profile / Dashboard` (ikon user; mengarah ke dashboard Pemasok/Pengrajin/Konsumen/Admin sesuai role)
- **Surface Variants:**
  - Default (`Home`, `B2B Catalog`, `Detail`): Background `#FFFBEB` / `#FFFFFF` dengan border atas `1px solid #E5E7EB`.
  - `B2C Reworked Catalog`: Background `#86EFAC` (Mint).
- **Central `CartFAB`:**
  - Ukuran `52px × 52px`, `rounded-full`, border `3px solid #FFFBEB`, ikon keranjang belanja (`#111827`).
  - Warna fill: `#86EFAC` pada halaman Home; `#FB923C` pada halaman Katalog B2B & B2C.
  - Menampilkan badge angka merah/ink kecil jika ada item di keranjang/permintaan aktif.

---

### 5.2 Discovery & Dual-Marketplace Controls

#### C. `DualMarketplaceToggle`
- **Fungsi:** Saklar utama di Home untuk berpindah cepat antara marketplace B2B dan B2C.
- **Anatomi:** Kontainer pill horizontal (`rounded-full`, padding `4px`, background `#FFFFFF` atau border `1.5px solid #111827`) berisi 2 segmen:
  - Kiri: `RECYCLED FABRIC (B2B)` — saat aktif: fill `#4338CA`, teks `#FFFFFF`.
  - Kanan: `REWORKED PRODUCTS (B2C)` — saat aktif: fill `#FB923C`, teks `#111827` atau `#FFFFFF`.
- **Behavior:** Klik langsung memfilter/mengarahkan ke katalog atau mengubah konten Home feed secara instan.

#### D. `SearchBarPill`
- **Anatomi:** Pill `rounded-full`, tinggi `44px`, background `#ECFDF5` / `rgba(255,255,255,0.65)`, teks input `Space Grotesk 14px`.
- **Placeholder:** `"Cari kain sisa, warna, atau produk rework..."`
- **Trailing Action:** Tombol lingkaran `36px × 36px` berwarna `#1F2937` dengan ikon search putih.

#### E. `FilterChipRow`
- **Fungsi:** Filter cepat horizontal-scroll di bawah header katalog.
- **Chips B2B:** Kategori/Warna/Grade (`Semua`, `Indigo Denim`, `Sage Green`, `Katun`, `Grade A`, `Tasikmalaya`, `Yogyakarta`).
- **Chips B2C:** Kategori produk (`Semua`, `Jaket`, `Tas & Tote`, `Aksesori`, `Patchwork`).
- **States:**
  - `active`: Fill `#4338CA` (B2B) atau `#111827` (B2C), teks `#FFFFFF`.
  - `inactive`: Fill `#D1FAE5` atau `#FFFFFF` dengan border `1px solid #111827/20`, teks `#111827`.

#### F. `ModeToggleSwitch` (B2C Header Sub-bar)
- **Anatomi:** Baris ringkas berisi label `"B2C / Rework"`, toggle switch pill (`#16A34A` / `#86EFAC` saat aktif), dan badge/chip `"Rework"`. Memudahkan pengguna memfilter produk *ready-to-wear* vs *custom rework*.

---

### 5.3 Cards, Badges & Eco-Impact

#### G. `HeroImpactBanner`
- **Anatomi:** Kartu `rounded-[20px]`, latar `#FEF9C3` / `#FFFBEB` dengan ilustrasi/foto kolase tekstil di sisi kanan.
- **Konten Kiri:**
  - Headline: `"Textile Waste to Fashion"` (Clash Display Bold, `22px`).
  - CTA Pill: `"See All"` (fill `#FB923C`, `rounded-full`, teks `#111827` Bold `12px`).
- **Konten Kanan:** `EcoImpactBadge` ukuran besar (`76px × 76px`).
- **Footer:** Pagination dots (`4` titik; titik aktif memanjang atau berwarna `#111827`).

#### H. `EcoImpactBadge`
- **Fungsi:** Menampilkan metrik keberlanjutan secara ikonik.
- **Anatomi:** Lingkaran penuh (`rounded-full`), fill `#86EFAC`, border `1.5px solid #111827`.
- **Teks:**
  - Micro label atas: `"Eco-Impact"` (`10px`, bold)
  - Angka utama: `"1,240 kg"` atau `"Saves 3.4kg"` (`13px–14px`, bold)
  - Sub-label bawah: `"waste saved!"` (`10px`)
- **Sizes:** `md` (`68px`, untuk Detail Produk) dan `lg` (`78px`, untuk Hero Banner).

#### I. `CategoryEntryCard` (Home 2-Column Grid)
- **Anatomi:** Kartu `rounded-[16px]`, gambar rasio `4:3` di atas, label judul di bawah (`Recycled Fabric` / `Reworked Products`, Space Grotesk Bold `14px`).

#### J. `ScrapFabricCard` (B2B Catalog Grid)
- **Layout:** Grid 2 kolom di mobile (`gap: 12px`), 3–4 kolom di tablet/desktop.
- **Anatomi:**
  1. **Thumbnail:** Rasio `1:1`, `rounded-[16px]`, `object-cover`.
  2. **Top Floating Pill (`GradeConditionPill`):** Posisi `top: 8px, left: 8px`. Contoh: `Grade A - Export`, `Natural Dye`, `Grade B`. Background `#FEF3C7` / `#E5E7EB` dengan border `1px solid #111827`.
  3. **Title:** Maksimal 2 baris (`line-clamp-2`), contoh: `Export Denim Scraps`.
  4. **Meta Row:** Harga per unit di kiri (`Rp 45.000/kg`, bold) + `VerifiedSupplierCheck` (`✓` hijau) di kanan.
  5. **Sub-meta (Opsional/Hover):** Kota asal (misal `Tasikmalaya · Stok 25 kg`).

#### K. `ReworkedProductCard` (B2C Catalog Grid)
- **Layout:** Grid 2 kolom di mobile (`gap: 12px`).
- **Anatomi:**
  1. **Thumbnail:** Rasio `1:1` atau `4:5`, `rounded-[16px]`.
  2. **Top-Center Floating Pill (`ArtisanStyleBadge`):** Posisi `top: 8px`, centered. Warna sesuai kategori (`Artisan` pink, `Playful` kuning, `Visual Badge` lavender).
  3. **Title:** Maksimal 2 baris, contoh: `Reworked Denim Jacket`.
  4. **Attribution:** `by StitchUp` (`12px`, `--color-ink-muted`, dapat diklik menuju profil pengrajin).
  5. **Price:** `Rp 285.000` (ditampilkan ringkas di bawah attribution).

---

### 5.4 Product & Supplier Detail Components

#### L. `ProductDetailView`
1. **`ProductHeroImage`:** Rasio `1:1` (max-height `360px`), `rounded-[20px]`, dengan indikator kondisi/foto tambahan jika lebih dari 1.
2. **`ProductSummaryHeader`:**
   - Kiri: Nama produk (`Clash Display 24px`), ringkasan material (`"80% Cotton, 1.5kg"`), harga (`Rp 45.000/kg` atau `Rp 285.000`).
   - Kanan: `EcoImpactBadge` (`Saves 3.4kg waste`).
3. **`SpecificationsList`:**
   - Daftar key-value bersih dengan pemisah `#E5E7EB`:
     - *B2B:* Jenis Kain, Komposisi Serat, Warna, Lebar/Panjang/Berat, Kondisi/Grade (`A/B/C`), Catatan Cacat (jika ada), Lokasi Asal (`Tasikmalaya`), Stok Tersedia.
     - *B2C:* Bahan Baku Asal, Ukuran (`S/M/L` atau dimensi), Pengrajin (`by StitchUp`), Stok, Lokasi Pengiriman (`Yogyakarta`).
4. **`SupplierIdentityCard`:**
   - Avatar inisial/toko, Nama Pemasok/Pengrajin, Kota, Badge `Terverifikasi ✓`, dan tombol `"Lihat Profil"`.
5. **`QuantityStepper`:**
   - Kontrol `- [ jumlah ] +` dalam kontainer pill (`border: 1px solid #E5E7EB`, `rounded-full`), dibatasi `1 .. stok`.
6. **`InAppOrderCTA` & `InAppCheckoutModal`:**
   - Tombol `full-width`, tinggi `50px`, `rounded-full`, fill `#EA580C` / `#FB923C`, teks `#FFFFFF` Bold `15px`: `"Pesan Sekarang"` (dengan ikon tas/keranjang belanja).
   - **Behavior In-App:** Membuka sheet/modal konfirmasi pesanan di dalam aplikasi (input nama, alamat/kota pengiriman, catatan, dan ringkasan subtotal), menyimpan pesanan ke database (`POST /api/orders`), lalu mengarahkan pengguna langsung ke halaman `/pesanan` untuk melacak status dan berkomunikasi di dalam aplikasi.

---

### 5.5 MVP Role-Specific & Operations Components (Sesuai Ruang Lingkup `mvp.md`)

Agar seluruh target hasil MVP di [mvp.md](file:///c:/Fabricloop/mvp.md) terpenuhi tanpa merusak estetika UI:
1. **`RoleSelectorCard` (Auth / Register):**
   - Pilihan role eksplisit saat daftar: `Pemasok (Pabrik/Konveksi)`, `Pengrajin (Rework/UMKM)`, `Pembeli (Konsumen)`.
   - Menggunakan kartu radio bergaya cream/mint dengan ikon jelas dan border `#4338CA` saat dipilih.
2. **`ListingUploadForm` (Pemasok & Pengrajin):**
   - Form bertahap/ringkas dengan gaya input `rounded-[12px]`, border `#E5E7EB`, focus ring `#4338CA`:
     - *Upload Kain Sisa (B2B):* Foto, Jenis Kain, Komposisi, Warna, Lebar/Berat, Kondisi (`Grade A/B/C`), Harga/kg atau meter, Stok, Kota.
     - *Upload Produk Rework (B2C):* Foto, Nama Produk, Kategori, Bahan Asal, Ukuran, Harga, Stok, Deskripsi.
3. **`OrderStatusPill`:**
   - `Menunggu Konfirmasi` (Kuning `#FEF08A`), `Diproses` (Indigo muda `#E0E7FF`), `Dikirim` (Mint `#D1FAE5`), `Selesai` (Hijau `#DCFCE7`), `Dibatalkan` (Merah muda `#FEE2E2`).
4. **`AdminModerationTable` (Admin Dashboard):**
   - Tampilan tabel/kartu bersih untuk menyetujui/menonaktifkan listing kain/produk, memverifikasi akun pemasok (`✓`), dan memantau metrik pilot (jumlah pemasok aktif, listing kain, volume kg terjual, GMV).

---

## 6. Copywriting & Data Formatting Rules

- **Mata Uang:** Selalu gunakan format Rupiah Indonesia dengan titik pemisah ribuan dan satuan unit yang jelas untuk B2B: `Rp 45.000/kg` atau `Rp 18.000/m`. Untuk B2C: `Rp 285.000`.
- **Kejujuran Material:** Jika ada cacat minor pada kain sisa, tampilkan secara transparan pada bagian *Specifications* (misal: `"Catatan: Sisa potongan ujung gulungan, bersih, tidak ada noda"`).
- **Bahasa UI:** Konsisten menggunakan bahasa yang ramah dan mudah dipahami pelaku tekstil lokal (Indonesia sebagai bahasa utama, dengan istilah teknis/fashion yang natural seperti `Grade A - Export`, `Reworked`, `Eco-Impact`).
