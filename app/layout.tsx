export const dynamic = 'force-dynamic';

import '@/app/ui/global.css';
import { ubuntu } from '@iam/ui';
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
        <html lang='en' className='dark'>
            <body className={`${ubuntu.className} antialiased flex h-dvh flex-col overflow-hidden bg-gray-950 text-white`}>
                <UserProvider initialUser={initialUser}>
                    <SocketProvider>
                        <ClientShell>
                            {children}
                        </ClientShell>
                    </SocketProvider>
                </UserProvider>
            </body>
        </html>
    );
}
