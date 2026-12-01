import { notFound } from "next/navigation";
import { getCurrentUserId, hasAdminGrant } from "@/lib/authorization";
import { prisma } from "@/lib/db/prisma";

export default async function AdminPage() {
  const userId = await getCurrentUserId();
  if (!userId || !(await hasAdminGrant(userId))) notFound();

  const [activeGrants, recentEvents] = await Promise.all([
    prisma.adminGrant.count({ where: { revokedAt: null } }),
    prisma.adminAudit.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
  ]);

  return (
    <div className="px-6 py-8">
      <div className="mb-6 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight">Platform administration</h1>
        <p className="mt-2 text-muted-foreground">Operator access is granted outside public sign-up. This page does not grant access to provider hosts or rental guests.</p>
      </div>
      <p className="text-sm">Active operators: {activeGrants}</p>
      <h2 className="mt-8 text-lg font-semibold">Recent grant changes</h2>
      {recentEvents.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No grant changes recorded.</p> : (
        <ul className="mt-3 space-y-2 text-sm">
          {recentEvents.map((event) => (
            <li key={event.id} className="border-b border-border pb-2">
              {event.action} for account {event.targetUserId} by {event.actorKind} on {event.createdAt.toISOString().slice(0, 10)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
