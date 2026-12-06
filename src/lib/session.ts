import crypto from "crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "fabricloop_uid";

const SESSION_SECRET =
  process.env.SESSION_SECRET || "fabricloop-dev-secret-change-in-prod";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string;
  city: string;
  address: string | null;
  isVerified: boolean;
  bio: string | null;
}

function createSignature(userId: string): string {
  return crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(userId)
    .digest("hex");
}

export function signSessionToken(userId: string): string {
  return `${userId}.${createSignature(userId)}`;
}

export function verifySessionToken(token: string): string | null {
  const dotIndex = token.lastIndexOf(".");
  if (dotIndex <= 0) return null;

  const userId = token.slice(0, dotIndex);
  const sig = token.slice(dotIndex + 1);
  const expectedSig = createSignature(userId);

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;

  return crypto.timingSafeEqual(sigBuf, expectedBuf) ? userId : null;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const userId = verifySessionToken(rawToken);
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      city: true,
      address: true,
      isVerified: true,
      bio: true,
    },
  });

  return user;
}
