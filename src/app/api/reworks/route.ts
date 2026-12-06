import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "ARTISAN") {
      return NextResponse.json(
        { error: "Hanya akun Pengrajin yang dapat mengunggah karya rework." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      title,
      category,
      styleBadge,
      materials,
      size,
      price,
      stock,
      ecoImpactKg,
      description,
      imageUrl,
    } = body;

    if (!title || !materials || !price || !stock) {
      return NextResponse.json(
        { error: "Data karya rework belum lengkap." },
        { status: 400 }
      );
    }

    const created = await prisma.reworkProduct.create({
      data: {
        artisanId: sessionUser.id,
        title: String(title).trim(),
        category: String(category || "Jaket"),
        styleBadge: String(styleBadge || "Artisan"),
        materials: String(materials).trim(),
        size: String(size || "All Size").trim(),
        price: Number(price),
        stock: Number(stock),
        ecoImpactKg: ecoImpactKg ? Number(ecoImpactKg) : 1.5,
        description:
          String(description || "").trim() ||
          "Produk upcycle handmade dari kain sisa pilihan.",
        city: sessionUser.city,
        imageUrl:
          String(imageUrl || "").trim() ||
          "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80",
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ rework: created }, { status: 201 });
  } catch (err) {
    console.error("Create rework error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan karya rework." },
      { status: 500 }
    );
  }
}
