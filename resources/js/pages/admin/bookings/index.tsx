import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import {
    ActionMenu,
    AdminPageHeader,
    Badge,
    btnPrimary,
    btnSecondary,
    cardClass,
    inputClass,
    Pagination,
    type ActionMenuItem,
} from '@/components/admin/AdminUi';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import {
    bookingTones,
    humanize,
    type Localized,
    type Paginator,
} from '@/lib/adminTypes';
import {
    create as bookingsCreate,
    destroy as bookingsDestroy,
    index as bookingsIndex,
    show as bookingsShow,
} from '@/routes/admin/bookings';

type BookingRow = {
    id: number;
    reference: string;
    name: string;
    phone: string;
    car: string;
    vehicleType: string;
    serviceSlug: string | null;
    serviceTitle: Localized | null;
    services: { slug: string | null; name: Localized; price: number }[];
    totalPrice: number;
    preferredDate: string | null;
    slot: string;
    status: string;
    createdAt: string | null;
};

type Props = {
    bookings: Paginator<BookingRow>;
    filters: { q: string; status: string };
    statuses: string[];
};

function BookingsIndex({ bookings, filters, statuses }: Props) {
    const [values, setValues] = useState(filters);
    const { can } = useAdminPermissions();
    const serviceNames = (booking: BookingRow): string => {
        const names = booking.services
            .map((line) => line.name.en?.trim() || line.name.bn?.trim() || '')
            .filter((name) => name !== '');

        if (names.length > 0) {
            return names.join(' · ');
        }

        return (
            booking.serviceTitle?.en ??
            booking.serviceSlug ??
            'No service selected'
        );
    };

    const bookingActions = (booking: BookingRow): ActionMenuItem[] => {
        const items: ActionMenuItem[] = [];

        if (can('bookings.view')) {
            items.push({
                label: 'View details',
                href: bookingsShow(booking.id).url,
            });
        }

        if (can('bookings.delete')) {
            items.push({
                type: 'delete',
                url: bookingsDestroy(booking.id).url,
                title: 'Delete this booking?',
                description: `Booking ${booking.reference} for ${booking.name} will be permanently removed.`,
            });
        }

        return items;
    };

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.get(
            bookingsIndex().url,
            Object.fromEntries(
                Object.entries(values).filter(([, value]) => value !== ''),
            ),
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Bookings — Admin" />
            <AdminPageHeader
                eyebrow="Operations"
                title="Bookings"
                description="Service booking requests submitted from the website or added by staff."
                actions={
                    can('bookings.create') ? (
                        <Link
                            href={bookingsCreate().url}
                            className={btnPrimary}
                        >
                            + New booking
                        </Link>
                    ) : null
                }
            />

            <form
                onSubmit={applyFilters}
                className={`${cardClass} mb-5 grid gap-3 p-4 sm:grid-cols-[1fr_200px_auto_auto]`}
            >
                <input
                    type="search"
                    placeholder="Search reference, name, phone or car…"
                    value={values.q}
                    onChange={(e) =>
                        setValues({ ...values, q: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Search bookings"
                />
                <select
                    value={values.status}
                    onChange={(e) =>
                        setValues({ ...values, status: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Filter by status"
                >
                    <option value="">All statuses</option>
                    {statuses.map((status) => (
                        <option key={status} value={status}>
                            {humanize(status)}
                        </option>
                    ))}
                </select>
                <button type="submit" className={btnPrimary}>
                    Apply
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setValues({ q: '', status: '' });
                        router.get(
                            bookingsIndex().url,
                            {},
                            { preserveState: true, replace: true },
                        );
                    }}
                    className={btnSecondary}
                >
                    Reset
                </button>
            </form>

            <div className={cardClass}>
                <div className="admin-no-scrollbar hidden overflow-x-auto xl:block">
                    <table className="w-full min-w-[920px] text-left">
                        <thead className="bg-mist/60 text-xs tracking-[0.08em] text-muted uppercase">
                            <tr>
                                <th className="px-4 py-3 font-semibold">
                                    Reference
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Customer
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Vehicle & service
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Schedule
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Status
                                </th>
                                <th className="px-4 py-3 text-right font-semibold">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {bookings.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-12 text-center text-sm text-muted"
                                    >
                                        No bookings match these filters.
                                    </td>
                                </tr>
                            ) : null}
                            {bookings.data.map((booking) => {
                                const actions = bookingActions(booking);

                                return (
                                    <tr
                                        key={booking.id}
                                        className="align-middle"
                                    >
                                        <td className="px-4 py-3">
                                            <p className="font-mono text-sm font-semibold text-ink">
                                                {booking.reference}
                                            </p>
                                            <p className="mt-1 text-sm text-muted">
                                                {booking.createdAt}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-sm font-semibold text-ink">
                                                {booking.name}
                                            </p>
                                            <p
                                                className="text-sm text-muted"
                                                dir="ltr"
                                            >
                                                {booking.phone}
                                            </p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="text-sm text-ink">
                                                {booking.car}
                                            </p>
                                            <p className="mt-0.5 text-sm text-muted">
                                                {serviceNames(booking)}
                                            </p>
                                            {booking.totalPrice > 0 ? (
                                                <p className="mt-0.5 text-xs font-semibold text-ink tabular-nums">
                                                    ৳
                                                    {booking.totalPrice.toLocaleString(
                                                        'en-US',
                                                    )}
                                                </p>
                                            ) : null}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-muted">
                                            <p className="font-semibold text-ink">
                                                {booking.preferredDate}
                                            </p>
                                            <p>{booking.slot}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <Badge
                                                tone={
                                                    (bookingTones[
                                                        booking.status
                                                    ] ?? 'slate') as never
                                                }
                                            >
                                                {humanize(booking.status)}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap">
                                            <div className="inline-flex justify-end">
                                                {actions.length > 0 ? (
                                                    <ActionMenu
                                                        items={actions}
                                                        label={`Actions for ${booking.reference}`}
                                                    />
                                                ) : (
                                                    <span className="text-sm text-muted/60">
                                                        —
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div className="divide-y divide-line xl:hidden">
                    {bookings.data.length === 0 ? (
                        <p className="px-4 py-10 text-center text-sm text-muted">
                            No bookings match these filters.
                        </p>
                    ) : null}
                    {bookings.data.map((booking) => {
                        const actions = bookingActions(booking);

                        return (
                            <div key={booking.id} className="p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="font-mono text-sm font-semibold text-ink">
                                            {booking.reference}
                                        </p>
                                        <p className="mt-0.5 text-sm text-muted">
                                            {booking.createdAt}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <Badge
                                            tone={
                                                (bookingTones[booking.status] ??
                                                    'slate') as never
                                            }
                                        >
                                            {humanize(booking.status)}
                                        </Badge>
                                        {actions.length > 0 ? (
                                            <ActionMenu
                                                items={actions}
                                                label={`Actions for ${booking.reference}`}
                                            />
                                        ) : null}
                                    </div>
                                </div>
                                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3 text-sm">
                                    <div>
                                        <dt className="text-muted">Customer</dt>
                                        <dd className="font-semibold text-ink">
                                            {booking.name}
                                        </dd>
                                        <dd className="text-muted" dir="ltr">
                                            {booking.phone}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-muted">Vehicle</dt>
                                        <dd className="text-ink">
                                            {booking.car}
                                        </dd>
                                        <dd className="text-muted">
                                            {serviceNames(booking)}
                                        </dd>
                                        {booking.totalPrice > 0 ? (
                                            <dd className="font-semibold text-ink tabular-nums">
                                                ৳
                                                {booking.totalPrice.toLocaleString(
                                                    'en-US',
                                                )}
                                            </dd>
                                        ) : null}
                                    </div>
                                    <div className="col-span-2">
                                        <dt className="text-muted">Schedule</dt>
                                        <dd className="font-semibold text-ink">
                                            {booking.preferredDate}
                                        </dd>
                                        <dd className="text-muted">
                                            {booking.slot}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        );
                    })}
                </div>

                <Pagination paginator={bookings} />
            </div>
        </>
    );
}

BookingsIndex.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default BookingsIndex;
