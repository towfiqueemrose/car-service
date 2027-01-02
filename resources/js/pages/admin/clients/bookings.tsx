import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Badge, cardClass } from '@/components/admin/AdminUi';
import { CalendarIcon, CarIcon, FileTextIcon, MailIcon, PhoneIcon, WrenchIcon } from '@/components/icons';
import { AdminLayout } from '@/layouts/AdminLayout';
import { bookingTones, humanize, type Localized } from '@/lib/adminTypes';
import { show as bookingsShow } from '@/routes/admin/bookings';
import { show as jobCardsShow } from '@/routes/admin/job-cards';
import { ClientHero, ClientSubNav, StatCard, type ClientDetail, type ClientStats } from './partials';

type JobCardService = { id: number; name: Localized; price: number; vehicleType: string | null };
type BookingRow = { id: number; reference: string; name: string; phone: string; email: string | null; car: string; vehicleType: string; vehicleBrand: string | null; vehicleModel: string | null; vehicleYear: number | null; registration: string | null; preferredDate: string | null; slot: string; status: string; notes: string | null; adminNotes: string | null; totalPrice: number; services: { slug: string | null; name: Localized; price: number }[]; createdAt: string | null; confirmedAt: string | null; cancelledAt: string | null; cancellationReason: string | null; jobCard: { id: number; jobCardId: string; status: string; services: JobCardService[] } | null; };
type Props = { client: ClientDetail; stats: ClientStats; bookings: BookingRow[] };

function label(v: Localized | string | null | undefined): string { if (!v) return '-'; if (typeof v === 'string') return v; return v.en?.trim() || v.bn?.trim() || '-'; }
function money(v: number): string { return `BDT ${v.toLocaleString('en-US')}`; }

export default function ClientBookings({ client, stats, bookings }: Props) {
    return (
        <>
            <Head title={`${client.name} - Bookings - Admin`} />
            <ClientHero client={client} title={`${client.name} — Bookings`} description="All booking-related information for this client." />
            <ClientSubNav clientId={client.id} active="bookings" />

            <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Bookings" value={stats.bookingsCount} hint="Total records" icon={CalendarIcon} />
                <StatCard label="Vehicles" value={stats.vehiclesCount} hint="Saved vehicles" icon={CarIcon} />
                <StatCard label="Job cards" value={stats.jobCardsCount} hint="Linked jobs" icon={WrenchIcon} />
                <StatCard label="Product orders" value={stats.productOrdersCount} hint="Order records" icon={FileTextIcon} />
            </div>

            <div className="space-y-4">
                {bookings.length === 0 ? <div className={`${cardClass} px-6 py-12 text-center`}><p className="text-sm font-medium text-ink">No bookings found</p><p className="mt-1 text-sm text-muted">This client has no booking records yet.</p></div> : null}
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
                                {b.jobCard ? <Link href={jobCardsShow(b.jobCard.id).url} className="border border-brand/25 bg-brand-soft px-3 py-2 text-xs font-semibold text-brand hover:bg-brand hover:text-white transition-colors">Job card: {b.jobCard.jobCardId}</Link> : <span className="border border-line bg-mist/40 px-3 py-2 text-xs font-medium text-muted">No job card</span>}
                            </div>
                        </div>

                        <div className="grid gap-px bg-line md:grid-cols-2 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,0.9fr)_minmax(0,0.75fr)_minmax(0,1.05fr)]">
                            {[
                                { label: 'Services', value: !b.jobCard ? <p className="text-sm text-muted">No job card</p> : b.jobCard.services.length === 0 ? <p className="text-sm text-muted">No services on job card</p> : <ul className="space-y-1.5">{b.jobCard.services.map((s) => <li key={s.id} className="flex justify-between gap-3 text-sm"><span className="text-ink">{label(s.name)}</span>{s.price > 0 ? <span className="shrink-0 text-muted">{money(s.price)}</span> : null}</li>)}</ul> },
                                { label: 'Vehicle', value: <><p className="text-sm font-medium text-ink">{b.car}</p><p className="mt-1 text-xs text-muted">{[b.vehicleBrand, b.vehicleModel, b.vehicleYear].filter(Boolean).join(' ') || humanize(b.vehicleType)}{b.registration ? ` · ${b.registration}` : ''}</p></> },
                                { label: 'Schedule', value: <><p className="text-sm font-medium text-ink">{b.preferredDate ?? '-'}</p><p className="mt-1 text-xs text-muted">{b.slot || '-'}</p></> },
                                { label: 'Contact snapshot', value: (
                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-sm font-semibold text-ink">{b.name}</p>
                                            <p className="mt-0.5 text-[11px] text-muted">Booking contact details</p>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2.5 text-sm">
                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-brand-soft text-brand">
                                                    <PhoneIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                                </span>
                                                {b.phone ? <a href={`tel:${b.phone}`} className="font-medium text-ink hover:text-brand" dir="ltr">{b.phone}</a> : <span className="text-muted">No phone</span>}
                                            </div>
                                            <div className="flex items-center gap-2.5 text-sm">
                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-mist text-muted">
                                                    <MailIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                                </span>
                                                {b.email ? <a href={`mailto:${b.email}`} className="min-w-0 truncate text-muted hover:text-brand" title={b.email}>{b.email}</a> : <span className="text-muted">No email</span>}
                                            </div>
                                        </div>
                                    </div>
                                ) },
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

ClientBookings.layout = (page: ReactNode) => <AdminLayout title="Client bookings">{page}</AdminLayout>;
