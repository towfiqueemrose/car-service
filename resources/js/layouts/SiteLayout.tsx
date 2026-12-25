import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { LanguageProvider } from '@/lib/i18n';

export function SiteLayout({ children }: { children: ReactNode }) {
    return (
        <LanguageProvider>
            <div className="flex min-h-screen flex-col bg-paper">
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
            </div>
        </LanguageProvider>
    );
}
