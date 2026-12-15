'use client';

import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { SessionUser } from '@/app/lib/utils/auth';

export interface EatsUser extends SessionUser {
    address?: {
        address1: string;
        city: string;
        state: string;
        zip: string;
    };
}

interface UserContextValue {
    user: EatsUser | null;
    token: string | null;
    signIn: () => void;
    signOut: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

interface UserProviderProps {
    children: React.ReactNode;
    initialUser: SessionUser | null;
}

export function UserProvider({ children, initialUser }: UserProviderProps) {
    const [user, setUser] = useState<EatsUser | null>(initialUser ?? null);
    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        if (!initialUser) { setUser(null); return; }

        (async () => {
            try {
                const [meRes, tokenRes] = await Promise.all([
                    fetch('/eats/api/users/me'),
                    fetch('/eats/api/auth/session-token'),
                ]);
                if (meRes.ok) setUser(await meRes.json());
                if (tokenRes.ok) {
                    const data = await tokenRes.json();
                    setToken(data.token ?? null);
                }
            } catch {
                // silently continue with partial data
            }
        })();
    }, [initialUser?.id]);

    const signIn = useCallback(() => {
        const mainApp = process.env.NEXT_PUBLIC_MAIN_APP_URL ?? '';
        const base    = process.env.NEXT_PUBLIC_BASE_PATH ?? '/eats';
        window.location.href = `${mainApp}/signin?callbackUrl=${encodeURIComponent(base)}`;
    }, []);

    const signOut = useCallback(async () => {
        try { await fetch('/eats/api/auth/signout', { method: 'POST' }); } catch {}
        setUser(null);
        setToken(null);
    }, []);

    const value = useMemo(
        () => ({ user, token, signIn, signOut }),
        [user, token, signIn, signOut],
    );

    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
    const ctx = useContext(UserContext);
    if (!ctx) throw new Error('useUser must be used within UserProvider');
    return ctx;
}
