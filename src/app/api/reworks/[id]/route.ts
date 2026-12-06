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
    const existing = await prisma.reworkProduct.findUnique({
      where: { id },
      select: { id: true, artisanId: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
    }
    if (existing.artisanId !== sessionUser.id && sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Anda bukan pemilik karya ini." }, { status: 403 });
    }

    const body = await req.json();
    const updated = await prisma.reworkProduct.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
        ...(body.category !== undefined ? { category: String(body.category) } : {}),
        ...(body.styleBadge !== undefined ? { styleBadge: String(body.styleBadge) } : {}),
        ...(body.materials !== undefined ? { materials: String(body.materials).trim() } : {}),
        ...(body.size !== undefined ? { size: String(body.size).trim() } : {}),
        ...(body.price !== undefined ? { price: Number(body.price) } : {}),
        ...(body.stock !== undefined ? { stock: Math.max(0, Number(body.stock)) } : {}),
        ...(body.ecoImpactKg !== undefined ? { ecoImpactKg: Number(body.ecoImpactKg) } : {}),
        ...(body.description !== undefined ? { description: String(body.description).trim() } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl).trim() } : {}),
        ...(body.status !== undefined
          ? { status: body.status === "INACTIVE" ? "INACTIVE" : "ACTIVE" }
          : {}),
      },
    });

    return NextResponse.json({ rework: updated });
  } catch (err) {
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
      return NextResponse.json({ error: "Harap masuk terlebih dahulu." }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.reworkProduct.findUnique({
      where: { id },
      select: { id: true, artisanId: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Karya tidak ditemukan." }, { status: 404 });
    }
    if (existing.artisanId !== sessionUser.id && sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Anda bukan pemilik karya ini." }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.order.updateMany({
        where: { reworkProductId: id },
        data: { reworkProductId: null },
      });
      await tx.reworkProduct.delete({ where: { id } });
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete rework error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus karya rework." },
      { status: 500 }
    );
  }
}
