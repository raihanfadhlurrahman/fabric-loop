import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function GET() {
  const orders = await prisma.order.findMany({
    include: {
      seller: { select: { name: true, city: true } },
      fabricListing: { select: { title: true, unit: true, imageUrl: true } },
      reworkProduct: { select: { title: true, imageUrl: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return NextResponse.json(orders);
}

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { error: "Silakan masuk atau daftar akun terlebih dahulu untuk memesan." },
        { status: 401 }
      );
    }

    if (sessionUser.role === "ADMIN") {
      return NextResponse.json(
        { error: "Akun Admin tidak diperbolehkan melakukan pemesanan." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      marketplaceType,
      itemId,
      sellerId,
      quantity,
      unitPrice,
      buyerName,
      buyerPhone,
      buyerCity,
      shippingAddress,
      notes,
    } = body;

    if (!marketplaceType || !itemId || !sellerId || !quantity || !unitPrice) {
      return NextResponse.json(
        { error: "Data pesanan tidak lengkap." },
        { status: 400 }
      );
    }

    if (sessionUser.id === sellerId) {
      return NextResponse.json(
        { error: "Tidak dapat memesan produk milik akun sendiri." },
        { status: 400 }
      );
    }

    const qty = Number(quantity);
    if (qty <= 0) {
      return NextResponse.json(
        { error: "Jumlah pesanan harus lebih dari 0." },
        { status: 400 }
      );
    }

    // Validasi stok sebelum mencatat order
    if (marketplaceType === "B2B") {
      const fabric = await prisma.fabricListing.findUnique({
        where: { id: itemId },
        select: { stock: true, status: true },
      });
      if (!fabric || fabric.status !== "ACTIVE" || fabric.stock < qty) {
        return NextResponse.json(
          { error: "Stok kain tidak mencukupi." },
          { status: 400 }
        );
      }
    } else {
      const rework = await prisma.reworkProduct.findUnique({
        where: { id: itemId },
        select: { stock: true, status: true },
      });
      if (!rework || rework.status !== "ACTIVE" || rework.stock < qty) {
        return NextResponse.json(
          { error: "Stok produk tidak mencukupi." },
          { status: 400 }
        );
      }
    }

    const subtotal = qty * Number(unitPrice);
    const platformFee = Math.round(subtotal * 0.05);
    const total = subtotal + platformFee;

    const order = await prisma.order.create({
      data: {
        marketplaceType,
        buyerId: sessionUser.id,
        sellerId,
        fabricListingId: marketplaceType === "B2B" ? itemId : null,
        reworkProductId: marketplaceType === "B2C" ? itemId : null,
        buyerName: buyerName || sessionUser.name,
        buyerPhone: buyerPhone || sessionUser.phone,
        buyerCity: buyerCity || sessionUser.city,
        shippingAddress: shippingAddress || null,
        quantity: qty,
        unitPrice: Number(unitPrice),
        subtotal,
        platformFee,
        total,
        notes: notes || null,
        status: "PENDING",
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json(
      { error: "Gagal mencatat pesanan." },
      { status: 500 }
    );
  }
}
