import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/app/lib/utils/auth';
import { connectToDatabase } from '@/app/lib/mongoose';
import { UserModel } from '@iam/db';
import { withRateLimit, RATE_LIMITS } from '@/app/lib/api/rate-limiter';

export const GET = withRateLimit(RATE_LIMITS.READ, async (_req: NextRequest) => {
    try {
        const session = await requireAuth();
        await connectToDatabase();

        const user = await UserModel.findById(session.id).select('_id username role address').lean() as any;
        if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 });

        return NextResponse.json({
            id:       user._id.toString(),
            username: user.username,
            role:     user.role,
            address:  user.address ?? null,
        });
    } catch (err) {
        if (err instanceof Error && err.message === 'Unauthorized') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
})
