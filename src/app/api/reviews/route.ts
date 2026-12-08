import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { upsertOrderReview } from "@/services/order.service";

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { error: "Harap masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { orderId, rating, comment } = body as {
      orderId?: string;
      rating?: number;
      comment?: string;
    };

    if (!orderId || !rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Data ulasan tidak valid." },
        { status: 400 }
      );
    }

    const review = await upsertOrderReview(
      orderId,
      sessionUser.id,
      rating,
      comment
    );
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Anda tidak dapat mengulas pesanan ini." },
        { status: 403 }
      );
    }
    if (msg === "NOT_COMPLETED") {
      return NextResponse.json(
        { error: "Ulasan hanya dapat diberikan setelah pesanan selesai." },
        { status: 400 }
      );
    }
    console.error("Create review error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan ulasan." },
      { status: 500 }
    );
  }
}
