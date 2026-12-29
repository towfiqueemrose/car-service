import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    ActionMenu,
    AdminPageHeader,
    Badge,
    btnPrimary,
    btnSecondary,
    cardClass,
    type ActionMenuItem,
} from '@/components/admin/AdminUi';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import { bookingTones, humanize, messageTones } from '@/lib/adminTypes';
import {
    create as bookingCreate,
    index as bookingsIndex,
    show as bookingShow,
} from '@/routes/admin/bookings';
import {
    edit as messageEdit,
    index as messagesIndex,
} from '@/routes/admin/messages';
import {
    create as productCreate,
    index as productsIndex,
} from '@/routes/admin/products';
import { index as rolesIndex } from '@/routes/admin/roles';
import {
    create as serviceCreate,
    index as servicesIndex,
} from '@/routes/admin/services';
import { index as jobCardsIndex } from '@/routes/admin/job-cards';
import { index as usersIndex } from '@/routes/admin/users';

type DashboardProps = {
    stats: {
        products: number;
        activeProducts: number;
        lowStock: number;
        outOfStock: number;
        services: number;
        pendingBookings: number;
        unreadMessages: number;
        activeJobs: number;
        customers: number;
        roles: number;
    };
    recentBookings: {
        id: number;
        reference: string;
        name: string;
        phone: string;
        car: string;
        preferredDate: string | null;
        slot: string;
        status: string;
        createdAt: string | null;
    }[];
    recentMessages: {
        id: number;
        reference: string;
        name: string;
        car: string;
        status: string;
        createdAt: string | null;
    }[];
};

function StatCard({
    label,
    value,
    note,
    href,
}: {
    label: string;
    value: number | string;
    note?: string;
    href: string;
}) {
    return (
        <Link
            href={href}
            className={`${cardClass} group block p-5 transition-colors hover:border-brand`}
        >
            <p className="text-xs font-semibold tracking-[0.12em] text-muted uppercase">
                {label}
            </p>
            <p className="headline mt-2 text-3xl text-ink tabular-nums">
                {value}
            </p>
            {note ? (
                <p className="mt-1 text-sm text-muted group-hover:text-brand">
                    {note}
                </p>
            ) : null}
        </Link>
    );
}

function Dashboard({ stats, recentBookings, recentMessages }: DashboardProps) {
    const { can } = useAdminPermissions();

    const recentBookingActions = (
        booking: DashboardProps['recentBookings'][number],
    ): ActionMenuItem[] =>
        can('bookings.view')
            ? [
                  {
                      label: 'View details',
                      href: bookingShow(booking.id).url,
                  },
              ]
            : [];

    const recentMessageActions = (
        message: DashboardProps['recentMessages'][number],
    ): ActionMenuItem[] =>
        can('messages.update')
            ? [
                  {
                      label: 'Open message',
                      href: messageEdit(message.id).url,
                  },
              ]
            : [];

    const cards: {
        label: string;
        value: number;
        note: string;
        href: string;
    }[] = [];

    if (can('products.view')) {
        cards.push(
            {
                label: 'Products',
                value: stats.products,
                note: `${stats.activeProducts} active in shop`,
                href: productsIndex().url,
            },
            {
                label: 'Stock alerts',
                value: stats.lowStock + stats.outOfStock,
                note: `${stats.lowStock} low · ${stats.outOfStock} out of stock`,
                href: productsIndex().url,
            },
        );
    }

    if (can('services.view')) {
        cards.push({
            label: 'Services',
            value: stats.services,
            note: 'Bookable services in catalog',
            href: servicesIndex().url,
        });
    }

    if (can('bookings.view')) {
        cards.push({
            label: 'Pending bookings',
            value: stats.pendingBookings,
            note: 'Awaiting confirmation',
            href: bookingsIndex().url,
        });
    }

    if (can('messages.view')) {
        cards.push({
            label: 'Unread messages',
            value: stats.unreadMessages,
            note: 'New contact inquiries',
            href: messagesIndex().url,
        });
    }

    if (can('job-cards.view')) {
        cards.push({
            label: 'Active job cards',
            value: stats.activeJobs,
            note: 'Not yet delivered',
            href: jobCardsIndex().url,
        });
    }

    if (can('users.view')) {
        cards.push({
            label: 'Customers',
            value: stats.customers,
            note: 'Accounts without staff roles',
            href: usersIndex().url,
        });
    }

    if (can('roles.view')) {
        cards.push({
            label: 'Roles',
            value: stats.roles,
            note: 'Permission groups configured',
            href: rolesIndex().url,
        });
    }

    const showBookings = can('bookings.view');
    const showMessages = can('messages.view');

    return (
        <>
            <Head title="Admin Dashboard" />

            <AdminPageHeader
                eyebrow="Overview"
                title="Dashboard"
                description="A quick snapshot of the storefront, bookings, messages and workshop activity."
                actions={
                    <>
                        {can('bookings.create') ? (
                            <Link
                                href={bookingCreate().url}
                                className={btnSecondary}
                            >
                                New booking
                            </Link>
                        ) : null}
                        {can('products.create') ? (
                            <Link
                                href={productCreate().url}
                                className={btnPrimary}
                            >
                                + Add product
                            </Link>
                        ) : null}
                        {can('services.create') ? (
                            <Link
                                href={serviceCreate().url}
                                className={btnPrimary}
                            >
                                + Add service
                            </Link>
                        ) : null}
                    </>
                }
            />

            {cards.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map((card) => (
                        <StatCard key={card.label} {...card} />
                    ))}
                </div>
            ) : (
                <div className={`${cardClass} p-6 text-sm text-muted`}>
                    Your role does not have access to any workspace areas yet.
                    Ask a super admin to assign permissions to your role.
                </div>
            )}

            {showBookings || showMessages ? (
                <div className="mt-8 grid gap-6 xl:grid-cols-2">
                    {showBookings ? (
                        <section className={`${cardClass} overflow-hidden`}>
                            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                                <h2 className="headline text-xl text-ink">
                                    Recent bookings
                                </h2>
                                <Link
                                    href={bookingsIndex().url}
                                    className="text-sm font-semibold text-brand hover:text-ink"
                                >
                                    View all →
                                </Link>
                            </div>
                            {recentBookings.length === 0 ? (
                                <p className="px-5 py-10 text-center text-sm text-muted">
                                    No bookings yet.
                                </p>
                            ) : (
                                <>
                                    <div className="admin-no-scrollbar hidden overflow-x-auto xl:block">
                                        <table className="w-full min-w-[520px] text-left">
                                            <thead className="bg-mist/60 text-xs tracking-[0.08em] text-muted uppercase">
                                                <tr>
                                                    <th className="px-5 py-2.5 font-semibold">
                                                        Reference
                                                    </th>
                                                    <th className="px-5 py-2.5 font-semibold">
                                                        Customer
                                                    </th>
                                                    <th className="px-5 py-2.5 font-semibold">
                                                        Schedule
                                                    </th>
                                                    <th className="px-5 py-2.5 font-semibold">
                                                        Status
                                                    </th>
                                                    <th className="px-5 py-2.5" />
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-line">
                                                {recentBookings.map(
                                                    (booking) => {
                                                        const actions =
                                                            recentBookingActions(
                                                                booking,
                                                            );

                                                        return (
                                                        <tr key={booking.id}>
                                                            <td className="px-5 py-3 font-mono text-sm text-ink">
                                                                {
                                                                    booking.reference
                                                                }
                                                            </td>
                                                            <td className="px-5 py-3">
                                                                <p className="text-sm font-semibold text-ink">
                                                                    {
                                                                        booking.name
                                                                    }
                                                                </p>
                                                                <p className="text-sm text-muted">
                                                                    {
                                                                        booking.car
                                                                    }
                                                                </p>
                                                            </td>
                                                            <td className="px-5 py-3 text-sm text-muted">
                                                                <p>
                                                                    {
                                                                        booking.preferredDate
                                                                    }
                                                                </p>
                                                                <p>
                                                                    {
                                                                        booking.slot
                                                                    }
                                                                </p>
                                                            </td>
                                                            <td className="px-5 py-3">
                                                                <Badge
                                                                    tone={
                                                                        (bookingTones[
                                                                            booking
                                                                                .status
                                                                        ] ??
                                                                            'slate') as never
                                                                    }
                                                                >
                                                                    {humanize(
                                                                        booking.status,
                                                                    )}
                                                                </Badge>
                                                            </td>
                                                            <td className="px-5 py-3 text-right">
                                                                {actions.length >
                                                                0 ? (
                                                                    <div className="inline-flex justify-end">
                                                                        <ActionMenu
                                                                            items={
                                                                                actions
                                                                            }
                                                                            label={`Actions for ${booking.reference}`}
                                                                        />
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-sm text-muted/60">
                                                                        —
                                                                    </span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                        );
                                                    },
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                    <ul className="divide-y divide-line xl:hidden">
                                        {recentBookings.map((booking) => {
                                            const actions =
                                                recentBookingActions(booking);

                                            return (
                                            <li
                                                key={booking.id}
                                                className="px-5 py-4"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="font-mono text-sm text-ink">
                                                            {booking.reference}
                                                        </p>
                                                        <p className="mt-1 text-sm font-semibold text-ink">
                                                            {booking.name}
                                                        </p>
                                                        <p className="text-sm text-muted">
                                                            {booking.car}
                                                        </p>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-2">
                                                        <Badge
                                                            tone={
                                                                (bookingTones[
                                                                    booking
                                                                        .status
                                                                ] ??
                                                                    'slate') as never
                                                            }
                                                        >
                                                            {humanize(
                                                                booking.status,
                                                            )}
                                                        </Badge>
                                                        {actions.length > 0 ? (
                                                            <ActionMenu
                                                                items={actions}
                                                                label={`Actions for ${booking.reference}`}
                                                            />
                                                        ) : null}
                                                    </div>
                                                </div>
                                                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
                                                    <span>
                                                        {booking.preferredDate}{' '}
                                                        · {booking.slot}
                                                    </span>
                                                </div>
                                            </li>
                                            );
                                        })}
                                    </ul>
                                </>
                            )}
                        </section>
                    ) : null}

                    {showMessages ? (
                        <section className={`${cardClass} overflow-hidden`}>
                            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                                <h2 className="headline text-xl text-ink">
                                    Recent messages
                                </h2>
                                <Link
                                    href={messagesIndex().url}
                                    className="text-sm font-semibold text-brand hover:text-ink"
                                >
                                    View all →
                                </Link>
                            </div>
                            {recentMessages.length === 0 ? (
                                <p className="px-5 py-10 text-center text-sm text-muted">
                                    No messages yet.
                                </p>
                            ) : (
                                <ul className="divide-y divide-line">
                                    {recentMessages.map((message) => {
                                        const actions =
                                            recentMessageActions(message);

                                        return (
                                        <li
                                            key={message.id}
                                            className="flex items-start justify-between gap-4 px-5 py-3.5"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-ink">
                                                    {message.name}
                                                    <span className="ml-2 font-mono text-sm font-normal text-muted">
                                                        {message.reference}
                                                    </span>
                                                </p>
                                                <p className="mt-0.5 truncate text-sm text-muted">
                                                    {message.car} ·{' '}
                                                    {message.createdAt}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-3">
                                                <Badge
                                                    tone={
                                                        (messageTones[
                                                            message.status
                                                        ] ?? 'slate') as never
                                                    }
                                                >
                                                    {humanize(message.status)}
                                                </Badge>
                                                {actions.length > 0 ? (
                                                    <ActionMenu
                                                        items={actions}
                                                        label={`Actions for ${message.reference}`}
                                                    />
                                                ) : null}
                                            </div>
                                        </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>
                    ) : null}
                </div>
            ) : null}
        </>
    );
}

Dashboard.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default Dashboard;
