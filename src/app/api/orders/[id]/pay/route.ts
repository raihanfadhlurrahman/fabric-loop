import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { markOrderPaidInDb } from "@/services/order.service";

export async function POST(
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
    const order = await markOrderPaidInDb(id, sessionUser);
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
        { error: "Anda tidak memiliki akses untuk membayar pesanan ini." },
        { status: 403 }
      );
    }
    if (msg === "CANCELLED") {
      return NextResponse.json(
        { error: "Pesanan yang sudah dibatalkan tidak dapat dibayar." },
        { status: 400 }
      );
    }
    console.error("Order payment error:", err);
    return NextResponse.json(
      { error: "Gagal memproses pembayaran." },
      { status: 500 }
    );
  }
}
