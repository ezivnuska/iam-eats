import { NextRequest, NextResponse } from 'next/server';
import { getNextAuthCookieName } from '@iam/auth';
import { withRateLimit, RATE_LIMITS } from '@/app/lib/api/rate-limiter';

export const POST = withRateLimit(RATE_LIMITS.MUTATION, async (_req: NextRequest) => {
    const isProduction = process.env.NODE_ENV === 'production';
    const res = NextResponse.json({ url: '/' });

    res.cookies.set(getNextAuthCookieName(), '', {
        maxAge: 0,
        path: '/',
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        domain: isProduction ? '.iameric.me' : undefined,
    });

    return res;
})
