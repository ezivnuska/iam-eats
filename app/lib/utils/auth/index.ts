export type { SessionUser } from '@iam/auth';
export { requireAuth, getSessionUser, requireAuthWithUsername, getNextAuthCookieName } from '@iam/auth';

export function getSecret(): Uint8Array {
    const secret = process.env.EATS_TOKEN_SECRET;
    if (!secret) throw new Error('EATS_TOKEN_SECRET is not set');
    return new TextEncoder().encode(secret);
}
