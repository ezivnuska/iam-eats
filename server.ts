// server.ts — Custom Next.js server with Socket.IO support.
// Run via: tsx server.ts

import { loadEnv } from '@iam/server-utils'
loadEnv({ staging: true })

import { createServer } from 'http'
import { parse } from 'url'
import next from 'next'
import { Server, Socket } from 'socket.io'
import { jwtVerify } from 'jose'
import { createOnlineTracker } from '@iam/server-utils'

interface SocketData {
  userId: string
  username?: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AppSocket = Socket<Record<string, any>, Record<string, any>, Record<string, any>, SocketData>

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = parseInt(process.env.PORT || '3003', 10)

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

const getEatsSecret = () => {
  const secret = process.env.EATS_TOKEN_SECRET
  if (!secret) throw new Error('EATS_TOKEN_SECRET is not set')
  return new TextEncoder().encode(secret)
}

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      await handle(req, res, parse(req.url ?? '/', true))
    } catch (err) {
      console.error('Error handling', req.url, err)
      res.statusCode = 500
      res.end('internal server error')
    }
  })

  const io = new Server(httpServer, {
    path: '/eats/api/socket/io',
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || `http://${hostname}:${port}`,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  })

  global.io = io

  const tracker = createOnlineTracker(io)

  io.on('connection', (socket: AppSocket) => {
    socket.on('register', async (data: unknown) => {
      if (!data || typeof data !== 'object') return
      const { userId, token, username } = data as Record<string, string | undefined>
      if (!userId || !token) return
      try {
        const { payload } = await jwtVerify(token, getEatsSecret())
        if (payload.id !== userId) return
      } catch {
        return
      }
      tracker.register(socket, userId, username)
    })

    socket.on('order:subscribe', async ({ orderId }: { orderId: string }) => {
      if (!orderId || !socket.data.userId) return
      try {
        const { connectToDatabase } = await import('@/app/lib/mongoose')
        const { OrderModel } = await import('@iam/db')
        await connectToDatabase()
        const order = await OrderModel.findById(orderId).select('customer vendor driver').lean() as any
        if (!order) return
        const uid = socket.data.userId
        const allowed = [order.customer?.toString(), order.vendor?.toString(), order.driver?.toString()].includes(uid)
        if (allowed) socket.join(`order:${orderId}`)
      } catch {
        // silent — deny subscription on any error
      }
    })

    socket.on('order:unsubscribe', ({ orderId }: { orderId: string }) => {
      if (orderId) socket.leave(`order:${orderId}`)
    })

    socket.on('disconnect', () => { tracker.disconnect(socket) })
  })

  httpServer
    .once('error', (err) => { console.error(err); process.exit(1) })
    .listen(port, hostname, () => {
      console.log(`> Ready on http://${hostname}:${port}`)
      console.log(`> Socket.IO running on /eats/api/socket/io`)
    })
})
