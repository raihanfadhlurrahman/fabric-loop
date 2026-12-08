import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { createFabricListing } from "@/services/catalog.service";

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
    if (
      !body.title ||
      !body.fabricType ||
      !body.composition ||
      !body.color ||
      !body.price ||
      !body.stock
    ) {
      return NextResponse.json(
        { error: "Data kain sisa belum lengkap." },
        { status: 400 }
      );
    }

    const fabric = await createFabricListing(
      sessionUser.id,
      sessionUser.city,
      body
    );
    return NextResponse.json({ fabric }, { status: 201 });
  } catch (err) {
    console.error("Create fabric error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan listing kain sisa." },
      { status: 500 }
    );
  }
}
