export const dynamic = 'force-dynamic';

import { redirect } from 'next/navigation';
import { requireAuth } from '@/app/lib/utils/auth';
import { CartProvider } from '@/app/ui/shop/cart-context';
import CartBar from '@/app/ui/shop/cart-bar';

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
    try {
        await requireAuth();
    } catch {
        const mainAppUrl = process.env.NEXT_PUBLIC_MAIN_APP_URL;
        redirect(mainAppUrl ? `${mainAppUrl}/signin?callbackUrl=/eats/customer` : '/');
    }

    return (
        <CartProvider>
            {children}
            <CartBar />
        </CartProvider>
    );
}
