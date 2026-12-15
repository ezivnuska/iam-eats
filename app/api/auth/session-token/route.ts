import { NextRequest, NextResponse } from 'next/server';
import { SignJWT } from 'jose';
import { requireAuth, getSecret } from '@/app/lib/utils/auth';
import { withRateLimit, RATE_LIMITS } from '@/app/lib/api/rate-limiter';

export const GET = withRateLimit(RATE_LIMITS.READ, async (_req: NextRequest) => {
    try {
        const user = await requireAuth();

        const token = await new SignJWT({ id: user.id, username: user.username, role: user.role })
            .setProtectedHeader({ alg: 'HS256' })
            .setIssuedAt()
            .setExpirationTime('30m')
            .sign(getSecret());

        return NextResponse.json({ token });
    } catch (err) {
        if (err instanceof Error && err.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        console.error('[session-token] Error:', err);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
})
