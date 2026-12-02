export const SESSION_MAX_AGE_SECONDS = 24 * 60 * 60;
const SESSION_MAX_AGE_MS = SESSION_MAX_AGE_SECONDS * 1000;

export function getSessionDeadline(createdAt: Date | string, expiresAt: Date | string): number {
  const created = new Date(createdAt).getTime();
  const expires = new Date(expiresAt).getTime();
  if (!Number.isFinite(created) || !Number.isFinite(expires)) return 0;
  return Math.min(created + SESSION_MAX_AGE_MS, expires);
}
