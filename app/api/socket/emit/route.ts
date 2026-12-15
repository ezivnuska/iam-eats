import { NextRequest, NextResponse } from 'next/server'
import { getIO } from '@/app/api/socket/io'

const ALLOWED_EVENTS = new Set(['order:updated'])

export async function POST(request: NextRequest) {
    const internalSecret = process.env.INTERNAL_SECRET
    const secret = request.headers.get('x-internal-secret')
    if (!internalSecret || !secret || secret !== internalSecret) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    try {
        const { event, room, data } = await request.json()

        if (!ALLOWED_EVENTS.has(event)) {
            return NextResponse.json({ error: 'Unknown event' }, { status: 400 })
        }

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
