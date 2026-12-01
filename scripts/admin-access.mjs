import { randomUUID } from "node:crypto";
import pg from "pg";

const [operation, email] = process.argv.slice(2);
if (!process.env.DATABASE_URL || !["grant", "revoke"].includes(operation) || !email) {
  console.error("Usage: DATABASE_URL=... node scripts/admin-access.mjs <grant|revoke> <existing-user-email>");
  process.exitCode = 1;
} else {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(73419241)");
    const user = await client.query('SELECT id FROM "user" WHERE email = $1', [email]);
    if (user.rowCount !== 1) throw new Error("User not found. Sign up first, then use the exact account email.");
    const userId = user.rows[0].id;
    const existing = await client.query('SELECT "revokedAt" FROM "admin_grant" WHERE "userId" = $1', [userId]);

    if (operation === "grant") {
      if (existing.rowCount && existing.rows[0].revokedAt === null) throw new Error("Account already has an active admin grant.");
      await client.query(`INSERT INTO "admin_grant" ("userId", "grantedAt", "revokedAt") VALUES ($1, NOW(), NULL)
        ON CONFLICT ("userId") DO UPDATE SET "grantedAt" = NOW(), "revokedAt" = NULL`, [userId]);
    } else {
      if (!existing.rowCount || existing.rows[0].revokedAt !== null) throw new Error("Account has no active admin grant.");
      const active = await client.query('SELECT COUNT(*)::int AS count FROM "admin_grant" WHERE "revokedAt" IS NULL');
      if (active.rows[0].count <= 1) throw new Error("Cannot revoke the last active operator. Grant another operator first.");
      await client.query('UPDATE "admin_grant" SET "revokedAt" = NOW() WHERE "userId" = $1', [userId]);
    }

    await client.query('INSERT INTO "admin_audit" ("id", "actorKind", "action", "targetUserId") VALUES ($1, $2, $3, $4)',
      [randomUUID(), "database_operator", operation, userId]);
    await client.query("COMMIT");
    console.log(`Admin ${operation} completed for account ${userId}.`);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(error instanceof Error ? error.message : "Admin access change failed.");
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}
