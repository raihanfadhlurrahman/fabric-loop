import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import {
  deleteReworkProduct,
  updateReworkProduct,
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
    const rework = await updateReworkProduct(
      id,
      sessionUser.id,
      sessionUser.role,
      body
    );
    return NextResponse.json({ rework });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Karya tidak ditemukan." },
        { status: 404 }
      );
    }
    if (msg === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Anda bukan pemilik karya ini." },
        { status: 403 }
      );
    }
    console.error("Update rework error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui karya rework." },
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
    await deleteReworkProduct(id, sessionUser.id, sessionUser.role);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Karya tidak ditemukan." },
        { status: 404 }
      );
    }
    if (msg === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Anda bukan pemilik karya ini." },
        { status: 403 }
      );
    }
    console.error("Delete rework error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus karya rework." },
      { status: 500 }
    );
  }
}
