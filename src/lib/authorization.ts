import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { getSessionDeadline } from "@/lib/session-lifetime";

export async function getCurrentUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const session = await auth.api.getSession({
    headers: new Headers({ cookie: cookieStore.toString() }),
  });
  if (!session || Date.now() >= getSessionDeadline(session.session.createdAt, session.session.expiresAt)) {
    return null;
  }
  return session.user.id;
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
