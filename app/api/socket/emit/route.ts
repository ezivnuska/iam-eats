import { NextRequest, NextResponse } from 'next/server'
import { getIO } from '@/app/api/socket/io'

export async function POST(request: NextRequest) {
    const secret = request.headers.get('x-internal-secret')
    if (!secret || secret !== process.env.INTERNAL_SECRET) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    try {
        const { event, room, data } = await request.json()

        const io = getIO()
        if (!io) return NextResponse.json({ error: 'Socket.IO not initialized' }, { status: 500 })

        if (room) {
            io.to(room).emit(event, data)
        } else {
            io.emit(event, data)
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Socket emit error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
