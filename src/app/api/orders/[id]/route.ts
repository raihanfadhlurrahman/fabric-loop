import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { updateOrderStatusInDb } from "@/services/order.service";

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

    const order = await updateOrderStatusInDb(id, sessionUser, nextStatus);
    return NextResponse.json({ order });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }
    if (msg === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses ke pesanan ini." },
        { status: 403 }
      );
    }
    if (msg === "ONLY_SELLER") {
      return NextResponse.json(
        { error: "Hanya penjual yang dapat memproses atau mengirim pesanan." },
        { status: 403 }
      );
    }
    if (msg === "ONLY_BUYER") {
      return NextResponse.json(
        { error: "Hanya pembeli yang dapat mengonfirmasi penerimaan." },
        { status: 403 }
      );
    }
    console.error("Order status update error:", err);
    return NextResponse.json(
      { error: msg || "Gagal memperbarui status pesanan." },
      { status: 400 }
    );
  }
}
