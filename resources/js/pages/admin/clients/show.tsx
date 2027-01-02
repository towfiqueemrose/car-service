import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Badge, cardClass } from '@/components/admin/AdminUi';
import { CalendarIcon, CarIcon, FileTextIcon, WrenchIcon } from '@/components/icons';
import { AdminLayout } from '@/layouts/AdminLayout';
import { bookingTones, humanize, type Localized } from '@/lib/adminTypes';
import { show as bookingsShow } from '@/routes/admin/bookings';
import { show as jobCardsShow } from '@/routes/admin/job-cards';
import { ClientHero, ClientSubNav, StatCard, type ClientDetail, type ClientStats } from './partials';

type BookingRow = { id: number; reference: string; status: string; preferredDate: string | null; slot: string; car: string; vehicleType: string; registration: string | null; totalPrice: number; services: { slug: string | null; name: Localized; price: number }[]; jobCard: { id: number; jobCardId: string; status: string } | null; createdAt: string | null; };
type VehicleRow = { id: number; registration: string; car: string; vehicleType: string; createdAt: string | null };
type Props = { client: ClientDetail; stats: ClientStats; recentBookings: BookingRow[]; recentVehicles: VehicleRow[]; productOrdersAvailable: boolean };

function label(v: Localized | string | null | undefined): string { if (!v) return '-'; if (typeof v === 'string') return v; return v.en?.trim() || v.bn?.trim() || '-'; }
function money(v: number): string { return `BDT ${v.toLocaleString('en-US')}`; }

export default function ClientShow({ client, stats, recentBookings, recentVehicles, productOrdersAvailable }: Props) {
    return (
        <>
            <Head title={`${client.name} - Client - Admin`} />
            <ClientHero client={client} title={client.name} description="Overview of profile, bookings, vehicles, and product-order status." />
            <ClientSubNav clientId={client.id} active="overview" />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Bookings" value={stats.bookingsCount} hint="Total booking records" icon={CalendarIcon} />
                <StatCard label="Vehicles" value={stats.vehiclesCount} hint="Saved vehicles" icon={CarIcon} />
                <StatCard label="Job cards" value={stats.jobCardsCount} hint="Linked service jobs" icon={WrenchIcon} />
                <StatCard label="Product orders" value={productOrdersAvailable ? stats.productOrdersCount : 'N/A'} hint={productOrdersAvailable ? 'Order records' : 'Module not available'} icon={FileTextIcon} />
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[0.95fr_1.45fr]">
                <section className={cardClass}>
                    <div className="border-b border-line px-5 py-4">
                        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Account</p>
                        <h2 className="headline mt-1 text-xl text-ink">Profile details</h2>
                    </div>
                    <dl className="divide-y divide-line">
                        {([
                            ['Full name', client.name],
                            ['Email', <a key="email" className="hover:text-brand" href={`mailto:${client.email}`}>{client.email}</a>],
                            ['Phone', client.phone ? <a key="phone" className="hover:text-brand" href={`tel:${client.phone}`} dir="ltr">{client.phone}</a> : '-'],
                            ['Client ID', `#${client.id}`],
                            ['Joined', client.createdAt ?? '-'],
                            ['Terms accepted', client.termsAcceptedAt ?? '-'],
                        ] as [string, ReactNode][]).map(([k, v]) => (
                            <div key={k} className="flex items-start justify-between gap-4 px-5 py-3.5">
                                <dt className="text-sm text-muted">{k}</dt>
                                <dd className="text-right text-sm font-medium text-ink break-all">{v}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section className={cardClass}>
                    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                        <div>
                            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Activity</p>
                            <h2 className="headline mt-1 text-xl text-ink">Recent bookings</h2>
                        </div>
                        <Link href={`/admin/clients/${client.id}/bookings`} className="text-sm font-semibold text-brand transition-colors hover:text-ink">View all</Link>
                    </div>
                    {recentBookings.length === 0 ? (
                        <div className="px-5 py-10 text-center"><p className="text-sm font-medium text-ink">No bookings found</p><p className="mt-1 text-sm text-muted">This client has no booking records yet.</p></div>
                    ) : (
                        <div className="divide-y divide-line">
                            {recentBookings.map((b) => (
                                <div key={b.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Link href={bookingsShow(b.id).url} className="text-sm font-semibold text-ink transition-colors hover:text-brand">{b.reference}</Link>
                                            <Badge tone={(bookingTones[b.status] ?? 'slate') as never}>{humanize(b.status)}</Badge>
                                        </div>
                                        <p className="mt-1 text-sm text-muted">{b.car}{b.registration ? ` · ${b.registration}` : ''}</p>
                                        <p className="mt-1 text-xs text-muted">{b.preferredDate ?? 'No date'}{b.slot ? ` · ${b.slot}` : ''} · {money(b.totalPrice)}</p>
                                        {b.services.length > 0 ? <p className="mt-2 text-xs text-muted">{b.services.map((s) => label(s.name)).join(', ')}</p> : null}
                                    </div>
                                    <div className="flex shrink-0 items-center gap-3 text-xs">
                                        {b.jobCard ? <Link href={jobCardsShow(b.jobCard.id).url} className="font-semibold text-brand hover:text-ink">{b.jobCard.jobCardId}</Link> : <span className="text-muted">No job card</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-2">
                <section className={cardClass}>
                    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                        <div><p className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Garage</p><h2 className="headline mt-1 text-xl text-ink">Recent vehicles</h2></div>
                        <Link href={`/admin/clients/${client.id}/vehicles`} className="text-sm font-semibold text-brand transition-colors hover:text-ink">View all</Link>
                    </div>
                    {recentVehicles.length === 0 ? <p className="px-5 py-10 text-sm text-muted">No vehicles found for this client.</p> : (
                        <div className="divide-y divide-line">
                            {recentVehicles.map((v) => (
                                <div key={v.id} className="flex items-center gap-4 px-5 py-4">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-mist text-muted"><CarIcon className="h-5 w-5" aria-hidden="true" /></span>
                                    <div className="min-w-0"><p className="text-sm font-semibold text-ink">{v.registration}</p><p className="mt-0.5 text-xs text-muted">{v.car} · {humanize(v.vehicleType)}</p></div>
                                    <span className="ml-auto text-xs text-muted">{v.createdAt?.slice(0, 10) ?? '-'}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className={cardClass}>
                    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                        <div><p className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Commerce</p><h2 className="headline mt-1 text-xl text-ink">Product orders</h2></div>
                        <Link href={`/admin/clients/${client.id}/orders`} className="text-sm font-semibold text-brand transition-colors hover:text-ink">Open</Link>
                    </div>
                    <div className="px-5 py-10">
                        <div className="flex items-start gap-4">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-mist text-muted"><FileTextIcon className="h-5 w-5" aria-hidden="true" /></span>
                            <div>
                                <p className="text-sm font-medium text-ink">{productOrdersAvailable ? 'No product orders found' : 'Product order module not available yet'}</p>
                                <p className="mt-1 text-sm leading-relaxed text-muted">{productOrdersAvailable ? 'This client has not placed any product orders.' : 'This project currently has product catalog data but no order records/module. This section is ready for future order data.'}</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}

ClientShow.layout = (page: ReactNode) => <AdminLayout title="Client details">{page}</AdminLayout>;
