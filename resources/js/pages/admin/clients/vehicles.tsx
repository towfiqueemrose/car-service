import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { cardClass } from '@/components/admin/AdminUi';
import { CalendarIcon, CarIcon, FileTextIcon, WrenchIcon } from '@/components/icons';
import { AdminLayout } from '@/layouts/AdminLayout';
import { humanize } from '@/lib/adminTypes';
import { ClientHero, ClientSubNav, StatCard, type ClientDetail, type ClientStats } from './partials';

type VehicleRow = { id: number; registration: string; car: string; vehicleType: string; createdAt: string | null };
type Props = { client: ClientDetail; stats: ClientStats; vehicles: VehicleRow[] };

export default function ClientVehicles({ client, stats, vehicles }: Props) {
    return (
        <>
            <Head title={`${client.name} - Vehicles - Admin`} />
            <ClientHero client={client} title={`${client.name} — Vehicles`} description="All vehicle-related information for this client." />
            <ClientSubNav clientId={client.id} active="vehicles" />

            <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Vehicles" value={stats.vehiclesCount} hint="Saved vehicles" icon={CarIcon} />
                <StatCard label="Bookings" value={stats.bookingsCount} hint="Total bookings" icon={CalendarIcon} />
                <StatCard label="Job cards" value={stats.jobCardsCount} hint="Linked jobs" icon={WrenchIcon} />
                <StatCard label="Product orders" value={stats.productOrdersCount} hint="Order records" icon={FileTextIcon} />
            </div>

            <div className={cardClass}>
                <div className="border-b border-line px-5 py-4">
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Garage</p>
                    <h2 className="headline mt-1 text-xl text-ink">Vehicles</h2>
                </div>
                <div className="admin-no-scrollbar hidden overflow-x-auto xl:block">
                    <table className="w-full min-w-[860px] table-fixed text-left">
                        <colgroup>
                            <col className="w-[28%]" />
                            <col className="w-[28%]" />
                            <col className="w-[14%]" />
                            <col className="w-[22%]" />
                            <col className="w-[8%]" />
                        </colgroup>
                        <thead className="bg-mist/60 text-xs tracking-[0.08em] text-muted uppercase">
                            <tr>
                                <th className="px-5 py-3 font-semibold">Vehicle</th>
                                <th className="px-5 py-3 font-semibold">Registration</th>
                                <th className="px-5 py-3 font-semibold">Type</th>
                                <th className="px-5 py-3 font-semibold">Added</th>
                                <th className="px-5 py-3 text-right font-semibold">ID</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {vehicles.length === 0 ? <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-muted">No vehicles found for this client.</td></tr> : null}
                            {vehicles.map((v) => (
                                <tr key={v.id} className="group align-middle">
                                    <td className="px-5 py-4">
                                        <Link href={`/admin/clients/${client.id}/vehicles/${v.id}`} className="flex items-center gap-3">
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-mist text-muted transition-colors group-hover:bg-brand-soft group-hover:text-brand"><CarIcon className="h-4 w-4" aria-hidden="true" /></span>
                                            <div className="min-w-0">
                                                <span className="block truncate text-sm font-semibold text-ink transition-colors group-hover:text-brand">{v.car}</span>
                                                <span className="mt-0.5 block text-xs text-muted">View service history</span>
                                            </div>
                                        </Link>
                                    </td>
                                    <td className="px-5 py-4 text-sm font-medium text-ink whitespace-nowrap"><Link href={`/admin/clients/${client.id}/vehicles/${v.id}`} className="hover:text-brand">{v.registration}</Link></td>
                                    <td className="px-5 py-4 whitespace-nowrap"><span className="inline-flex border border-line bg-mist/40 px-2 py-1 text-xs font-medium text-muted">{humanize(v.vehicleType)}</span></td>
                                    <td className="px-5 py-4 text-sm text-muted whitespace-nowrap">{v.createdAt ?? '-'}</td>
                                    <td className="px-5 py-4 text-right text-sm text-muted whitespace-nowrap">#{v.id}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="divide-y divide-line xl:hidden">
                    {vehicles.length === 0 ? <p className="px-5 py-10 text-center text-sm text-muted">No vehicles found for this client.</p> : null}
                    {vehicles.map((v) => (
                        <Link key={v.id} href={`/admin/clients/${client.id}/vehicles/${v.id}`} className="block p-4 transition-colors hover:bg-mist/20">
                            <div className="flex items-start gap-3">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-mist text-muted"><CarIcon className="h-5 w-5" aria-hidden="true" /></span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="text-sm font-semibold text-ink">{v.car}</p>
                                        <span className="text-xs text-muted">#{v.id}</span>
                                    </div>
                                    <p className="mt-1 text-sm text-muted">{v.registration}</p>
                                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted"><span className="border border-line bg-mist/40 px-2 py-1">{humanize(v.vehicleType)}</span><span className="px-1 py-1">{v.createdAt ?? '-'}</span></div>
                                    <p className="mt-2 text-xs font-semibold text-brand">View service history</p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </>
    );
}

ClientVehicles.layout = (page: ReactNode) => <AdminLayout title="Client vehicles">{page}</AdminLayout>;
