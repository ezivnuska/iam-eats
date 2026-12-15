'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io as socketIO, Socket } from 'socket.io-client';
import { useUser } from './user-provider';

interface SocketContextValue {
    socket: Socket | null;
    isConnected: boolean;
}

const SocketContext = createContext<SocketContextValue>({ socket: null, isConnected: false });

export function useSocket() {
    return useContext(SocketContext);
}

export function SocketProvider({ children }: { children: ReactNode }) {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const { user, token } = useUser();

    useEffect(() => {
        const origin = typeof window !== 'undefined'
            ? window.location.origin
            : (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3003');

        const s = socketIO(origin, {
            path: '/eats/api/socket/io',
            transports: ['websocket', 'polling'],
            autoConnect: false,
        });

        s.on('connect',          () => setIsConnected(true));
        s.on('disconnect',       () => setIsConnected(false));
        s.on('connect_error',    (err) => console.error('Socket error:', err));

        setSocket(s);
        s.connect();
        return () => { s.disconnect(); };
    }, []);

    useEffect(() => {
        if (!socket || !isConnected || !user?.id || !token) return;
        socket.emit('register', { userId: user.id, token, username: user.username });
    }, [user?.id, user?.username, token, socket, isConnected]);

    return (
        <SocketContext.Provider value={{ socket, isConnected }}>
            {children}
        </SocketContext.Provider>
    );
}
