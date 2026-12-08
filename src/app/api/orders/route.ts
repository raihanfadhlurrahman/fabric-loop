import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { createOrderInDb, getOrdersForUser } from "@/services/order.service";

export async function GET() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await getOrdersForUser(sessionUser);
  return NextResponse.json(orders);
}

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        {
          error:
            "Silakan masuk atau daftar akun terlebih dahulu untuk memesan.",
        },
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
    const { marketplaceType, itemId, sellerId, quantity, unitPrice } = body;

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

    if (Number(quantity) <= 0) {
      return NextResponse.json(
        { error: "Jumlah pesanan harus lebih dari 0." },
        { status: 400 }
      );
    }

    const order = await createOrderInDb(sessionUser, body);
    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("Stok")) {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    console.error("Order creation error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan pesanan." },
      { status: 500 }
    );
  }
}
