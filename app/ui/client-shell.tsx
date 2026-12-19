'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Screen, useHorizontalLayout, useAppHeight, AuthControls } from '@iam/ui';
import { useUser } from '@/app/lib/providers/user-provider';

function NavLink({ href, label }: { href: string; label: string }) {
    const pathname = usePathname();
    const active = pathname === href || (href !== '/' && pathname?.startsWith(href));
    return (
        <Link
            href={href}
            className={`text-sm font-medium transition-colors ${active ? 'text-white' : 'text-gray-400 hover:text-white'}`}
        >
            {label}
        </Link>
    );
}

const ADMIN_NAV = [
    { href: '/customer/vendors', label: 'Shop' },
    { href: '/customer/orders',  label: 'Orders' },
    { href: '/vendor/products',  label: 'Products' },
];

function EatsNav() {
    const { user } = useUser();
    const isLandscape = useHorizontalLayout();

    if (user?.role !== 'admin') return null;

    return (
        <div className={isLandscape ? 'flex flex-col items-center gap-3' : 'flex flex-row items-center gap-3'}>
            {ADMIN_NAV.map(({ href, label }) => (
                <NavLink key={href} href={href} label={label} />
            ))}
        </div>
    );
}

export default function ClientShell({ children }: { children: React.ReactNode }) {
    useAppHeight();
    const mainAppUrl = process.env.NEXT_PUBLIC_MAIN_APP_URL ?? 'https://iameric.me';
    const { user, signIn } = useUser();
    const profileUrl = user ? `${mainAppUrl}/users/${user.username}` : undefined;

    return (
        <Screen
            brandHref={mainAppUrl}
            nav={<EatsNav />}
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
