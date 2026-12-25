import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Logo } from '@/components/Logo';
import {
    ArrowRightIcon,
    ClockIcon,
    CloseIcon,
    MenuIcon,
    PhoneIcon,
    PinIcon,
} from '@/components/icons';
import { useLanguage } from '@/lib/i18n';
import { about, contact, home, services, trackService } from '@/routes';

export function Navbar() {
    const { copy } = useLanguage();
    const { url } = usePage();
    const [open, setOpen] = useState(false);

    const pathname = (url.split('?')[0] || '/').replace(/\/+$/, '') || '/';

    const links = [
        { href: home(), match: '/', label: copy.nav.home },
        { href: services(), match: '/services', label: copy.nav.services },
        { href: about(), match: '/about', label: copy.nav.about },
        { href: contact(), match: '/contact', label: copy.nav.contact },
        {
            href: trackService(),
            match: '/track-service',
            label: copy.nav.track,
        },
    ];

    useEffect(() => {
        setOpen(false);
    }, [url]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    return (
        <header className="sticky top-0 z-50">
            <div className="hidden border-b border-white/10 bg-ink-soft lg:block">
                <div className="shell flex h-9 items-center justify-between text-xs text-white/55">
                    <div className="flex items-center gap-6">
                        <span className="inline-flex items-center gap-2">
                            <PinIcon className="h-3.5 w-3.5 text-brand" />
                            {copy.topbar.location}
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <ClockIcon className="h-3.5 w-3.5 text-brand" />
                            {copy.topbar.hours}
                        </span>
                    </div>
                    <a
                        href={`tel:${copy.topbar.phoneHref}`}
                        className="inline-flex items-center gap-2 font-medium text-white/75 transition-colors hover:text-brand"
                    >
                        <PhoneIcon className="h-3.5 w-3.5 text-brand" />
                        {copy.topbar.phone}
                    </a>
                </div>
            </div>

            <div className="border-b border-white/10 bg-ink/95 backdrop-blur-md">
                <div className="shell flex h-[68px] items-center justify-between gap-3 lg:h-[78px]">
                    <Link
                        href={home()}
                        className="shrink-0"
                        aria-label="Carvice — Home"
                    >
                        <Logo />
                    </Link>

                    <nav
                        className="hidden items-center lg:flex"
                        aria-label={copy.nav.menuTitle}
                    >
                        {links.map((link) => (
                            <Link
                                key={link.match}
                                href={link.href}
                                className="nav-link"
                                data-active={pathname === link.match}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <LanguageToggle />
                        <Link
                            href={contact()}
                            className="btn btn-primary group hidden h-11 px-5 lg:inline-flex"
                        >
                            {copy.nav.book}
                            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            aria-label={copy.nav.menuOpen}
                            aria-expanded={open}
                            aria-controls="mobile-menu"
                            className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/15 text-white transition-colors hover:border-brand hover:text-brand lg:hidden"
                        >
                            <MenuIcon className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>

            <div
                className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
                    open ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
                onClick={() => setOpen(false)}
                aria-hidden="true"
            />

            <aside
                id="mobile-menu"
                aria-label={copy.nav.menuTitle}
                aria-hidden={!open}
                inert={!open}
                className={`fixed inset-y-0 right-0 z-50 flex w-[86%] max-w-sm flex-col bg-ink text-white shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
                    open
                        ? 'translate-x-0'
                        : 'pointer-events-none translate-x-full'
                }`}
            >
                <div className="flex h-full flex-col overflow-y-auto p-6">
                    <div className="flex items-center justify-between">
                        <Logo />
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label={copy.nav.menuClose}
                            className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/15 text-white transition-colors hover:border-brand hover:text-brand"
                        >
                            <CloseIcon className="h-5 w-5" />
                        </button>
                    </div>

                    <nav
                        className="mt-10 flex flex-col"
                        aria-label={copy.nav.menuTitle}
                    >
                        {links.map((link, index) => (
                            <Link
                                key={link.match}
                                href={link.href}
                                onClick={() => setOpen(false)}
                                className={`flex items-center justify-between border-b border-white/10 py-4 text-xl transition-colors ${
                                    pathname === link.match
                                        ? 'text-brand'
                                        : 'text-white hover:text-brand'
                                }`}
                            >
                                <span>{link.label}</span>
                                <span className="font-en text-xs text-white/30">
                                    0{index + 1}
                                </span>
                            </Link>
                        ))}
                    </nav>

                    <div className="mt-auto space-y-4 pt-10">
                        <Link
                            href={contact()}
                            onClick={() => setOpen(false)}
                            className="btn btn-primary group w-full"
                        >
                            {copy.nav.book}
                            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                        <div className="flex items-center justify-between gap-3">
                            <a
                                href={`tel:${copy.topbar.phoneHref}`}
                                className="inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white"
                            >
                                <PhoneIcon className="h-4 w-4 text-brand" />
                                {copy.topbar.phone}
                            </a>
                        </div>
                        <p className="flex items-start gap-2 text-xs leading-relaxed text-white/45">
                            <ClockIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                            {copy.topbar.hours}
                        </p>
                    </div>
                </div>
            </aside>
        </header>
    );
}
