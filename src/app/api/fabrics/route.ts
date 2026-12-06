import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "SUPPLIER") {
      return NextResponse.json(
        { error: "Hanya akun Pemasok yang dapat mengunggah kain sisa." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      title,
      fabricType,
      composition,
      color,
      widthCm,
      weightOrLength,
      unit,
      grade,
      defectNote,
      price,
      stock,
      city,
      imageUrl,
    } = body;

    if (!title || !fabricType || !composition || !color || !price || !stock) {
      return NextResponse.json(
        { error: "Data kain sisa belum lengkap." },
        { status: 400 }
      );
    }

    const created = await prisma.fabricListing.create({
      data: {
        sellerId: sessionUser.id,
        title: String(title).trim(),
        fabricType: String(fabricType),
        composition: String(composition).trim(),
        color: String(color).trim(),
        widthCm: widthCm ? Number(widthCm) : null,
        weightOrLength: String(weightOrLength || "1 kg").trim(),
        unit: unit === "m" ? "m" : "kg",
        grade: String(grade || "Grade A - Export"),
        defectNote: defectNote ? String(defectNote).trim() : null,
        price: Number(price),
        stock: Number(stock),
        city: String(city || sessionUser.city).trim(),
        imageUrl:
          String(imageUrl || "").trim() ||
          "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80",
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ fabric: created }, { status: 201 });
  } catch (err) {
    console.error("Create fabric error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan listing kain sisa." },
      { status: 500 }
    );
  }
}
