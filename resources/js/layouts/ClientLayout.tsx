import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Logo } from '@/components/Logo';
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    CalendarIcon,
    CarIcon,
    CloseIcon,
    FileTextIcon,
    MenuIcon,
    UserIcon,
    WrenchIcon,
} from '@/components/icons';
import { clientCopy, type ClientSection } from '@/lib/clientCopy';
import type { ClientUser } from '@/lib/clientTypes';
import { LanguageProvider, useLanguage } from '@/lib/i18n';
import { home, logout } from '@/routes';
import { dashboard } from '@/routes/client';
import {
    create as bookingCreate,
    index as bookingsIndex,
} from '@/routes/client/bookings';
import { edit as profileEdit } from '@/routes/client/profile';
import { index as servicesIndex } from '@/routes/client/services';
import { index as vehiclesIndex } from '@/routes/client/vehicles';

type ClientLayoutProps = {
    active: ClientSection;
    children: ReactNode;
};

function initialsOf(name: string | undefined): string {
    const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);

    if (parts.length === 0) {
        return 'C';
    }

    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }

    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ClientLayout({ active, children }: ClientLayoutProps) {
    return (
        <LanguageProvider>
            <ClientShell active={active}>{children}</ClientShell>
        </LanguageProvider>
    );
}

function ClientShell({ active, children }: ClientLayoutProps) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang];
    const { props } = usePage<{
        auth?: { user?: ClientUser | null };
    }>();
    const user = props.auth?.user ?? null;
    const initials = initialsOf(user?.name);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (!sidebarOpen) {
            return;
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setSidebarOpen(false);
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [sidebarOpen]);

    const closeSidebar = () => setSidebarOpen(false);

    const navItems = [
        {
            key: 'dashboard' as const,
            href: dashboard(),
            label: copy.common.nav.dashboard,
            Icon: FileTextIcon,
        },
        {
            key: 'bookings' as const,
            href: bookingsIndex(),
            label: copy.common.nav.bookings,
            Icon: CalendarIcon,
        },
        {
            key: 'vehicles' as const,
            href: vehiclesIndex(),
            label: copy.common.nav.vehicles,
            Icon: CarIcon,
        },
        {
            key: 'services' as const,
            href: servicesIndex(),
            label: copy.common.nav.services,
            Icon: WrenchIcon,
        },
        {
            key: 'profile' as const,
            href: profileEdit(),
            label: copy.common.nav.profile,
            Icon: UserIcon,
        },
    ];

    const section = copy.sections[active];

    return (
        <div className="min-h-screen bg-mist/40">
            <div
                className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
                    sidebarOpen
                        ? 'opacity-100'
                        : 'pointer-events-none opacity-0'
                }`}
                onClick={closeSidebar}
                aria-hidden="true"
            />

            <aside
                id="client-sidebar"
                aria-label={copy.common.navAria}
                className={`fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[86vw] flex-col overflow-hidden bg-ink text-white shadow-2xl transition-transform duration-300 ease-out lg:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div
                    className="grid-lines pointer-events-none absolute inset-0 opacity-50"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -right-24 -bottom-24 h-64 w-64 rounded-full border-[28px] border-brand/15"
                    aria-hidden="true"
                />

                <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
                    <div className="border-b border-white/10 px-6 py-5">
                        <div className="flex items-start justify-between gap-3">
                            <Link
                                href={dashboard()}
                                onClick={closeSidebar}
                                className="block w-fit max-w-full"
                                aria-label="Carvice Client Panel"
                            >
                                <Logo />
                            </Link>
                            <button
                                type="button"
                                onClick={closeSidebar}
                                aria-label={copy.common.closeMenu}
                                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-white transition-colors hover:border-brand hover:text-brand lg:hidden"
                            >
                                <CloseIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                        <p className="mt-2 text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
                            {copy.common.portalEyebrow}
                        </p>
                    </div>

                    {user ? (
                        <div className="mx-5 mt-5 flex items-center gap-3 border border-white/10 bg-white/[0.04] p-3.5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/15 text-sm font-semibold text-brand ring-1 ring-brand/30">
                                {initials}
                            </span>
                            <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-white">
                                    {user.name}
                                </span>
                                <span className="mt-0.5 block truncate text-[11px] text-white/45">
                                    {user.email}
                                </span>
                            </span>
                        </div>
                    ) : null}

                    <div className="mx-5 mt-4 flex items-center justify-between gap-3">
                        <span className="text-[10px] font-semibold tracking-[0.18em] text-white/35 uppercase">
                            {copy.common.languageLabel}
                        </span>
                        <LanguageToggle />
                    </div>

                    <nav
                        aria-label={copy.common.navAria}
                        className="mt-5 flex-1 px-3"
                    >
                        <ul className="space-y-1">
                            {navItems.map((item) => {
                                const Icon = item.Icon;
                                const isActive =
                                    active === item.key ||
                                    (active === 'book' &&
                                        item.key === 'bookings');

                                return (
                                    <li key={item.key}>
                                        <Link
                                            href={item.href}
                                            onClick={closeSidebar}
                                            aria-current={
                                                isActive ? 'page' : undefined
                                            }
                                            className={`flex items-center gap-3 px-3.5 py-3 text-sm font-medium transition-colors ${
                                                isActive
                                                    ? 'bg-brand text-white shadow-[0_16px_35px_-22px_rgba(255,77,20,0.9)]'
                                                    : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
                                            }`}
                                        >
                                            <Icon
                                                className={`h-4 w-4 shrink-0 ${
                                                    isActive
                                                        ? 'text-white'
                                                        : 'text-white/40'
                                                }`}
                                                aria-hidden="true"
                                            />
                                            {item.label}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    <div className="mt-6 space-y-3 border-t border-white/10 px-5 py-5">
                        <Link
                            href={bookingCreate()}
                            onClick={closeSidebar}
                            className="btn btn-primary h-11 w-full px-4 text-[11px]"
                        >
                            {copy.common.bookService}
                            <ArrowRightIcon
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                        </Link>

                        <div className="grid gap-2">
                            <Link
                                href={home()}
                                onClick={closeSidebar}
                                className="flex items-center justify-between gap-2 border border-white/10 px-3.5 py-2.5 text-xs font-medium text-white/65 transition-colors hover:border-white/25 hover:text-white"
                            >
                                <span className="inline-flex items-center gap-2">
                                    <ArrowUpRightIcon
                                        className="h-3.5 w-3.5 text-brand"
                                        aria-hidden="true"
                                    />
                                    {copy.common.backToWebsite}
                                </span>
                            </Link>
                            <Link
                                href={logout().url}
                                method="post"
                                as="button"
                                onClick={closeSidebar}
                                className="flex h-10 w-full cursor-pointer items-center justify-center border border-white/10 text-sm font-medium text-white/65 transition-colors hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-200"
                            >
                                {copy.common.signOut}
                            </Link>
                        </div>
                    </div>
                </div>
            </aside>

            <div className="flex min-h-screen flex-col lg:pl-[280px]">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-10">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            aria-label={copy.common.openMenu}
                            aria-controls="client-sidebar"
                            aria-expanded={sidebarOpen}
                            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-line text-ink transition-colors hover:border-brand hover:text-brand lg:hidden"
                        >
                            <MenuIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <p className="truncate text-sm font-semibold text-ink sm:hidden">
                            {section.title}
                        </p>
                        <p className="hidden min-w-0 truncate text-sm text-muted sm:block">
                            <span className="text-muted/70">
                                {copy.common.portalEyebrow}
                            </span>
                            <span
                                className="mx-2 text-muted/35"
                                aria-hidden="true"
                            >
                                /
                            </span>
                            <span className="font-semibold text-ink">
                                {section.title}
                            </span>
                        </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                        {user ? (
                            <Link
                                href={profileEdit()}
                                aria-label={copy.common.nav.profile}
                                title={user.name}
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 bg-ink text-xs font-semibold text-white transition-colors hover:bg-brand"
                            >
                                {initials}
                            </Link>
                        ) : null}
                    </div>
                </header>

                <main className="flex-1">
                    <div className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
                        <div className="mb-6 max-w-3xl">
                            <p className="eyebrow">
                                <span
                                    className="h-2 w-2 bg-brand"
                                    aria-hidden="true"
                                />
                                {copy.common.portalEyebrow}
                            </p>
                            <h1 className="headline mt-3 text-2xl text-ink sm:text-3xl">
                                {section.title}
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[15px]">
                                {section.description}
                            </p>
                        </div>

                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
