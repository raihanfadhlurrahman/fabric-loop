import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

const ALLOWED_STATUSES = new Set([
  "PROCESSING",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
]);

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
    const nextStatus = String(body.status ?? "");

    if (!ALLOWED_STATUSES.has(nextStatus)) {
      return NextResponse.json(
        { error: "Status pesanan tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        buyerId: true,
        sellerId: true,
        marketplaceType: true,
        fabricListingId: true,
        reworkProductId: true,
        quantity: true,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    const isSeller = sessionUser.id === existing.sellerId;
    const isBuyer = sessionUser.id === existing.buyerId;
    const isAdmin = sessionUser.role === "ADMIN";

    if (!isSeller && !isBuyer && !isAdmin) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses ke pesanan ini." },
        { status: 403 }
      );
    }

    // Validasi hak transisi per peran
    if ((nextStatus === "PROCESSING" || nextStatus === "SHIPPED") && !isSeller && !isAdmin) {
      return NextResponse.json(
        { error: "Hanya penjual yang dapat memproses atau mengirim pesanan." },
        { status: 403 }
      );
    }

    if (nextStatus === "COMPLETED" && !isBuyer && !isAdmin) {
      return NextResponse.json(
        { error: "Hanya pembeli yang dapat mengonfirmasi penerimaan." },
        { status: 403 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      // PENDING -> PROCESSING: potong stok secara atomik
      if (existing.status === "PENDING" && nextStatus === "PROCESSING") {
        if (existing.marketplaceType === "B2B" && existing.fabricListingId) {
          const fabric = await tx.fabricListing.findUnique({
            where: { id: existing.fabricListingId },
            select: { stock: true },
          });
          if (!fabric || fabric.stock < existing.quantity) {
            throw new Error("Stok kain tidak mencukupi untuk diproses.");
          }
          const newStock = fabric.stock - existing.quantity;
          await tx.fabricListing.update({
            where: { id: existing.fabricListingId },
            data: {
              stock: newStock,
              status: newStock === 0 ? "INACTIVE" : "ACTIVE",
            },
          });
        } else if (
          existing.marketplaceType === "B2C" &&
          existing.reworkProductId
        ) {
          const rework = await tx.reworkProduct.findUnique({
            where: { id: existing.reworkProductId },
            select: { stock: true },
          });
          if (!rework || rework.stock < existing.quantity) {
            throw new Error("Stok karya rework tidak mencukupi untuk diproses.");
          }
          const newStock = rework.stock - existing.quantity;
          await tx.reworkProduct.update({
            where: { id: existing.reworkProductId },
            data: {
              stock: newStock,
              status: newStock === 0 ? "INACTIVE" : "ACTIVE",
            },
          });
        }
      }

      // PROCESSING -> CANCELLED: kembalikan stok secara atomik
      if (existing.status === "PROCESSING" && nextStatus === "CANCELLED") {
        if (existing.marketplaceType === "B2B" && existing.fabricListingId) {
          await tx.fabricListing.update({
            where: { id: existing.fabricListingId },
            data: {
              stock: { increment: existing.quantity },
              status: "ACTIVE",
            },
          });
        } else if (
          existing.marketplaceType === "B2C" &&
          existing.reworkProductId
        ) {
          await tx.reworkProduct.update({
            where: { id: existing.reworkProductId },
            data: {
              stock: { increment: existing.quantity },
              status: "ACTIVE",
            },
          });
        }
      }

      return tx.order.update({
        where: { id },
        data: { status: nextStatus },
        select: { id: true, status: true },
      });
    });

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("Order status update error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memperbarui status pesanan.",
      },
      { status: 400 }
    );
  }
}
