import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("fabricloop123", 10);

  // 1. Seed Users (Supplier, Artisan, Consumer, Admin)
  const supplierTasik = await prisma.user.upsert({
    where: { email: "supplier.tasik@fabricloop.id" },
    update: {},
    create: {
      name: "CV Sinar Tekstil Tasik",
      email: "supplier.tasik@fabricloop.id",
      passwordHash,
      role: "SUPPLIER",
      phone: "6281234567890",
      city: "Tasikmalaya",
      isVerified: true,
      bio: "Pemasok kain sisa ekspor katun, denim, dan linen layak pakai dari konveksi Tasikmalaya.",
    },
  });

  const supplierJkt = await prisma.user.upsert({
    where: { email: "garmen.jakarta@fabricloop.id" },
    update: {},
    create: {
      name: "PT Karya Garmen Nusantara",
      email: "garmen.jakarta@fabricloop.id",
      passwordHash,
      role: "SUPPLIER",
      phone: "6281298765432",
      city: "Jakarta",
      isVerified: true,
      bio: "Menyalurkan sisa gulungan kain berkualitas grade A dan B dari produksi garmen Jakarta.",
    },
  });

  const artisanYogya = await prisma.user.upsert({
    where: { email: "stitchup@fabricloop.id" },
    update: {},
    create: {
      name: "StitchUp Studio",
      email: "stitchup@fabricloop.id",
      passwordHash,
      role: "ARTISAN",
      phone: "6285611223344",
      city: "Yogyakarta",
      isVerified: true,
      bio: "Studio rework & upcycling fashion asal Yogyakarta yang mengolah denim dan perca menjadi jaket dan tas unik.",
    },
  });

  const consumerJkt = await prisma.user.upsert({
    where: { email: "konsumen@fabricloop.id" },
    update: {},
    create: {
      name: "Rina Lestari",
      email: "konsumen@fabricloop.id",
      passwordHash,
      role: "CONSUMER",
      phone: "6287712345678",
      city: "Jakarta",
      isVerified: false,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@fabricloop.id" },
    update: {},
    create: {
      name: "Admin Fabric Loop",
      email: "admin@fabricloop.id",
      passwordHash,
      role: "ADMIN",
      phone: "6281100001111",
      city: "Jakarta",
      isVerified: true,
    },
  });

  // 2. Seed B2B Scrap Fabric Listings
  const existingFabrics = await prisma.fabricListing.count();
  if (existingFabrics === 0) {
    await prisma.fabricListing.createMany({
      data: [
        {
          sellerId: supplierTasik.id,
          title: "Export Denim Scraps",
          fabricType: "Denim",
          composition: "98% Cotton, 2% Elastane",
          color: "Indigo Denim",
          widthCm: 145,
          weightOrLength: "2.5kg / bundle",
          unit: "kg",
          grade: "Grade A - Export",
          defectNote: "Potongan bersih ujung roll, tanpa noda atau sobek.",
          price: 45000,
          stock: 40,
          ecoImpactKg: 4.2,
          imageUrl: "/images/products/fabric-denim.jpg",
          city: "Tasikmalaya",
          status: "ACTIVE",
        },
        {
          sellerId: supplierTasik.id,
          title: "Terracotta Cotton Rolls",
          fabricType: "Katun",
          composition: "100% Combed Cotton",
          color: "Terracotta",
          widthCm: 150,
          weightOrLength: "1.8kg / roll",
          unit: "kg",
          grade: "Natural Dye",
          defectNote: "Sisa produksi gamis, panjang variasi 1.5m–3m.",
          price: 45000,
          stock: 28,
          ecoImpactKg: 3.1,
          imageUrl: "/images/products/fabric-terracotta.jpg",
          city: "Tasikmalaya",
          status: "ACTIVE",
        },
        {
          sellerId: supplierJkt.id,
          title: "Scrap Linen",
          fabricType: "Linen",
          composition: "80% Cotton, 20% Linen",
          color: "Cream",
          widthCm: 140,
          weightOrLength: "1.5kg",
          unit: "kg",
          grade: "Grade A - Export",
          defectNote: "Serat alami halus, cocok untuk kemeja & tote bag.",
          price: 52000,
          stock: 18,
          ecoImpactKg: 3.4,
          imageUrl: "/images/products/fabric-linen.jpg",
          city: "Jakarta",
          status: "ACTIVE",
        },
        {
          sellerId: supplierJkt.id,
          title: "Sage Green Cotton Twill",
          fabricType: "Katun",
          composition: "100% Cotton Twill",
          color: "Sage Green",
          widthCm: 150,
          weightOrLength: "2.0kg / bundle",
          unit: "kg",
          grade: "Natural Dye",
          defectNote: "Sisa potong celana chino, kondisi sangat baik.",
          price: 38000,
          stock: 35,
          ecoImpactKg: 2.8,
          imageUrl: "/images/products/fabric-sage.jpg",
          city: "Jakarta",
          status: "ACTIVE",
        },
      ],
    });
  }

  // 3. Seed B2C Reworked Products
  const existingReworks = await prisma.reworkProduct.count();
  if (existingReworks === 0) {
    await prisma.reworkProduct.createMany({
      data: [
        {
          artisanId: artisanYogya.id,
          title: "Reworked Denim Jacket",
          category: "Jaket",
          styleBadge: "Artisan",
          description: "Jaket denim patchwork hasil olahan kain sisa ekspor Tasikmalaya. Setiap potongannya unik dan tidak diproduksi massal.",
          materials: "Upcycled Export Denim & Katun Perca",
          size: "All Size (Fit M–L)",
          price: 345000,
          stock: 4,
          ecoImpactKg: 2.9,
          imageUrl: "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=800&q=80",
          city: "Yogyakarta",
          isRework: true,
          status: "ACTIVE",
        },
        {
          artisanId: artisanYogya.id,
          title: "Upcycled Tote Bag",
          category: "Tas & Tote",
          styleBadge: "Pilihan",
          description: "Tote bag kokoh dari gabungan perca denim indigo dan kanvas sisa konveksi dengan saku dalam.",
          materials: "Indigo Denim Scraps & Kanvas Katun",
          size: "38cm x 42cm",
          price: 165000,
          stock: 12,
          ecoImpactKg: 1.4,
          imageUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
          city: "Yogyakarta",
          isRework: true,
          status: "ACTIVE",
        },
        {
          artisanId: artisanYogya.id,
          title: "Patchwork Sling Tote",
          category: "Tas & Tote",
          styleBadge: "Playful",
          description: "Tas selempang penuh warna dari kain sisa rayon dan katun bermotif ceria.",
          materials: "Sisa Katun & Rayon Motif",
          size: "34cm x 36cm",
          price: 145000,
          stock: 8,
          ecoImpactKg: 1.1,
          imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
          city: "Yogyakarta",
          isRework: true,
          status: "ACTIVE",
        },
        {
          artisanId: artisanYogya.id,
          title: "Boro Fabric Pouch Set",
          category: "Aksesori",
          styleBadge: "Visual Badge",
          description: "Set pouch serbaguna dengan teknik jahit boro menggunakan sisa linen dan denim.",
          materials: "Scrap Linen & Denim",
          size: "22cm x 15cm",
          price: 95000,
          stock: 15,
          ecoImpactKg: 0.8,
          imageUrl: "/images/products/rework-craft-set.jpg",
          city: "Yogyakarta",
          isRework: true,
          status: "ACTIVE",
        },
        {
          artisanId: artisanYogya.id,
          title: "Kemeja Patchwork Abstrak (1-of-1)",
          category: "Pakaian",
          styleBadge: "Artisan",
          description: "Kemeja camp-collar edisi tunggal dengan motif patchwork abstrak dari potongan sisa katun, linen, dan denim pilihan.",
          materials: "Perca Katun, Linen Cream & Indigo Denim",
          size: "L (Unisex)",
          price: 295000,
          stock: 1,
          ecoImpactKg: 1.9,
          imageUrl: "/images/products/rework-abstract-shirt.jpg",
          city: "Yogyakarta",
          isRework: true,
          status: "ACTIVE",
        },
      ],
    });
  }

  // 4. Seed Sample Orders & Review (untuk uji /pesanan & KPI)
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const sampleFabric = await prisma.fabricListing.findFirst({
      where: { sellerId: supplierTasik.id },
    });
    const sampleRework = await prisma.reworkProduct.findFirst({
      where: { artisanId: artisanYogya.id },
    });

    if (sampleFabric) {
      const subtotalB2B = sampleFabric.price * 4;
      const feeB2B = Math.round(subtotalB2B * 0.05);
      const b2bOrder = await prisma.order.create({
        data: {
          buyerId: artisanYogya.id,
          sellerId: supplierTasik.id,
          marketplaceType: "B2B",
          fabricListingId: sampleFabric.id,
          buyerName: artisanYogya.name,
          buyerPhone: artisanYogya.phone,
          buyerCity: artisanYogya.city,
          shippingAddress: "Jl. Prawirotaman No. 18, Yogyakarta",
          quantity: 4,
          unitPrice: sampleFabric.price,
          subtotal: subtotalB2B,
          platformFee: feeB2B,
          shippingFee: 25000,
          total: subtotalB2B + feeB2B + 25000,
          status: "COMPLETED",
          trackingNumber: "JNE-FL-882190",
          notes: "Mohon dipacking rapi agar tidak lembab saat pengiriman.",
        },
      });

      await prisma.review.create({
        data: {
          orderId: b2bOrder.id,
          reviewerId: artisanYogya.id,
          rating: 5,
          comment: "Kain denim sisa ekspor bersih dan sesuai deskripsi Grade A!",
        },
      });
    }

    if (sampleRework) {
      const subtotalB2C = sampleRework.price * 1;
      const feeB2C = Math.round(subtotalB2C * 0.05);
      await prisma.order.create({
        data: {
          buyerId: consumerJkt.id,
          sellerId: artisanYogya.id,
          marketplaceType: "B2C",
          reworkProductId: sampleRework.id,
          buyerName: consumerJkt.name,
          buyerPhone: consumerJkt.phone,
          buyerCity: consumerJkt.city,
          shippingAddress: "Jl. Kemang Raya No. 45, Jakarta Selatan",
          quantity: 1,
          unitPrice: sampleRework.price,
          subtotal: subtotalB2C,
          platformFee: feeB2C,
          shippingFee: 18000,
          total: subtotalB2C + feeB2C + 18000,
          status: "PROCESSING",
          notes: "Tolong sertakan kartu cerita material rework-nya ya.",
        },
      });
    }
  }

  console.log("Seed Fabric Loop selesai.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
