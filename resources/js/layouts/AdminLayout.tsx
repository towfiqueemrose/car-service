import { Link, router, usePage } from '@inertiajs/react';
import {
    useEffect,
    useState,
    type ComponentType,
    type ReactNode,
    type SVGProps,
} from 'react';
import { Logo } from '@/components/Logo';
import {
    AlertIcon,
    ArrowUpRightIcon,
    CheckIcon,
    ChevronDownIcon,
    CloseIcon,
    FileTextIcon,
    GearIcon,
    MenuIcon,
    PhoneIcon,
    ShieldIcon,
    SparkleIcon,
    WrenchIcon,
} from '@/components/icons';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import type { AdminFlash, AdminUser } from '@/lib/adminTypes';
import { LanguageProvider } from '@/lib/i18n';
import { dashboard, logout as adminLogout, taxonomy } from '@/routes/admin';
import { index as bookingsIndex } from '@/routes/admin/bookings';
import { edit as contactDetailsEdit } from '@/routes/admin/contact';
import { index as jobCardsIndex } from '@/routes/admin/job-cards';
import { index as messagesIndex } from '@/routes/admin/messages';
import { edit as contactSettingsEdit } from '@/routes/admin/page-settings/contact';
import { edit as productDetailSettingsEdit } from '@/routes/admin/page-settings/product-detail';
import { edit as serviceDetailSettingsEdit } from '@/routes/admin/page-settings/service-detail';
import { index as productsIndex } from '@/routes/admin/products';
import { index as rolesIndex } from '@/routes/admin/roles';
import { index as servicesIndex } from '@/routes/admin/services';
import { edit as settingsEdit } from '@/routes/admin/settings';
import { index as usersIndex } from '@/routes/admin/users';
import { home } from '@/routes';

type AdminPageProps = {
    auth: { user: AdminUser | null };
    flash: AdminFlash;
};

type NavChild = {
    label: string;
    href: string;
    match: string;
    permission: string;
};

type NavGroup = {
    key: string;
    label: string;
    Icon: ComponentType<SVGProps<SVGSVGElement>>;
    children: NavChild[];
};

const dashboardLink = {
    label: 'Dashboard',
    href: dashboard().url,
    match: '/admin',
};

const navGroups: NavGroup[] = [
    {
        key: 'catalog',
        label: 'Catalog',
        Icon: GearIcon,
        children: [
            {
                label: 'Products',
                href: productsIndex().url,
                match: '/admin/products',
                permission: 'products.view',
            },
            {
                label: 'Services',
                href: servicesIndex().url,
                match: '/admin/services',
                permission: 'services.view',
            },
            {
                label: 'Catalog Setup',
                href: taxonomy().url,
                match: '/admin/taxonomy',
                permission: 'taxonomy.view',
            },
        ],
    },
    {
        key: 'operations',
        label: 'Operations',
        Icon: WrenchIcon,
        children: [
            {
                label: 'Bookings',
                href: bookingsIndex().url,
                match: '/admin/bookings',
                permission: 'bookings.view',
            },
            {
                label: 'Job Cards',
                href: jobCardsIndex().url,
                match: '/admin/job-cards',
                permission: 'job-cards.view',
            },
        ],
    },
    {
        key: 'contact',
        label: 'Contact',
        Icon: PhoneIcon,
        children: [
            {
                label: 'Messages',
                href: messagesIndex().url,
                match: '/admin/messages',
                permission: 'messages.view',
            },
            {
                label: 'Contact Details',
                href: contactDetailsEdit().url,
                match: '/admin/contact',
                permission: 'settings.view',
            },
        ],
    },
    {
        key: 'page-settings',
        label: 'Page Settings',
        Icon: FileTextIcon,
        children: [
            {
                label: 'Contact Page',
                href: contactSettingsEdit().url,
                match: '/admin/page-settings/contact',
                permission: 'settings.view',
            },
            {
                label: 'Service Detail',
                href: serviceDetailSettingsEdit().url,
                match: '/admin/page-settings/service-detail',
                permission: 'settings.view',
            },
            {
                label: 'Product Detail',
                href: productDetailSettingsEdit().url,
                match: '/admin/page-settings/product-detail',
                permission: 'settings.view',
            },
        ],
    },
    {
        key: 'administration',
        label: 'Administration',
        Icon: ShieldIcon,
        children: [
            {
                label: 'Users',
                href: usersIndex().url,
                match: '/admin/users',
                permission: 'users.view',
            },
            {
                label: 'Roles',
                href: rolesIndex().url,
                match: '/admin/roles',
                permission: 'roles.view',
            },
            {
                label: 'Settings',
                href: settingsEdit().url,
                match: '/admin/settings',
                permission: 'settings.view',
            },
        ],
    },
];

function SidebarContent({
    pathname,
    user,
    onNavigate,
}: {
    pathname: string;
    user: AdminUser | null;
    onNavigate?: () => void;
}) {
    const { can } = useAdminPermissions();
    const [collapsedGroups, setCollapsedGroups] = useState<
        Record<string, boolean>
    >({});

    const isActive = (match: string, exact = false) =>
        exact
            ? pathname === match
            : pathname === match || pathname.startsWith(`${match}/`);

    const visibleGroups = navGroups
        .map((group) => ({
            ...group,
            children: group.children.filter((child) => can(child.permission)),
        }))
        .filter((group) => group.children.length > 0);

    // Always reveal the group that contains the current page.
    useEffect(() => {
        const activeKeys = visibleGroups
            .filter((group) =>
                group.children.some((child) => isActive(child.match)),
            )
            .map((group) => group.key);

        if (activeKeys.length === 0) {
            return;
        }

        setCollapsedGroups((previous) => {
            if (activeKeys.every((key) => !previous[key])) {
                return previous;
            }

            const next = { ...previous };
            activeKeys.forEach((key) => {
                next[key] = false;
            });

            return next;
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname]);

    const toggleGroup = (key: string) => {
        setCollapsedGroups((previous) => ({
            ...previous,
            [key]: !previous[key],
        }));
    };

    const signOut = () => {
        router.post(adminLogout().url);
    };

    return (
        <div className="admin-no-scrollbar flex h-full min-h-0 flex-col overflow-y-auto">
            <div className="border-b border-white/10 px-6 py-5">
                <Link
                    href={dashboard().url}
                    onClick={onNavigate}
                    className="block w-fit"
                    aria-label="Carvice Admin Dashboard"
                >
                    <Logo />
                </Link>
                <p className="mt-2 text-xs font-semibold tracking-[0.18em] text-brand uppercase">
                    Admin Console
                </p>
            </div>

            <nav aria-label="Admin navigation" className="flex-1 px-3 py-5">
                <ul>
                    <li>
                        <Link
                            href={dashboardLink.href}
                            onClick={onNavigate}
                            aria-current={
                                pathname === dashboardLink.match
                                    ? 'page'
                                    : undefined
                            }
                            className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
                                pathname === dashboardLink.match
                                    ? 'bg-brand text-white'
                                    : 'text-white/65 hover:bg-white/5 hover:text-white'
                            }`}
                        >
                            <SparkleIcon
                                className="h-4 w-4 shrink-0"
                                aria-hidden="true"
                            />
                            {dashboardLink.label}
                        </Link>
                    </li>
                </ul>

                <div className="mt-4 space-y-2">
                    {visibleGroups.map((group) => {
                        const GroupIcon = group.Icon;
                        const open = !collapsedGroups[group.key];
                        const groupActive = group.children.some((child) =>
                            isActive(child.match),
                        );

                        return (
                            <div key={group.key}>
                                <button
                                    type="button"
                                    onClick={() => toggleGroup(group.key)}
                                    aria-expanded={open}
                                    aria-controls={`admin-nav-${group.key}`}
                                    className={`flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-xs font-semibold tracking-[0.16em] uppercase transition-colors ${
                                        groupActive
                                            ? 'text-brand'
                                            : 'text-brand/80 hover:text-brand'
                                    }`}
                                >
                                    <span className="inline-flex items-center gap-2">
                                        <GroupIcon
                                            className="h-3.5 w-3.5 shrink-0"
                                            aria-hidden="true"
                                        />
                                        {group.label}
                                    </span>
                                    <ChevronDownIcon
                                        className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                                            open ? '' : '-rotate-90'
                                        }`}
                                        aria-hidden="true"
                                    />
                                </button>

                                <ul
                                    id={`admin-nav-${group.key}`}
                                    hidden={!open}
                                    className="mt-0.5 ml-4 space-y-0.5 border-l border-white/10 pl-2"
                                >
                                    {group.children.map((child) => {
                                        const active = isActive(child.match);

                                        return (
                                            <li key={child.href}>
                                                <Link
                                                    href={child.href}
                                                    onClick={onNavigate}
                                                    aria-current={
                                                        active
                                                            ? 'page'
                                                            : undefined
                                                    }
                                                    className={`flex items-center px-3 py-2 text-sm transition-colors ${
                                                        active
                                                            ? 'bg-brand font-semibold text-white'
                                                            : 'text-white/60 hover:bg-white/5 hover:text-white'
                                                    }`}
                                                >
                                                    {child.label}
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            </nav>

            <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-3 px-2">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-white/10 text-sm font-semibold text-white uppercase">
                        {(user?.name ?? 'A').slice(0, 2)}
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                            {user?.name ?? 'Administrator'}
                        </p>
                        <p className="truncate text-sm text-white/45">
                            {user?.email}
                        </p>
                        {user?.roles && user.roles.length > 0 ? (
                            <p className="mt-0.5 truncate text-xs font-semibold tracking-[0.08em] text-brand uppercase">
                                {user.roles.map((role) => role.name).join(', ')}
                            </p>
                        ) : null}
                    </div>
                </div>
                <div className="mt-3 grid gap-2">
                    <Link
                        href={home().url}
                        onClick={onNavigate}
                        className="inline-flex items-center gap-2 px-2 py-1.5 text-sm text-white/55 transition-colors hover:text-brand"
                    >
                        <ArrowUpRightIcon
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                        />
                        View website
                    </Link>
                    <button
                        type="button"
                        onClick={signOut}
                        className="flex h-9 w-full cursor-pointer items-center justify-center border border-white/15 px-3 text-sm font-semibold text-white transition-colors hover:border-brand hover:bg-brand"
                    >
                        Sign out
                    </button>
                </div>
            </div>
        </div>
    );
}

export function AdminLayout({ children }: { children: ReactNode }) {
    const { url, props } = usePage<AdminPageProps>();
    const pathname = url.split('?')[0] || '/admin';
    const user = props.auth?.user ?? null;
    const flash = props.flash ?? {};

    const [menuOpen, setMenuOpen] = useState(false);
    const [banner, setBanner] = useState<{
        tone: 'success' | 'error';
        message: string;
    } | null>(null);

    useEffect(() => {
        setMenuOpen(false);
    }, [url]);

    useEffect(() => {
        if (flash.success) {
            setBanner({ tone: 'success', message: flash.success });
        } else if (flash.error) {
            setBanner({ tone: 'error', message: flash.error });
        }
    }, [flash.success, flash.error]);

    useEffect(() => {
        if (!banner) {
            return;
        }

        const timer = window.setTimeout(() => setBanner(null), 5000);

        return () => window.clearTimeout(timer);
    }, [banner]);

    useEffect(() => {
        if (!menuOpen) {
            return;
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMenuOpen(false);
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, [menuOpen]);

    return (
        <LanguageProvider>
            <div className="admin-shell flex h-dvh overflow-hidden bg-mist/50 text-ink">
                <aside className="hidden h-full w-[292px] shrink-0 bg-ink text-white lg:block">
                    <SidebarContent pathname={pathname} user={user} />
                </aside>

                <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                    <header className="z-40 flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-ink px-4 text-white lg:hidden">
                        <Link href={dashboard().url} aria-label="Carvice Admin">
                            <Logo />
                        </Link>
                        <button
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            aria-label="Open admin menu"
                            aria-expanded={menuOpen}
                            className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/15 text-white"
                        >
                            <MenuIcon className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </header>

                    <div
                        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden ${
                            menuOpen
                                ? 'opacity-100'
                                : 'pointer-events-none opacity-0'
                        }`}
                        onClick={() => setMenuOpen(false)}
                        aria-hidden="true"
                    />
                    <aside
                        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[86%] bg-ink text-white shadow-2xl transition-transform duration-300 lg:hidden ${
                            menuOpen ? 'translate-x-0' : '-translate-x-full'
                        }`}
                        inert={!menuOpen}
                    >
                        <button
                            type="button"
                            onClick={() => setMenuOpen(false)}
                            aria-label="Close admin menu"
                            className="absolute top-4 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-white"
                        >
                            <CloseIcon className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <SidebarContent
                            pathname={pathname}
                            user={user}
                            onNavigate={() => setMenuOpen(false)}
                        />
                    </aside>

                    <main className="admin-no-scrollbar min-h-0 min-w-0 flex-1 overflow-y-auto">
                        {banner ? (
                            <div className="px-4 pt-4 sm:px-6 lg:px-8">
                                <div
                                    role="status"
                                    className={`flex items-start justify-between gap-3 border px-4 py-3 text-sm ${
                                        banner.tone === 'success'
                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                            : 'border-red-200 bg-red-50 text-red-800'
                                    }`}
                                >
                                    <span className="inline-flex items-start gap-2">
                                        {banner.tone === 'success' ? (
                                            <CheckIcon
                                                className="mt-0.5 h-4 w-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <AlertIcon
                                                className="mt-0.5 h-4 w-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                        )}
                                        {banner.message}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setBanner(null)}
                                        aria-label="Dismiss message"
                                        className="cursor-pointer opacity-60 hover:opacity-100"
                                    >
                                        <CloseIcon className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ) : null}

                        <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </LanguageProvider>
    );
}
