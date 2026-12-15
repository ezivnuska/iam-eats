import { Server as SocketIOServer } from 'socket.io'

declare global {
    var io: SocketIOServer | undefined
}

export function getIO(): SocketIOServer | null {
    return global.io ?? null
}

export async function emitToRoom(event: string, data: unknown, room: string) {
    const io = global.io
    if (io) {
        io.to(room).emit(event, data)
        return
    }

    const internalSecret = process.env.INTERNAL_SECRET
    if (!internalSecret) throw new Error('[emitToRoom] INTERNAL_SECRET not configured')

    await fetch(`http://localhost:${process.env.PORT ?? '3003'}/eats/api/socket/emit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-internal-secret': internalSecret },
        body: JSON.stringify({ event, data, room }),
    })
}
