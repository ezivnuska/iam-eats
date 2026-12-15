import { Server as SocketIOServer } from 'socket.io'
import { socketEmit } from '@iam/shared-types'

declare global {
    var io: SocketIOServer | undefined
}

export function getIO(): SocketIOServer | null {
    return global.io ?? null
}

export async function emitToRoom(event: string, data: unknown, room: string) {
    const internalSecret = process.env.INTERNAL_SECRET
    if (!internalSecret) throw new Error('[emitToRoom] INTERNAL_SECRET not configured')
    await socketEmit(
        `http://localhost:${process.env.PORT ?? '3003'}/eats/api/socket/emit`,
        internalSecret, event, data, { room }
    )
}
