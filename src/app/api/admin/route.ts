import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function PATCH(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser || sessionUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Akses ditolak. Khusus Admin." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { action } = body as { action?: string };

    if (action === "toggleVerify") {
      const { userId, isVerified } = body as {
        userId?: string;
        isVerified?: boolean;
      };
      if (!userId || typeof isVerified !== "boolean") {
        return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
      }
      const updated = await prisma.user.update({
        where: { id: userId },
        data: { isVerified },
        select: { id: true, name: true, isVerified: true },
      });
      return NextResponse.json({ user: updated });
    }

    if (action === "setListingStatus") {
      const { listingId, listingType, status } = body as {
        listingId?: string;
        listingType?: "B2B" | "B2C";
        status?: "ACTIVE" | "INACTIVE";
      };
      if (
        !listingId ||
        (listingType !== "B2B" && listingType !== "B2C") ||
        (status !== "ACTIVE" && status !== "INACTIVE")
      ) {
        return NextResponse.json({ error: "Data moderasi tidak valid." }, { status: 400 });
      }

      if (listingType === "B2B") {
        const updated = await prisma.fabricListing.update({
          where: { id: listingId },
          data: { status },
          select: { id: true, status: true },
        });
        return NextResponse.json({ listing: updated });
      } else {
        const updated = await prisma.reworkProduct.update({
          where: { id: listingId },
          data: { status },
          select: { id: true, status: true },
        });
        return NextResponse.json({ listing: updated });
      }
    }

    if (action === "cancelOrder") {
      const { orderId } = body as { orderId?: string };
      if (!orderId) {
        return NextResponse.json({ error: "ID pesanan tidak valid." }, { status: 400 });
      }

      const existing = await prisma.order.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          status: true,
          marketplaceType: true,
          fabricListingId: true,
          reworkProductId: true,
          quantity: true,
        },
      });

      if (!existing) {
        return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
      }

      const updated = await prisma.$transaction(async (tx) => {
        // Jika sebelumnya sudah memotong stok (PROCESSING), kembalikan stoknya
        if (existing.status === "PROCESSING") {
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
          where: { id: orderId },
          data: { status: "CANCELLED" },
          select: { id: true, status: true },
        });
      });

      return NextResponse.json({ order: updated });
    }

    if (action === "deleteUser") {
      const { userId } = body as { userId?: string };
      if (!userId) {
        return NextResponse.json({ error: "ID akun tidak valid." }, { status: 400 });
      }
      if (userId === sessionUser.id) {
        return NextResponse.json(
          { error: "Tidak dapat menghapus akun Admin sendiri." },
          { status: 400 }
        );
      }

      const target = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true, name: true },
      });
      if (!target) {
        return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
      }
      if (target.role === "ADMIN") {
        return NextResponse.json(
          { error: "Akun Admin tidak dapat dihapus." },
          { status: 403 }
        );
      }

      await prisma.$transaction(async (tx) => {
        await tx.review.deleteMany({ where: { reviewerId: userId } });
        await tx.order.deleteMany({
          where: { OR: [{ buyerId: userId }, { sellerId: userId }] },
        });
        await tx.user.delete({ where: { id: userId } });
      });

      return NextResponse.json({ ok: true, deletedName: target.name });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err) {
    console.error("Admin API error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan Admin ke database." },
      { status: 500 }
    );
  }
}
