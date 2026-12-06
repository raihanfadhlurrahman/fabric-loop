import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME } from "@/lib/session";

const ALLOWED_REGISTER_ROLES = new Set(["SUPPLIER", "ARTISAN", "CONSUMER"]);

function attachSessionCookie(res: NextResponse, userId: string) {
  res.cookies.set(SESSION_COOKIE_NAME, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 hari
  });
  return res;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action } = body as { action?: string };

    if (action === "switch") {
      const { userId } = body as { userId?: string };
      if (!userId) {
        return NextResponse.json({ error: "User tidak valid." }, { status: 400 });
      }
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, role: true },
      });
      if (!user) {
        return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
      }
      return attachSessionCookie(NextResponse.json({ user }), user.id);
    }

    if (action === "login") {
      const { email, password } = body as { email?: string; password?: string };
      if (!email || !password) {
        return NextResponse.json(
          { error: "Email dan kata sandi wajib diisi." },
          { status: 400 }
        );
      }

      const user = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
        select: { id: true, name: true, role: true, passwordHash: true },
      });

      if (!user) {
        return NextResponse.json(
          { error: "Email belum terdaftar di Fabric Loop." },
          { status: 401 }
        );
      }

      return attachSessionCookie(
        NextResponse.json({
          user: { id: user.id, name: user.name, role: user.role },
        }),
        user.id
      );
    }

    if (action === "register") {
      const { name, email, password, role, city, phone } = body as {
        name?: string;
        email?: string;
        password?: string;
        role?: string;
        city?: string;
        phone?: string;
      };

      if (!name || !email || !password || !city || !phone) {
        return NextResponse.json(
          { error: "Semua kolom pendaftaran wajib diisi." },
          { status: 400 }
        );
      }

      const normalizedRole = role && ALLOWED_REGISTER_ROLES.has(role) ? role : "CONSUMER";
      const normalizedEmail = email.trim().toLowerCase();

      const existing = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json(
          { error: "Email sudah digunakan. Silakan masuk." },
          { status: 409 }
        );
      }

      const created = await prisma.user.create({
        data: {
          name: name.trim(),
          email: normalizedEmail,
          passwordHash: `mvp:${password}`,
          role: normalizedRole,
          city: city.trim(),
          phone: phone.trim(),
          isVerified: normalizedRole === "CONSUMER",
        },
        select: { id: true, name: true, role: true },
      });

      return attachSessionCookie(
        NextResponse.json({ user: created }, { status: 201 }),
        created.id
      );
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err) {
    console.error("Session API error:", err);
    return NextResponse.json(
      { error: "Gagal memproses sesi akun." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}
