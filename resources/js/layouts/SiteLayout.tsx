import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { CartDrawer } from '@/components/shop/CartDrawer';
import { LanguageProvider } from '@/lib/i18n';
import { ShopProvider } from '@/lib/shopStore';

export function SiteLayout({ children }: { children: ReactNode }) {
    const { props } = usePage<{ productsEnabled?: boolean }>();
    const productsEnabled = props.productsEnabled !== false;

    return (
        <LanguageProvider>
            <ShopProvider>
                <div className="flex min-h-screen flex-col bg-paper">
                    <Navbar />
                    <main className="flex-1">{children}</main>
                    <Footer />
                    {productsEnabled ? <CartDrawer /> : null}
                </div>
            </ShopProvider>
        </LanguageProvider>
    );
}
