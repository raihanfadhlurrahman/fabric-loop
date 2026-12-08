import { prisma } from "@/lib/prisma";
import type {
  ArtisanOrderItem,
  ArtisanReworkItem,
  SupplierFabricItem,
  SupplierOrderItem,
} from "@/types";

export async function getSupplierDashboardData(supplierId: string): Promise<{
  fabrics: SupplierFabricItem[];
  orders: SupplierOrderItem[];
}> {
  const [fabrics, orders] = await Promise.all([
    prisma.fabricListing.findMany({
      where: { sellerId: supplierId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { sellerId: supplierId, marketplaceType: "B2B" },
      include: {
        fabricListing: { select: { title: true, unit: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    fabrics: fabrics.map((f) => ({
      id: f.id,
      title: f.title,
      fabricType: f.fabricType,
      composition: f.composition,
      color: f.color,
      grade: f.grade,
      defectNote: f.defectNote,
      price: f.price,
      unit: f.unit,
      stock: f.stock,
      city: f.city,
      status: f.status,
      imageUrl: f.imageUrl,
    })),
    orders: orders.map((o) => ({
      id: o.id,
      itemTitle: o.fabricListing?.title ?? "Lot Kain Sisa",
      buyerName: o.buyerName ?? "Pengrajin",
      buyerCity: o.buyerCity ?? "Yogyakarta",
      quantity: o.quantity,
      unit: o.fabricListing?.unit ?? "kg",
      total: o.total,
      status: o.status,
      paymentStatus: o.paymentStatus,
      notes: o.notes,
    })),
  };
}

export async function getArtisanDashboardData(artisanId: string): Promise<{
  reworks: ArtisanReworkItem[];
  orders: ArtisanOrderItem[];
}> {
  const [reworks, orders] = await Promise.all([
    prisma.reworkProduct.findMany({
      where: { artisanId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { sellerId: artisanId, marketplaceType: "B2C" },
      include: {
        reworkProduct: { select: { title: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    reworks: reworks.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      styleBadge: r.styleBadge,
      materials: r.materials,
      size: r.size,
      price: r.price,
      stock: r.stock,
      ecoImpactKg: r.ecoImpactKg,
      status: r.status,
      imageUrl: r.imageUrl,
    })),
    orders: orders.map((o) => ({
      id: o.id,
      itemTitle: o.reworkProduct?.title ?? "Produk Rework",
      buyerName: o.buyerName ?? "Konsumen",
      buyerCity: o.buyerCity ?? "Jakarta",
      quantity: o.quantity,
      total: o.total,
      status: o.status,
      paymentStatus: o.paymentStatus,
      notes: o.notes,
    })),
  };
}
