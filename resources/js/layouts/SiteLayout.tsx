import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { CartDrawer } from '@/components/shop/CartDrawer';
import { LanguageProvider } from '@/lib/i18n';
import { ShopProvider } from '@/lib/shopStore';

export function SiteLayout({ children }: { children: ReactNode }) {
    return (
        <LanguageProvider>
            <ShopProvider>
                <div className="flex min-h-screen flex-col bg-paper">
                    <Navbar />
                    <main className="flex-1">{children}</main>
                    <Footer />
                    <CartDrawer />
                </div>
            </ShopProvider>
        </LanguageProvider>
    );
}
