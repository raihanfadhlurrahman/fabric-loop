import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "fabricloop_uid";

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

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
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
