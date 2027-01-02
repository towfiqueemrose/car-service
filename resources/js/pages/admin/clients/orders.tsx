import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { cardClass } from '@/components/admin/AdminUi';
import { CalendarIcon, CarIcon, FileTextIcon, WrenchIcon } from '@/components/icons';
import { AdminLayout } from '@/layouts/AdminLayout';
import { ClientHero, ClientSubNav, StatCard, type ClientDetail, type ClientStats } from './partials';

type Props = { client: ClientDetail; stats: ClientStats; orders: Array<Record<string, unknown>>; productOrdersAvailable: boolean };

export default function ClientOrders({ client, stats, orders, productOrdersAvailable }: Props) {
    return (
        <>
            <Head title={`${client.name} - Product Orders - Admin`} />
            <ClientHero client={client} title={`${client.name} — Product Orders`} description="All product-order-related information for this client." />
            <ClientSubNav clientId={client.id} active="orders" />

            <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Product orders" value={productOrdersAvailable ? stats.productOrdersCount : 'N/A'} hint={productOrdersAvailable ? 'Order records' : 'Module not available'} icon={FileTextIcon} />
                <StatCard label="Bookings" value={stats.bookingsCount} hint="Total bookings" icon={CalendarIcon} />
                <StatCard label="Vehicles" value={stats.vehiclesCount} hint="Saved vehicles" icon={CarIcon} />
                <StatCard label="Job cards" value={stats.jobCardsCount} hint="Linked jobs" icon={WrenchIcon} />
            </div>

            <div className={cardClass}>
                <div className="border-b border-line px-5 py-4">
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Commerce</p>
                    <h2 className="headline mt-1 text-xl text-ink">Product orders</h2>
                </div>

                {!productOrdersAvailable ? (
                    <div className="px-6 py-12">
                        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
                            <span className="flex h-14 w-14 items-center justify-center bg-mist text-muted"><FileTextIcon className="h-6 w-6" aria-hidden="true" /></span>
                            <p className="mt-4 text-base font-semibold text-ink">Product order module is not available yet</p>
                            <p className="mt-2 text-sm leading-relaxed text-muted">This project currently has product catalog data, but there is no product order model/table or order flow. This page is intentionally kept as a dedicated section so order records can be shown here when the module is added.</p>
                        </div>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                        <p className="text-sm font-medium text-ink">No product orders found</p>
                        <p className="mt-1 text-sm text-muted">This client has not placed any product orders.</p>
                    </div>
                ) : (
                    <div className="p-5 text-sm text-muted">Orders will appear here.</div>
                )}
            </div>
        </>
    );
}

ClientOrders.layout = (page: ReactNode) => <AdminLayout title="Client product orders">{page}</AdminLayout>;
