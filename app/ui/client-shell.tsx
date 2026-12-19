'use client';

import { Screen, useAppHeight, AuthControls } from '@iam/ui';
import { useUser } from '@/app/lib/providers/user-provider';

export default function ClientShell({ children }: { children: React.ReactNode }) {
    useAppHeight();
    const mainAppUrl = process.env.NEXT_PUBLIC_MAIN_APP_URL ?? 'https://iameric.me';
    const { user, signIn } = useUser();
    const profileUrl = user ? `${mainAppUrl}/users/${user.username}` : undefined;

    return (
        <Screen
            brandHref={mainAppUrl}
            userControls={<AuthControls user={user} onSignIn={signIn} profileUrl={profileUrl} />}
            headerEnd={
                <a href={mainAppUrl} className='text-xs text-gray-600 hover:text-gray-400 transition-colors'>
                    ← iameric
                </a>
            }
        >
            {children}
        </Screen>
    );
}
