'use client';

import { usePathname, useRouter } from 'next/navigation';
import { TabBar, StoreIcon, ReceiptIcon, CubeIcon, ClipboardIcon, TruckIcon, ClockIcon } from '@iam/ui';

type EatsRole = 'vendor' | 'customer' | 'driver';

const ROLE_TABS: Record<EatsRole, { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[]> = {
    vendor: [
        { href: '/vendor/orders',     label: 'Orders',     icon: ReceiptIcon },
        { href: '/vendor/products',   label: 'Products',   icon: CubeIcon },
        { href: '/vendor/storefront', label: 'Storefront', icon: StoreIcon },
    ],
    customer: [
        { href: '/customer/vendors', label: 'Shop',   icon: StoreIcon },
        { href: '/customer/orders',  label: 'Orders', icon: ReceiptIcon },
    ],
    driver: [
        { href: '/driver/tasks',          label: 'Tasks',   icon: ClipboardIcon },
        { href: '/driver/orders/current', label: 'Current', icon: TruckIcon },
        { href: '/driver/orders/pending', label: 'Pending', icon: ClockIcon },
    ],
};

export default function EatsTabNav({ role }: { role: EatsRole }) {
    const pathname = usePathname();
    const router = useRouter();
    const tabs = ROLE_TABS[role];

    const activeTab = tabs.find(t => pathname.startsWith(t.href))?.href ?? tabs[0].href;

    return (
        <TabBar
            tabs={tabs.map(t => ({ value: t.href, label: t.label, icon: t.icon }))}
            activeTab={activeTab}
            onTabChange={router.push}
        />
    );
}
