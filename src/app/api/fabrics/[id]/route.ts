import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import {
  deleteFabricListing,
  updateFabricListing,
} from "@/services/catalog.service";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { error: "Harap masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const fabric = await updateFabricListing(
      id,
      sessionUser.id,
      sessionUser.role,
      body
    );
    return NextResponse.json({ fabric });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Listing tidak ditemukan." },
        { status: 404 }
      );
    }
    if (msg === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Anda bukan pemilik listing ini." },
        { status: 403 }
      );
    }
    console.error("Update fabric error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui listing kain." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { error: "Harap masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const { id } = await params;
    await deleteFabricListing(id, sessionUser.id, sessionUser.role);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Listing tidak ditemukan." },
        { status: 404 }
      );
    }
    if (msg === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Anda bukan pemilik listing ini." },
        { status: 403 }
      );
    }
    console.error("Delete fabric error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus listing kain." },
      { status: 500 }
    );
  }
}
