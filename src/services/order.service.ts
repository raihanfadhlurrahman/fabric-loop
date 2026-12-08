import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/session";
import type { OrderCardItem, PaymentOrderSummary } from "@/types";

export async function getOrdersForUser(
  sessionUser: SessionUser
): Promise<OrderCardItem[]> {
  const whereClause =
    sessionUser.role === "ADMIN"
      ? {}
      : {
          OR: [{ buyerId: sessionUser.id }, { sellerId: sessionUser.id }],
        };

  const orders = await prisma.order.findMany({
    where: whereClause,
    include: {
      seller: { select: { id: true, name: true, city: true } },
      fabricListing: { select: { title: true, unit: true } },
      reworkProduct: { select: { title: true } },
      reviews: {
        where: { reviewerId: sessionUser.id },
        select: { rating: true },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return orders.map((order) => ({
    id: order.id,
    marketplaceType: order.marketplaceType,
    title:
      order.fabricListing?.title ??
      order.reworkProduct?.title ??
      "Item Fabric Loop",
    unit: order.fabricListing?.unit ?? "pcs",
    sellerId: order.seller.id,
    sellerName: order.seller.name,
    sellerCity: order.seller.city,
    buyerId: order.buyerId,
    quantity: order.quantity,
    total: order.total,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    notes: order.notes,
    existingRating: order.reviews[0]?.rating ?? null,
  }));
}

export async function getOrderForPayment(
  orderId: string
): Promise<{ buyerId: string | null; summary: PaymentOrderSummary } | null> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      seller: { select: { name: true } },
      fabricListing: { select: { title: true, unit: true } },
      reworkProduct: { select: { title: true } },
    },
  });

  if (!order) return null;

  return {
    buyerId: order.buyerId,
    summary: {
      id: order.id,
      itemTitle:
        order.fabricListing?.title ??
        order.reworkProduct?.title ??
        "Item Fabric Loop",
      sellerName: order.seller.name,
      quantity: order.quantity,
      unit: order.fabricListing?.unit ?? "pcs",
      subtotal: order.subtotal,
      platformFee: order.platformFee,
      total: order.total,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod ?? "QRIS",
      paymentRef:
        order.paymentRef ?? `FL-INV-${order.id.slice(-6).toUpperCase()}`,
      paidAt: order.paidAt ? order.paidAt.toISOString() : null,
    },
  };
}

export async function createOrderInDb(
  sessionUser: SessionUser,
  body: Record<string, unknown>
) {
  const marketplaceType = String(body.marketplaceType);
  const itemId = String(body.itemId);
  const sellerId = String(body.sellerId);
  const qty = Number(body.quantity);
  const unitPrice = Number(body.unitPrice);

  if (marketplaceType === "B2B") {
    const fabric = await prisma.fabricListing.findUnique({
      where: { id: itemId },
      select: { stock: true, status: true },
    });
    if (!fabric || fabric.status !== "ACTIVE" || fabric.stock < qty) {
      throw new Error("Stok kain tidak mencukupi.");
    }
  } else {
    const rework = await prisma.reworkProduct.findUnique({
      where: { id: itemId },
      select: { stock: true, status: true },
    });
    if (!rework || rework.status !== "ACTIVE" || rework.stock < qty) {
      throw new Error("Stok produk tidak mencukupi.");
    }
  }

  const subtotal = qty * unitPrice;
  const platformFee = Math.round(subtotal * 0.05);
  const total = subtotal + platformFee;
  const invoiceCode = `FL-INV-${Date.now().toString().slice(-6)}`;

  return prisma.order.create({
    data: {
      marketplaceType,
      buyerId: sessionUser.id,
      sellerId,
      fabricListingId: marketplaceType === "B2B" ? itemId : null,
      reworkProductId: marketplaceType === "B2C" ? itemId : null,
      buyerName: String(body.buyerName || sessionUser.name),
      buyerPhone: String(body.buyerPhone || sessionUser.phone),
      buyerCity: String(body.buyerCity || sessionUser.city),
      shippingAddress: body.shippingAddress
        ? String(body.shippingAddress)
        : null,
      quantity: qty,
      unitPrice,
      subtotal,
      platformFee,
      total,
      notes: body.notes ? String(body.notes) : null,
      status: "PENDING",
      paymentStatus: "UNPAID",
      paymentMethod: String(body.paymentMethod || "QRIS"),
      paymentRef: invoiceCode,
    },
  });
}

export async function updateOrderStatusInDb(
  orderId: string,
  sessionUser: SessionUser,
  nextStatus: string
) {
  const existing = await prisma.order.findUnique({
    where: { id: orderId },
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

  if (!existing) throw new Error("NOT_FOUND");

  const isSeller = sessionUser.id === existing.sellerId;
  const isBuyer = sessionUser.id === existing.buyerId;
  const isAdmin = sessionUser.role === "ADMIN";

  if (!isSeller && !isBuyer && !isAdmin) throw new Error("FORBIDDEN");
  if ((nextStatus === "PROCESSING" || nextStatus === "SHIPPED") && !isSeller && !isAdmin) {
    throw new Error("ONLY_SELLER");
  }
  if (nextStatus === "COMPLETED" && !isBuyer && !isAdmin) {
    throw new Error("ONLY_BUYER");
  }

  return prisma.$transaction(async (tx) => {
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
      where: { id: orderId },
      data: { status: nextStatus },
      select: { id: true, status: true },
    });
  });
}

export async function markOrderPaidInDb(
  orderId: string,
  sessionUser: SessionUser
) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      buyerId: true,
      status: true,
      paymentStatus: true,
    },
  });

  if (!order) throw new Error("NOT_FOUND");
  if (order.buyerId !== sessionUser.id && sessionUser.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }
  if (order.status === "CANCELLED") {
    throw new Error("CANCELLED");
  }
  if (order.paymentStatus === "PAID") return order;

  return prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: "PAID",
      paidAt: new Date(),
    },
    select: {
      id: true,
      paymentStatus: true,
      paymentMethod: true,
      paymentRef: true,
      paidAt: true,
    },
  });
}

export async function upsertOrderReview(
  orderId: string,
  reviewerId: string,
  rating: number,
  comment?: string
) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, buyerId: true, status: true },
  });

  if (!order || order.buyerId !== reviewerId) throw new Error("FORBIDDEN");
  if (order.status !== "COMPLETED") throw new Error("NOT_COMPLETED");

  return prisma.review.upsert({
    where: {
      orderId_reviewerId: {
        orderId,
        reviewerId,
      },
    },
    update: {
      rating: Number(rating),
      comment: comment?.trim() || null,
    },
    create: {
      orderId,
      reviewerId,
      rating: Number(rating),
      comment: comment?.trim() || null,
    },
  });
}
