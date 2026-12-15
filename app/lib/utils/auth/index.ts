import { cookies } from 'next/headers';
import { UserRole } from '@/app/lib/definitions/user';
import { decodeNextAuthCookie, getNextAuthCookieName } from './nextauth';

export { getNextAuthCookieName };

export interface SessionUser {
    id: string;
    username: string;
    role: UserRole;
}

export function getSecret(): Uint8Array {
    const secret = process.env.EATS_TOKEN_SECRET;
    if (!secret) throw new Error('EATS_TOKEN_SECRET is not set');
    return new TextEncoder().encode(secret);
}

export async function requireAuth(): Promise<SessionUser> {
    const cookieStore = await cookies();
    const user = await decodeNextAuthCookie(cookieStore);
    if (user) return user;
    throw new Error('Unauthorized');
}

export async function getSessionUser(): Promise<SessionUser | null> {
    try {
        return await requireAuth();
    } catch {
        return null;
    }
}

export async function requireAuthWithUsername(): Promise<SessionUser & { username: string }> {
    const user = await requireAuth();
    if (!user.username) throw new Error('Unauthorized');
    return user as SessionUser & { username: string };
}
