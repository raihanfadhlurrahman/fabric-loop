import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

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

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, buyerId: true, status: true },
    });

    if (!order || order.buyerId !== sessionUser.id) {
      return NextResponse.json(
        { error: "Anda tidak dapat mengulas pesanan ini." },
        { status: 403 }
      );
    }

    if (order.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Ulasan hanya dapat diberikan setelah pesanan selesai." },
        { status: 400 }
      );
    }

    const review = await prisma.review.upsert({
      where: {
        orderId_reviewerId: {
          orderId,
          reviewerId: sessionUser.id,
        },
      },
      update: {
        rating: Number(rating),
        comment: comment?.trim() || null,
      },
      create: {
        orderId,
        reviewerId: sessionUser.id,
        rating: Number(rating),
        comment: comment?.trim() || null,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("Create review error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan ulasan." },
      { status: 500 }
    );
  }
}
