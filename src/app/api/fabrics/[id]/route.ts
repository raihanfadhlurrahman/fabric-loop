import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Harap masuk terlebih dahulu." }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.fabricListing.findUnique({
      where: { id },
      select: { id: true, sellerId: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Listing tidak ditemukan." }, { status: 404 });
    }
    if (existing.sellerId !== sessionUser.id && sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Anda bukan pemilik listing ini." }, { status: 403 });
    }

    const body = await req.json();
    const updated = await prisma.fabricListing.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
        ...(body.fabricType !== undefined ? { fabricType: String(body.fabricType) } : {}),
        ...(body.composition !== undefined ? { composition: String(body.composition).trim() } : {}),
        ...(body.color !== undefined ? { color: String(body.color).trim() } : {}),
        ...(body.grade !== undefined ? { grade: String(body.grade) } : {}),
        ...(body.defectNote !== undefined
          ? { defectNote: body.defectNote ? String(body.defectNote).trim() : null }
          : {}),
        ...(body.price !== undefined ? { price: Number(body.price) } : {}),
        ...(body.unit !== undefined ? { unit: body.unit === "m" ? "m" : "kg" } : {}),
        ...(body.stock !== undefined ? { stock: Math.max(0, Number(body.stock)) } : {}),
        ...(body.city !== undefined ? { city: String(body.city).trim() } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl).trim() } : {}),
        ...(body.status !== undefined
          ? { status: body.status === "INACTIVE" ? "INACTIVE" : "ACTIVE" }
          : {}),
      },
    });

    return NextResponse.json({ fabric: updated });
  } catch (err) {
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
      return NextResponse.json({ error: "Harap masuk terlebih dahulu." }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.fabricListing.findUnique({
      where: { id },
      select: { id: true, sellerId: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Listing tidak ditemukan." }, { status: 404 });
    }
    if (existing.sellerId !== sessionUser.id && sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Anda bukan pemilik listing ini." }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.order.updateMany({
        where: { fabricListingId: id },
        data: { fabricListingId: null },
      });
      await tx.fabricListing.delete({ where: { id } });
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete fabric error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus listing kain." },
      { status: 500 }
    );
  }
}
