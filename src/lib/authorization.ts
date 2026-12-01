import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function getCurrentUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const session = await auth.api.getSession({
    headers: new Headers({ cookie: cookieStore.toString() }),
  });
  return session?.user?.id ?? null;
}

export async function hasAdminGrant(userId: string): Promise<boolean> {
  const grant = await prisma.adminGrant.findUnique({
    where: { userId },
    select: { revokedAt: true },
  });
  return grant !== null && grant.revokedAt === null;
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const userId = await getCurrentUserId();
  return userId !== null && hasAdminGrant(userId);
}
