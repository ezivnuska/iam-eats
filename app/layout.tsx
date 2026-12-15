export const dynamic = 'force-dynamic';

import '@/app/ui/global.css';
import { ubuntu, ThemeProvider } from '@iam/ui';
import { getSessionUser } from '@/app/lib/utils/auth';
import { UserProvider } from '@/app/lib/providers/user-provider';
import { SocketProvider } from '@/app/lib/providers/socket-provider';
import ClientShell from '@/app/ui/client-shell';
import type { Viewport } from 'next';

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
};

export const metadata = { title: 'IAM Eats' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const initialUser = await getSessionUser();

    return (
        <html lang='en' suppressHydrationWarning>
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(){const t=localStorage.getItem('theme')||'system';const s=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.classList.add(t==='system'?s:t);})();`,
                    }}
                />
            </head>
            <body className={`${ubuntu.className} antialiased flex h-dvh flex-col overflow-hidden`}>
                <UserProvider initialUser={initialUser}>
                    <ThemeProvider>
                        <SocketProvider>
                            <ClientShell>
                                {children}
                            </ClientShell>
                        </SocketProvider>
                    </ThemeProvider>
                </UserProvider>
            </body>
        </html>
    );
}
