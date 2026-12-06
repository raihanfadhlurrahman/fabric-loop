# FABRIC LOOP — Logika UI, Definisi Page, Komponen & Uji Konsistensi

Dokumen ini memetakan seluruh **page**, **isi halaman**, **komponen beserta fungsi dan target navigasinya**, serta **checklist uji konsistensi** aplikasi **Fabric Loop** berdasarkan implementasi di `src/app/` dan spesifikasi pada [mvp.md](file:///c:/Fabricloop/mvp.md), [user-flows.md](file:///c:/Fabricloop/user-flows.md), serta [ui-ux-guidelines.md](file:///c:/Fabricloop/ui-ux-guidelines.md).

---

## 1. Peta Seluruh Page (App Sitemap)

| Kategori | Route | Nama Page | Status di Kode | Peran Utama |
| :--- | :--- | :--- | :--- | :--- |
| **Core / Publik** | `/` | Home Hub | Sudah ada (`src/app/page.tsx`) | Semua |
| **Marketplace B2B** | `/katalog/kain` | Scrap Fabric Catalog | Sudah ada (`src/app/katalog/kain/page.tsx`) | Pengrajin, Admin |
| **Marketplace B2B** | `/katalog/kain/[id]` | Scrap Fabric Detail | Sudah ada (`src/app/katalog/kain/[id]/page.tsx`) | Pengrajin |
| **Marketplace B2C** | `/katalog/rework` | Reworked Catalog | Sudah ada (`src/app/katalog/rework/page.tsx`) | Konsumen |
| **Marketplace B2C** | `/katalog/rework/[id]` | Reworked Product Detail | Sudah ada (`src/app/katalog/rework/[id]/page.tsx`) | Konsumen |
| **Transaksi** | `/pesanan` | Daftar & Pelacakan Pesanan | Sudah ada (`src/app/pesanan/page.tsx`) | Pembeli & Penjual |
| **Akun & Peran** | `/akun` | Account Hub & Role Overview | Sudah ada (`src/app/akun/page.tsx`) | Semua |
| **Auth** | `/auth/login` & `/auth/register` | Login & Registrasi Multi-Role | *Belum ada (Target MVP)* | Semua |
| **Identity Hub** | `/pengrajin/[id]` | Profil & Portofolio Pengrajin | *Belum ada (Target MVP)* | Konsumen |
| **Dashboard Role** | `/akun/pemasok` | Dashboard Pemasok (B2B) | *Belum ada (Target MVP)* | Pemasok |
| **Dashboard Role** | `/akun/pengrajin` | Dashboard Pengrajin (B2B/B2C) | *Belum ada (Target MVP)* | Pengrajin |
| **Dashboard Role** | `/akun/admin` | Dashboard Admin & KPI Pilot | *Belum ada (Target MVP)* | Admin |

### Diagram Alur Navigasi Utama

```mermaid
flowchart TD
    HOME["/ (Home Hub)"] -->|"Toggle B2B / Search"| KB2B["/katalog/kain"]
    HOME -->|"Toggle B2C / Search"| KB2C["/katalog/rework"]
    HOME -->|"Menu / Profile"| AKUN["/akun"]

    KB2B -->|"Klik ScrapFabricCard"| DB2B["/katalog/kain/[id]"]
    KB2C -->|"Klik ReworkedProductCard"| DB2C["/katalog/rework/[id]"]

    DB2C -->|"Lihat Profil Pengrajin"| ART["/pengrajin/[id]"]
    ART -->|"Klik Karya"| DB2C

    DB2B -->|"Submit InAppOrderBox (POST /api/orders)"| ORD["/pesanan?created=1"]
    DB2C -->|"Submit InAppOrderBox (POST /api/orders)"| ORD

    AKUN -->|"Login / Register"| AUTH["/auth/login & /auth/register"]
    AKUN -->|"Role: SUPPLIER"| DPEM["/akun/pemasok"]
    AKUN -->|"Role: ARTISAN"| DART["/akun/pengrajin"]
    AKUN -->|"Role: ADMIN"| DADM["/akun/admin"]
```

---

## 2. Komponen Navigasi Global (App Shell)

Komponen ini hadir di hampir seluruh halaman untuk menjaga konsistensi orientasi pengguna pada layout PWA mobile-first (`max-w-[480px]`).

### A. `TopAppBar` (`src/components/ui/TopAppBar.tsx`)
* **Fungsi & Tujuan:** Menampilkan identitas halaman, mode pasar yang sedang aktif (via warna latar), dan tombol aksi cepat di bagian atas layar.
* **Varian & Tampilan:**
  * `catalog-b2b`: Latar `#86EFAC` (Mint), sudut bawah membulat `24px`, judul uppercase.
  * `catalog-b2c`: Latar `#FDE047` (Sunflower), sudut bawah membulat `24px`, judul uppercase.
  * `detail`: Latar `#FFFBEB` (Cream) sticky, judul produk/halaman di tengah.
* **Navigasi:**
  * Tombol kiri (ikon `Menu` pada varian katalog) → `/`
  * Tombol kiri (ikon `ArrowLeft` pada varian `detail`) → `router.back()` (kembali ke halaman sebelumnya)
  * Tombol kanan (ikon `UserCheck`) → `/akun`

### B. `BottomNavBar` + Central `CartFAB` (`src/components/ui/BottomNavBar.tsx`)
* **Fungsi & Tujuan:** Navigasi utama 1-ibu-jari (*thumb-friendly*) yang selalu menempel di bawah layar.
* **Varian:** `default` (latar Cream) dan `b2c` (latar Mint), dengan `fabColor` (`mint` | `terracotta`).
* **Navigasi 5 Slot (Kiri ke Kanan):**
  1. `Home` (ikon rumah) → `/`
  2. `Search` (ikon kaca pembesar) → `/katalog/kain`
  3. `CartFAB` (tombol bulat menonjol di tengah + badge `cartCount`) → `/pesanan`
  4. `Orders` (ikon dokumen) → `/pesanan`
  5. `Profile` (ikon user) → `/akun`

---

## 3. Detail Isi, Komponen, Fungsi & Navigasi per Page

### Page 1: `/` — Home Hub
* **File:** `src/app/page.tsx` & `src/components/marketplace/HomeHubClient.tsx`
* **Tujuan:** Pintu masuk utama yang memperkenalkan ekosistem ekonomi sirkular Fabric Loop dan memisahkan jalur **B2B (Kain Sisa)** vs **B2C (Produk Rework)** tanpa memaksa login (*guest browsing*).
* **Isi Halaman (Atas ke Bawah):**
  1. `SplashScreen` (layar pembuka singkat)
  2. Header Mint dengan judul `FABRIC LOOP`, ikon menu, `SearchBarPill`, dan `DualMarketplaceToggle` yang menempel di batas bawah header
  3. `HeroImpactBanner`
  4. Grid highlight konten sesuai mode aktif (`B2C` default menampilkan `ReworkedProductCard`; `B2B` menampilkan `ScrapFabricCard`)
  5. `BottomNavBar` (`fabColor="mint"`)
* **Komponen & Logika Navigasi:**
  * `SearchBarPill`: Input kata kunci pencarian. Saat disubmit → `/katalog/rework?q=<query>` (jika `mode === "B2C"`) atau `/katalog/kain?q=<query>` (jika `mode === "B2B"`).
  * `DualMarketplaceToggle` (`src/components/marketplace/DualMarketplaceToggle.tsx`): Mengubah state `mode` (`"B2B"` | `"B2C"`) secara instan tanpa reload, mengganti feed highlight dan target URL pencarian.
  * `HeroImpactBanner` (`src/components/marketplace/HeroImpactBanner.tsx`): Menampilkan headline dan `EcoImpactBadge` (`totalWasteSavedKg`). Tombol `"See All"` → `/katalog/kain` (B2B) atau `/katalog/rework` (B2C).
  * `ScrapFabricCard` / `ReworkedProductCard`: Klik kartu → `/katalog/kain/[id]` atau `/katalog/rework/[id]`.

---

### Page 2: `/katalog/kain` — Scrap Fabric Catalog (B2B)
* **File:** `src/app/katalog/kain/page.tsx`
* **Tujuan:** Memfasilitasi **Pengrajin** mencari dan menyaring bahan baku kain sisa dari **Pemasok** berdasarkan warna, jenis kain, grade kondisi, dan kota.
* **Isi Halaman:**
  1. `TopAppBar` (`variant="catalog-b2b"`, judul `Scrap Fabric Catalog`)
  2. Baris horizontal `FilterChipRow` (`Semua`, `Indigo Denim`, `Sage Green`, `Katun`, `Linen`, `Grade A - Export`, `Tasikmalaya`, `Jakarta`)
  3. Grid 2 kolom `ScrapFabricCard` (hanya menampilkan `FabricListing` dengan `status = "ACTIVE"`)
  4. `BottomNavBar` (`fabColor="terracotta"`)
* **Komponen & Logika Navigasi:**
  * `FilterChip`: Klik chip → `/katalog/kain?filter=<chip>` (atau `/katalog/kain` untuk `Semua`), memicu filter server-side berdasarkan query `q` & `filter`.
  * `ScrapFabricCard` (`src/components/marketplace/ScrapFabricCard.tsx`): Menampilkan foto 1:1, pill `grade`, judul (maks 2 baris), harga per unit (`Rp .../kg` atau `/m`), dan ikon centang hijau (`isVerified`). Klik kartu → `/katalog/kain/[id]`.

---

### Page 3: `/katalog/kain/[id]` — Scrap Fabric Detail (B2B)
* **File:** `src/app/katalog/kain/[id]/page.tsx`
* **Tujuan:** Menyajikan transparansi material secara jujur (komposisi serat, berat/panjang, grade kondisi, catatan cacat, stok, lokasi pemasok) agar pengrajin dapat menilai kelayakan bahan sebelum memesan.
* **Isi Halaman:**
  1. `TopAppBar` (`variant="detail"`, judul = nama kain)
  2. Foto utama rasio `1:1` + floating pill `grade`
  3. Summary Header (judul, komposisi & ukuran, harga per unit) + `EcoImpactBadge` (`Saves X kg waste`)
  4. Kartu `Specifications` (Jenis Kain, Warna, Lebar, Kondisi/Grade, Catatan Cacat, Lokasi, Stok Tersedia)
  5. Kartu `SupplierIdentityCard` (nama pemasok, kota, badge `Terverifikasi ✓`)
  6. `InAppOrderBox`
  7. `BottomNavBar`
* **Komponen & Logika Navigasi:**
  * `InAppOrderBox` (`src/components/marketplace/InAppOrderBox.tsx`):
    * `QuantityStepper`: Mengatur jumlah pesanan dibatasi `1 .. stock`.
    * Input `buyerName`, `shippingCity`, dan `notes` (catatan negosiasi/pengiriman).
    * Tombol `"Pesan Sekarang"`: Mengirim `POST /api/orders` (`marketplaceType: "B2B"`, `status: "PENDING"`), lalu redirect ke `/pesanan?created=1`. Jika `stock <= 0`, tombol terkunci menjadi `"Stok Habis"`.

---

### Page 4: `/katalog/rework` — Reworked Catalog (B2C)
* **File:** `src/app/katalog/rework/page.tsx`
* **Tujuan:** Etalase produk jadi hasil olahan pengrajin lokal untuk **Konsumen** (jaket, tas, aksesori, patchwork).
* **Isi Halaman:**
  1. `TopAppBar` (`variant="catalog-b2c"`, latar `#FDE047`, judul `Reworked Catalog`)
  2. Baris horizontal `FilterChipRow` kategori B2C (`Semua`, `Jaket`, `Tas & Tote`, `Aksesori`, `Patchwork`)
  3. Grid 2 kolom `ReworkedProductCard` (hanya `status = "ACTIVE"`)
  4. `BottomNavBar` (`variant="b2c"` latar Mint, `fabColor="terracotta"`)
* **Komponen & Logika Navigasi:**
  * `FilterChip`: Klik chip → `/katalog/rework?filter=<chip>`.
  * `ReworkedProductCard` (`src/components/marketplace/ReworkedProductCard.tsx`): Menampilkan foto produk, `ArtisanStyleBadge` (`Artisan`, `Pilihan`, `Playful`, `Visual Badge`), judul produk, atribusi `by <Artisan>`, dan harga. Klik kartu → `/katalog/rework/[id]`.

---

### Page 5: `/katalog/rework/[id]` — Reworked Product Detail (B2C)
* **File:** `src/app/katalog/rework/[id]/page.tsx`
* **Tujuan:** Menjelaskan asal bahan baku upcycle, ukuran, dan identitas pengrajin sebelum konsumen memesan produk rework.
* **Isi Halaman:**
  1. `TopAppBar` (`variant="detail"`, judul = nama produk)
  2. Foto produk + `ArtisanStyleBadge`
  3. Summary Header + `EcoImpactBadge`
  4. Kartu `Specifications` (`Bahan Baku Asal`, `Ukuran`, `Kategori`, `Stok`, `Kota Pengrajin`)
  5. Kartu Identitas Pengrajin (*Artisan Card*)
  6. `InAppOrderBox` + `BottomNavBar`
* **Komponen & Logika Navigasi:**
  * *Artisan Card*: Menampilkan nama pengrajin & kota. Idealnya memiliki tautan `"Lihat Profil"` → `/pengrajin/[id]`.
  * `InAppOrderBox`: Mengirim `POST /api/orders` (`marketplaceType: "B2C"`, `status: "PENDING"`) → redirect ke `/pesanan?created=1`.

---

### Page 6: `/pesanan` — Daftar & Pelacakan Pesanan
* **File:** `src/app/pesanan/page.tsx`
* **Tujuan:** Pusat pelacakan status transaksi B2B & B2C (`PENDING` → `PROCESSING` → `SHIPPED` → `COMPLETED` / `CANCELLED`) agar seluruh transaksi dan komunikasi tercatat di dalam aplikasi.
* **Isi Halaman:**
  1. `TopAppBar` (`variant="detail"`, judul `Daftar Pesanan`)
  2. Banner notifikasi sukses (tampil jika query `?created=1`)
  3. Daftar kartu pesanan (`OrderCard`) atau Empty State
  4. `BottomNavBar`
* **Komponen & Logika Navigasi:**
  * `EmptyState` (jika belum ada pesanan): Tombol `Katalog Kain` → `/katalog/kain`, tombol `Katalog Rework` → `/katalog/rework`.
  * `OrderCard`: Menampilkan badge `B2B`/`B2C`, judul item, kuantitas, total harga, nama penjual & kota, serta `OrderStatusPill` berwarna sesuai status.
  * *Target MVP Lanjutan:* Tombol aksi update status (`PATCH /api/orders/[id]`) bagi penjual/pembeli dan modal ulasan (`POST /api/reviews`) saat status `COMPLETED`.

---

### Page 7: `/akun` — Account Hub & Peran MVP
* **File:** `src/app/akun/page.tsx`
* **Tujuan:** Menampilkan ringkasan metrik ekosistem (*Pilot KPI Snapshot*) dan daftar peran pengguna yang terdaftar di Fabric Loop.
* **Isi Halaman:**
  1. `TopAppBar` (`variant="detail"`, judul `Akun & Peran MVP`)
  2. Kartu `Pilot KPI Snapshot` (3 kolom: jumlah `Listing Kain`, `Produk Rework`, `Order Intent`)
  3. Daftar kartu `Akun Ekosistem (Seed MVP)` menampilkan ikon role, nama, status verifikasi (`✓`), dan kota
  4. `BottomNavBar`
* **Navigasi Target MVP:** Seharusnya menyediakan tombol masuk ke `/auth/login`, `/auth/register`, serta akses cepat ke dashboard role (`/akun/pemasok`, `/akun/pengrajin`, `/akun/admin`).

---

### Page 8–12: Halaman Target MVP (Belum Ada di `src/app/`, Wajib untuk Flow Penuh)

| Route | Tujuan | Isi & Komponen Utama | Navigasi & API |
| :--- | :--- | :--- | :--- |
| **`/auth/login` & `/auth/register`** | Autentikasi pengguna & pemilihan peran | Form email/password, `RoleSelectorCard` (`SUPPLIER`, `ARTISAN`, `CONSUMER`), kota/nama usaha | Submit → Set cookie sesi → redirect ke `/akun/pemasok`, `/akun/pengrajin`, atau `/` |
| **`/pengrajin/[id]`** | *Artisan Identity Hub* (Portofolio Pengrajin) | Bio studio, kota, badge verifikasi, grid semua `ReworkProduct` milik pengrajin | Klik produk → `/katalog/rework/[id]` |
| **`/akun/pemasok`** | Dashboard Pemasok (B2B Seller) | Status `isVerified`, `ListingUploadForm` (kain sisa + grade + catatan cacat), daftar stok kain, daftar order B2B masuk | Submit form → `POST /api/fabrics`; Aksi order → `PATCH /api/orders/[id]` |
| **`/akun/pengrajin`** | Dashboard Pengrajin (Dual Role) | Edit profil toko, `ListingUploadForm` (produk rework + `materials` + `ecoImpactKg` + `StyleBadge`), daftar karya, daftar order B2C masuk | Submit form → `POST /api/reworks`; Aksi order → `PATCH /api/orders/[id]`; Cari bahan → `/katalog/kain` |
| **`/akun/admin`** | Dashboard Admin & KPI Pilot | 7 Metrik KPI Pilot (`mvp.md`), daftar verifikasi pengguna, `AdminModerationTable` (listing kain & rework) | Toggle verifikasi → `isVerified = true`; Moderasi → `status = ACTIVE / INACTIVE` |

---

## 4. Checklist & Temuan Uji Konsistensi App

Gunakan daftar berikut untuk menguji konsistensi antara **UI**, **Navigasi**, **Kode**, dan **Dokumen Spesifikasi**:

1. **Redundansi Navigasi di `BottomNavBar` (`src/components/ui/BottomNavBar.tsx`):**
   * **Temuan:** Tombol tengah `CartFAB` dan tombol ke-4 `Orders` (`FileText`) sama-sama mengarah ke `/pesanan`.
   * **Uji/Perbaikan:** Pastikan peran keduanya dibedakan (misal `CartFAB` mengarah ke keranjang/checkout aktif, atau tampilkan badge jumlah pesanan `PENDING` secara konsisten).
   * **Temuan 2:** Ikon `Search` di `BottomNavBar` selalu mengarah ke `/katalog/kain` (B2B) meskipun pengguna sedang di mode B2C (`/katalog/rework`).
2. **Inkonsistensi Dokumen vs Implementasi In-App Checkout:**
   * **Temuan:** Pada [user-flows.md](file:///c:/Fabricloop/user-flows.md#L43) baris 43 masih tertulis *"memesan via WhatsApp"*, padahal aturan di baris 33, [ui-ux-guidelines.md](file:///c:/Fabricloop/ui-ux-guidelines.md#L15), dan komponen `InAppOrderBox` sudah menerapkan **100% In-App Checkout** (tanpa redirect WhatsApp).
3. **Alur Transisi Status Pesanan Belum Lengkap di UI:**
   * **Temuan:** `POST /api/orders` sudah berjalan untuk membuat pesanan `PENDING`, namun halaman `/pesanan` belum memiliki tombol aksi maupun endpoint `PATCH /api/orders/[id]` untuk memproses transisi `PROCESSING` (potong stok) → `SHIPPED` → `COMPLETED` / `CANCELLED` (kembalikan stok).
4. **Akses Role-Specific Dashboard dari `/akun`:**
   * **Temuan:** Halaman `/akun` saat ini baru menampilkan data *read-only* seed MVP. Belum ada tautan atau proteksi sesi menuju `/auth/login`, `/akun/pemasok`, `/akun/pengrajin`, maupun `/akun/admin`.
5. **Pengujian Alur End-to-End Saat Ini (Yang Sudah Bisa Diuji):**
   * Buka `/` → uji toggle `RECYCLED FABRIC (B2B)` vs `REWORKED PRODUCTS (B2C)` → ketik kata kunci di `SearchBarPill` → verifikasi redirect ke `/katalog/kain?q=...` atau `/katalog/rework?q=...`.
   * Klik salah satu `FilterChip` → verifikasi daftar terfilter.
   * Klik kartu produk → verifikasi halaman detail menampilkan `EcoImpactBadge`, `Specifications`, dan `InAppOrderBox`.
   * Isi `InAppOrderBox` → klik `"Pesan Sekarang"` → verifikasi redirect ke `/pesanan?created=1` dan pesanan baru muncul dengan status `PENDING`.
