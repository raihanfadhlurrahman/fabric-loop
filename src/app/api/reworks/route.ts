import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { createReworkProduct } from "@/services/catalog.service";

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
    if (!body.title || !body.materials || !body.price || !body.stock) {
      return NextResponse.json(
        { error: "Data karya rework belum lengkap." },
        { status: 400 }
      );
    }

    const rework = await createReworkProduct(
      sessionUser.id,
      sessionUser.city,
      body
    );
    return NextResponse.json({ rework }, { status: 201 });
  } catch (err) {
    console.error("Create rework error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan karya rework." },
      { status: 500 }
    );
  }
}
