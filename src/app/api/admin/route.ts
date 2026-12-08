import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import {
  adminCancelDisputeOrder,
  adminDeleteUserAccount,
  adminModerateListing,
  adminToggleVerifyUser,
} from "@/services/admin.service";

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
      const user = await adminToggleVerifyUser(userId, isVerified);
      return NextResponse.json({ user });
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
        return NextResponse.json(
          { error: "Data moderasi tidak valid." },
          { status: 400 }
        );
      }
      const listing = await adminModerateListing(listingId, listingType, status);
      return NextResponse.json({ listing });
    }

    if (action === "cancelOrder") {
      const { orderId } = body as { orderId?: string };
      if (!orderId) {
        return NextResponse.json(
          { error: "ID pesanan tidak valid." },
          { status: 400 }
        );
      }
      const order = await adminCancelDisputeOrder(orderId);
      return NextResponse.json({ order });
    }

    if (action === "deleteUser") {
      const { userId } = body as { userId?: string };
      if (!userId) {
        return NextResponse.json(
          { error: "ID akun tidak valid." },
          { status: 400 }
        );
      }
      const deletedName = await adminDeleteUserAccount(userId, sessionUser.id);
      return NextResponse.json({ ok: true, deletedName });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "SELF_DELETE") {
      return NextResponse.json(
        { error: "Tidak dapat menghapus akun Admin sendiri." },
        { status: 400 }
      );
    }
    if (msg === "ADMIN_PROTECTED") {
      return NextResponse.json(
        { error: "Akun Admin tidak dapat dihapus." },
        { status: 403 }
      );
    }
    if (msg === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Data tidak ditemukan." },
        { status: 404 }
      );
    }
    console.error("Admin API error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan Admin ke database." },
      { status: 500 }
    );
  }
}
