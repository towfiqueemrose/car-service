import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Badge, cardClass } from '@/components/admin/AdminUi';
import { ArrowLeftIcon, CalendarIcon, CarIcon, FileTextIcon, WrenchIcon } from '@/components/icons';
import { AdminLayout } from '@/layouts/AdminLayout';
import { bookingTones, humanize, type Localized } from '@/lib/adminTypes';
import { show as bookingsShow } from '@/routes/admin/bookings';
import { show as jobCardsShow } from '@/routes/admin/job-cards';
import { index as clientVehiclesIndex } from '@/routes/admin/clients/vehicles';
import { ClientHero, ClientSubNav, StatCard, type ClientDetail } from './partials';

type JobCardService = { id: number; name: Localized; price: number; vehicleType: string | null };
type BookingRow = { id: number; reference: string; name: string; phone: string; email: string | null; car: string; vehicleType: string; vehicleBrand: string | null; vehicleModel: string | null; vehicleYear: number | null; registration: string | null; preferredDate: string | null; slot: string; status: string; notes: string | null; adminNotes: string | null; totalPrice: number; services: { slug: string | null; name: Localized; price: number }[]; createdAt: string | null; confirmedAt: string | null; cancelledAt: string | null; cancellationReason: string | null; jobCard: { id: number; jobCardId: string; status: string; services: JobCardService[] } | null; };
type Vehicle = { id: number; registration: string; car: string; vehicleType: string; createdAt: string | null };
type Props = { client: ClientDetail; vehicle: Vehicle; stats: { bookingsCount: number; completedCount: number; totalSpent: number }; bookings: BookingRow[] };

function label(v: Localized | string | null | undefined): string { if (!v) return '-'; if (typeof v === 'string') return v; return v.en?.trim() || v.bn?.trim() || '-'; }
function money(v: number): string { return `BDT ${v.toLocaleString('en-US')}`; }

export default function ClientVehicleHistory({ client, vehicle, stats, bookings }: Props) {
    return (
        <>
            <Head title={`${vehicle.registration} - Service history - Admin`} />
            <ClientHero client={client} title={`${client.name} — Vehicle history`} description="Service and booking history for the selected vehicle." />
            <ClientSubNav clientId={client.id} active="vehicles" />

            <div className="mb-5">
                <Link href={clientVehiclesIndex(client.id).url} className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-brand">
                    <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                    Back to vehicles
                </Link>
            </div>

            <section className={`${cardClass} relative mb-6 overflow-hidden`}>
                <div className="absolute inset-x-0 top-0 h-1 bg-brand" aria-hidden="true" />
                <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center bg-brand-soft text-brand">
                            <CarIcon className="h-6 w-6" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">Selected vehicle</p>
                            <h2 className="headline mt-1 text-2xl text-ink">{vehicle.registration}</h2>
                            <p className="mt-1 text-sm text-muted">{vehicle.car} · {humanize(vehicle.vehicleType)}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <span className="border border-line bg-mist/40 px-3 py-2 text-xs font-semibold tracking-[0.08em] text-muted uppercase">Vehicle ID #{vehicle.id}</span>
                        <span className="border border-line bg-mist/40 px-3 py-2 text-xs font-medium text-muted">Added: {vehicle.createdAt?.slice(0, 10) ?? '-'}</span>
                    </div>
                </div>
            </section>

            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <StatCard label="Total bookings" value={stats.bookingsCount} hint="For this vehicle" icon={CalendarIcon} />
                <StatCard label="Completed" value={stats.completedCount} hint="Completed bookings" icon={WrenchIcon} />
                <StatCard label="Total spent" value={money(stats.totalSpent)} hint="Booking total amount" icon={FileTextIcon} />
            </div>

            <div className="space-y-4">
                <div className="flex items-end justify-between gap-3">
                    <div>
                        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Service history</p>
                        <h2 className="headline mt-1 text-xl text-ink">Bookings for this vehicle</h2>
                    </div>
                    <p className="text-sm text-muted">{bookings.length} record{bookings.length === 1 ? '' : 's'}</p>
                </div>

                {bookings.length === 0 ? (
                    <div className={`${cardClass} px-6 py-12 text-center`}>
                        <p className="text-sm font-medium text-ink">No service history found</p>
                        <p className="mt-1 text-sm text-muted">This vehicle has no booking/service records yet.</p>
                    </div>
                ) : null}

                {bookings.map((b) => (
                    <section key={b.id} className={cardClass}>
                        <div className="flex flex-col gap-4 border-b border-line px-5 py-4 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Link href={bookingsShow(b.id).url} className="headline text-xl text-ink transition-colors hover:text-brand">{b.reference}</Link>
                                    <Badge tone={(bookingTones[b.status] ?? 'slate') as never}>{humanize(b.status)}</Badge>
                                </div>
                                <p className="mt-1 text-xs text-muted">Created: {b.createdAt ?? '-'}{b.confirmedAt ? ` · Confirmed: ${b.confirmedAt}` : ''}{b.cancelledAt ? ` · Cancelled: ${b.cancelledAt}` : ''}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="text-left lg:text-right">
                                    <p className="text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">Total</p>
                                    <p className="headline text-xl text-ink">{money(b.totalPrice)}</p>
                                </div>
                                {b.jobCard ? <Link href={jobCardsShow(b.jobCard.id).url} className="border border-brand/25 bg-brand-soft px-3 py-2 text-xs font-semibold text-brand transition-colors hover:bg-brand hover:text-white">Job card: {b.jobCard.jobCardId}</Link> : <span className="border border-line bg-mist/40 px-3 py-2 text-xs font-medium text-muted">No job card</span>}
                            </div>
                        </div>

                        <div className="grid gap-px bg-line md:grid-cols-2 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,0.9fr)_minmax(0,0.75fr)_minmax(0,1.05fr)]">
                            {[
                                { label: 'Services', value: !b.jobCard ? <p className="text-sm text-muted">No job card</p> : b.jobCard.services.length === 0 ? <p className="text-sm text-muted">No services on job card</p> : <ul className="space-y-1.5">{b.jobCard.services.map((s) => <li key={s.id} className="flex justify-between gap-3 text-sm"><span className="text-ink">{label(s.name)}</span>{s.price > 0 ? <span className="shrink-0 text-muted">{money(s.price)}</span> : null}</li>)}</ul> },
                                { label: 'Vehicle', value: <><p className="text-sm font-medium text-ink">{b.car}</p><p className="mt-1 text-xs text-muted">{[b.vehicleBrand, b.vehicleModel, b.vehicleYear].filter(Boolean).join(' ') || humanize(b.vehicleType)}{b.registration ? ` · ${b.registration}` : ''}</p></> },
                                { label: 'Schedule', value: <><p className="text-sm font-medium text-ink">{b.preferredDate ?? '-'}</p><p className="mt-1 text-xs text-muted">{b.slot || '-'}</p></> },
                                { label: 'Contact snapshot', value: <><p className="text-sm font-medium text-ink">{b.name}</p><p className="mt-1 text-xs text-muted" dir="ltr">{b.phone}{b.email ? ` · ${b.email}` : ''}</p></> },
                            ].map((block) => (
                                <div key={block.label} className="bg-white p-5">
                                    <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">{block.label}</p>
                                    <div className="mt-2">{block.value}</div>
                                </div>
                            ))}
                        </div>

                        <div className="grid gap-px border-t border-line bg-line md:grid-cols-3">
                            {[
                                ['Customer notes', b.notes],
                                ['Admin notes', b.adminNotes],
                                ['Cancellation reason', b.cancellationReason],
                            ].map(([k, v]) => (
                                <div key={String(k)} className="bg-white p-5">
                                    <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">{k}</p>
                                    <p className={`mt-2 whitespace-pre-line text-sm leading-relaxed ${v ? 'text-ink' : 'text-muted'}`}>{v || '—'}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </>
    );
}

ClientVehicleHistory.layout = (page: ReactNode) => <AdminLayout title="Vehicle service history">{page}</AdminLayout>;
