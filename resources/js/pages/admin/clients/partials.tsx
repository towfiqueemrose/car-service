import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { btnSecondary, cardClass } from '@/components/admin/AdminUi';
import { ArrowLeftIcon, CalendarIcon, CarIcon, FileTextIcon, MailIcon, PhoneIcon, UserIcon } from '@/components/icons';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { edit as clientsEdit, index as clientsIndex, show as clientShow } from '@/routes/admin/clients';
import { index as clientBookingsIndex } from '@/routes/admin/clients/bookings';
import { index as clientVehiclesIndex } from '@/routes/admin/clients/vehicles';
import { index as clientOrdersIndex } from '@/routes/admin/clients/orders';

export type ClientDetail = { id: number; name: string; email: string; phone: string | null; createdAt: string | null; termsAcceptedAt: string | null };
export type ClientStats = { bookingsCount: number; vehiclesCount: number; jobCardsCount: number; productOrdersCount: number };

export function initials(name: string): string {
    return name.split(/\s+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase() || '?';
}

export function ClientSubNav({ clientId, active }: { clientId: number; active: 'overview' | 'bookings' | 'vehicles' | 'orders' }) {
    const items = [
        { key: 'overview', label: 'Overview', href: clientShow(clientId).url, icon: UserIcon },
        { key: 'bookings', label: 'Bookings', href: clientBookingsIndex(clientId).url, icon: CalendarIcon },
        { key: 'vehicles', label: 'Vehicles', href: clientVehiclesIndex(clientId).url, icon: CarIcon },
        { key: 'orders', label: 'Product Orders', href: clientOrdersIndex(clientId).url, icon: FileTextIcon },
    ] as const;

    return (
        <div className="mb-6 border-b border-line">
            <nav className="flex flex-wrap gap-1" aria-label="Client sections">
                {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = active === item.key;
                    return (
                        <Link key={item.key} href={item.href} className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${isActive ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'}`}>
                            <Icon className="h-4 w-4" aria-hidden="true" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}

export function ClientHero({ client, title, description }: { client: ClientDetail; title: string; description: string }) {
    const { can } = useAdminPermissions();
    return (
        <>
            <div className="mb-4">
                <Link href={clientsIndex().url} className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-brand">
                    <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                    Back to clients
                </Link>
            </div>
            <section className={`${cardClass} relative mb-6 overflow-hidden`}>
                <div className="absolute inset-x-0 top-0 h-1 bg-brand" aria-hidden="true" />
                <div className="p-5 sm:p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div className="flex min-w-0 items-start gap-4">
                            <span className="flex h-14 w-14 shrink-0 items-center justify-center bg-ink text-base font-semibold text-white">{initials(client.name)}</span>
                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">Client profile</p>
                                <h1 className="headline mt-1 text-2xl text-ink sm:text-3xl">{title}</h1>
                                <p className="mt-1 text-sm text-muted">{description}</p>
                                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
                                    <span className="inline-flex items-center gap-2"><MailIcon className="h-4 w-4 text-brand" aria-hidden="true" /><span className="break-all">{client.email}</span></span>
                                    <span className="inline-flex items-center gap-2"><PhoneIcon className="h-4 w-4 text-brand" aria-hidden="true" /><span dir="ltr">{client.phone ?? 'No phone'}</span></span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="border border-line bg-mist/40 px-3 py-2 text-xs font-semibold tracking-[0.08em] text-muted uppercase">ID #{client.id}</span>
                            {can('users.update') ? <Link href={clientsEdit(client.id).url} className={btnSecondary}>Edit client</Link> : null}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}

export function StatCard({ label, value, hint, icon: Icon }: { label: string; value: number | string; hint?: string; icon: (props: { className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }) => ReactNode }) {
    return (
        <div className={`${cardClass} p-5`}>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">{label}</p>
                    <p className="headline mt-2 text-3xl text-ink">{value}</p>
                    {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
                </div>
                <span className="flex h-10 w-10 items-center justify-center bg-brand-soft text-brand"><Icon className="h-5 w-5" aria-hidden="true" /></span>
            </div>
        </div>
    );
}
