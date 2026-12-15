// server.ts — Custom Next.js server with Socket.IO support.
// Run via: tsx server.ts

import { config } from 'dotenv'
import { expand } from 'dotenv-expand'
import path from 'path'

const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.development'
expand(config({ path: path.resolve(process.cwd(), envFile) }))
config({ path: path.resolve(process.cwd(), '.env') })
if (process.env.NODE_ENV !== 'production') {
  config({ path: path.resolve(process.cwd(), '.env.local'), override: true })
}

import { createServer } from 'http'
import { parse } from 'url'
import next from 'next'
import { Server, Socket } from 'socket.io'
import { jwtVerify } from 'jose'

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
      const parsedUrl = parse(req.url ?? '/', true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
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

  const onlineUsers = new Map<string, Set<string>>()
  const onlineUsernames = new Map<string, string>()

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

      socket.data.userId = userId
      socket.data.username = username
      socket.join(`user:${userId}`)

      const isNewUser = !onlineUsers.has(userId)
      if (isNewUser) onlineUsers.set(userId, new Set())
      onlineUsers.get(userId)!.add(socket.id)
      onlineUsernames.set(userId, username || userId)

      setImmediate(() => {
        const userIds = Array.from(onlineUsers.keys())
        socket.emit('users:online', { userIds })
        if (isNewUser) socket.broadcast.emit('user:online', { userId, username: username || userId })
      })
    })

    socket.on('order:subscribe', ({ orderId }: { orderId: string }) => {
      if (orderId) socket.join(`order:${orderId}`)
    })

    socket.on('order:unsubscribe', ({ orderId }: { orderId: string }) => {
      if (orderId) socket.leave(`order:${orderId}`)
    })

    socket.on('disconnect', () => {
      if (socket.data.userId) {
        const userId = socket.data.userId
        const userSockets = onlineUsers.get(userId)
        if (userSockets) {
          userSockets.delete(socket.id)
          if (userSockets.size === 0) {
            onlineUsers.delete(userId)
            onlineUsernames.delete(userId)
            io.emit('user:offline', { userId })
          }
        }
      }
    })
  })

  httpServer
    .once('error', (err) => { console.error(err); process.exit(1) })
    .listen(port, hostname, () => {
      console.log(`> Ready on http://${hostname}:${port}`)
      console.log(`> Socket.IO running on /eats/api/socket/io`)
    })
})
