'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@/app/lib/providers/user-provider';

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href || (href !== '/' && pathname?.startsWith(href));
  return (
    <Link
      href={href}
      className={`text-sm font-medium transition-colors ${
        active ? 'text-white' : 'text-gray-400 hover:text-white'
      }`}
    >
      {label}
    </Link>
  );
}

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const isVendorOrAdmin = user?.role === 'vendor' || user?.role === 'admin';
  const mainAppUrl = process.env.NEXT_PUBLIC_MAIN_APP_URL ?? 'https://iameric.me';

  return (
    <div className='flex flex-col h-dvh overflow-hidden'>
      <header className='flex items-center justify-between gap-4 px-4 h-12 border-b border-gray-800 shrink-0 bg-gray-950'>
        <nav className='flex items-center gap-5'>
          <NavLink href='/' label='Shop' />
          {user && <NavLink href='/orders' label='Orders' />}
          {isVendorOrAdmin && <NavLink href='/products' label='Products' />}
        </nav>
        <a
          href={mainAppUrl}
          className='text-xs text-gray-600 hover:text-gray-400 transition-colors'
        >
          ← iameric.me
        </a>
      </header>
      <main className='flex-1 overflow-y-auto'>
        {children}
      </main>
    </div>
  );
}
