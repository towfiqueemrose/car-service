import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import {
    ActionMenu,
    Badge,
    btnPrimary,
    cardClass,
    inputClass,
    type ActionMenuItem,
} from '@/components/admin/AdminUi';
import {
    ArrowLeftIcon,
    CalendarIcon,
    CarIcon,
    CheckIcon,
    ClockIcon,
    FileTextIcon,
    MailIcon,
    PhoneIcon,
    UserIcon,
    WrenchIcon,
} from '@/components/icons';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import {
    bookingTones,
    humanize,
    jobTones,
    type Localized,
} from '@/lib/adminTypes';
import { show as jobCardsShow } from '@/routes/admin/job-cards';
import {
    cancel as bookingsCancel,
    confirm as bookingsConfirm,
    destroy as bookingsDestroy,
    index as bookingsIndex,
} from '@/routes/admin/bookings';
import { update as bookingsNotesUpdate } from '@/routes/admin/bookings/notes';

type BookingDetails = {
    id: number;
    reference: string;
    name: string;
    phone: string;
    email: string | null;
    car: string;
    vehicleType: string;
    vehicleLabel: Localized | string | null;
    serviceSlug: string | null;
    serviceTitle: Localized | null;
    serviceEstimatedTime: Localized | null;
    servicePrice: number | null;
    serviceBannerImage: string | null;
    preferredDate: string | null;
    slot: string;
    notes: string | null;
    status: string;
    adminNotes: string | null;
    createdAt: string | null;
    registration: string | null;
    confirmedAt: string | null;
    cancelledAt: string | null;
    cancellationReason: string | null;
    jobCardId: string | null;
    jobCardDatabaseId: number | null;
    jobCardStatus: string | null;
};

type Props = {
    booking: BookingDetails;
    statuses: string[];
};

const BOOKING_FLOW = [
    { key: 'pending', label: 'Pending', hint: 'Request received' },
    { key: 'confirmed', label: 'Confirmed', hint: 'Slot confirmed' },
    { key: 'in_progress', label: 'In progress', hint: 'Service underway' },
    { key: 'completed', label: 'Completed', hint: 'Vehicle handed over' },
] as const;

function localizedLabel(
    value: Localized | string | null,
    fallback: string,
): string {
    if (typeof value === 'string' && value.trim() !== '') {
        return value;
    }

    if (value && typeof value === 'object') {
        return value.en?.trim() || value.bn?.trim() || fallback;
    }

    return fallback;
}

function formatDisplayDate(value: string | null): string {
    if (!value) {
        return '—';
    }

    const parsed = new Date(`${value}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function formatDisplayDateTime(value: string | null): string {
    if (!value) {
        return '—';
    }

    const parsed = new Date(value.replace(' ', 'T'));

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

function formatPrice(value: number | null): string | null {
    if (value === null || Number.isNaN(value)) {
        return null;
    }

    return `৳${value.toLocaleString('en-US')}`;
}

function DetailRow({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div>
            <dt className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                {label}
            </dt>
            <dd className="mt-1 text-[15px] leading-relaxed text-ink">
                {children}
            </dd>
        </div>
    );
}

function BookingShow({ booking }: Props) {
    const { can } = useAdminPermissions();
    const canUpdate = can('bookings.update');
    const notesForm = useForm({ adminNotes: booking.adminNotes ?? '' });
    const [actionBusy, setActionBusy] = useState<'confirm' | 'cancel' | null>(
        null,
    );
    const actionItems: ActionMenuItem[] = [];

    if (booking.jobCardDatabaseId && can('job-cards.view')) {
        actionItems.push({
            label: 'View job card',
            href: jobCardsShow(booking.jobCardDatabaseId).url,
        });
    }

    actionItems.push({
        label: 'Call customer',
        href: `tel:${booking.phone}`,
    });

    if (booking.email) {
        actionItems.push({
            label: 'Email customer',
            href: `mailto:${booking.email}`,
        });
    } else {
        actionItems.push({
            type: 'button',
            label: 'Email customer',
            disabled: true,
            onClick: () => {},
        });
    }

    if (can('bookings.delete')) {
        actionItems.push({
            type: 'delete',
            url: bookingsDestroy(booking.id).url,
            title: 'Delete this booking?',
            description: `Booking ${booking.reference} for ${booking.name} and its linked job card (${booking.jobCardId ?? 'none'}) will be permanently removed.`,
        });
    }

    const statusTone = bookingTones[booking.status] ?? 'slate';
    const isCancelled = booking.status === 'cancelled';
    const activeIndex = BOOKING_FLOW.findIndex(
        (step) => step.key === booking.status,
    );
    const canCancel = ['pending', 'confirmed', 'in_progress'].includes(
        booking.status,
    );

    const confirmBooking = () => {
        if (actionBusy) {
            return;
        }

        setActionBusy('confirm');
        router.put(
            bookingsConfirm(booking.id).url,
            {},
            {
                preserveScroll: true,
                onFinish: () => setActionBusy(null),
            },
        );
    };

    const cancelBooking = () => {
        if (actionBusy) {
            return;
        }

        const reason = window.prompt(
            'Cancel this booking and its linked job card?\nOptional reason:',
            '',
        );

        if (reason === null) {
            return;
        }

        setActionBusy('cancel');
        router.put(
            bookingsCancel(booking.id).url,
            { reason },
            {
                preserveScroll: true,
                onFinish: () => setActionBusy(null),
            },
        );
    };

    const submitNotes = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        notesForm.put(bookingsNotesUpdate(booking.id).url, {
            preserveScroll: true,
        });
    };
    const vehicleTypeName = localizedLabel(
        booking.vehicleLabel,
        booking.vehicleType,
    );
    const serviceName = booking.serviceSlug
        ? localizedLabel(booking.serviceTitle, booking.serviceSlug)
        : null;
    const serviceDuration = booking.serviceEstimatedTime
        ? localizedLabel(booking.serviceEstimatedTime, '')
        : '';
    const servicePrice = formatPrice(booking.servicePrice);
    const initials =
        booking.name
            .split(/\s+/)
            .filter(Boolean)
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase() || '?';
    const hasEmail = Boolean(booking.email);

    return (
        <>
            <Head title={`Booking ${booking.reference} — Admin`} />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href={bookingsIndex().url}
                    className="inline-flex h-10 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
                >
                    <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                    All bookings
                </Link>
                <ActionMenu
                    items={actionItems}
                    label={`Actions for booking ${booking.reference}`}
                />
            </div>

            <section className="relative overflow-hidden border border-line bg-ink text-white">
                <div
                    className="grid-lines absolute inset-0 opacity-60"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full border-[26px] border-brand/20"
                    aria-hidden="true"
                />
                <div className="relative p-6 sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-5">
                        <div>
                            <p className="eyebrow">
                                <span
                                    className="h-2 w-2 bg-brand"
                                    aria-hidden="true"
                                />
                                Booking details
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                                <h1 className="headline text-3xl text-white sm:text-[2.1rem]">
                                    {booking.reference}
                                </h1>
                                <Badge tone={statusTone as never}>
                                    {humanize(booking.status)}
                                </Badge>
                            </div>
                            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/55">
                                <span>
                                    Submitted{' '}
                                    {formatDisplayDateTime(booking.createdAt)}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>Booking #{booking.id}</span>
                            </p>
                        </div>
                    </div>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <CalendarIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Preferred date
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {formatDisplayDate(booking.preferredDate)}
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <ClockIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Time slot
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {booking.slot}
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <CarIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Vehicle
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {booking.car}
                            </p>
                            <p className="mt-0.5 text-xs text-white/45">
                                {vehicleTypeName}
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <WrenchIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Service
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {serviceName ?? 'Not selected'}
                            </p>
                            {serviceDuration || servicePrice ? (
                                <p className="mt-0.5 text-xs text-white/45">
                                    {[serviceDuration, servicePrice]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </p>
                            ) : null}
                        </div>
                    </div>
                </div>
            </section>

            <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
                <div className="space-y-6">
                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <UserIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">
                                Customer
                            </h2>
                        </div>
                        <div className="p-5">
                            <div className="flex flex-wrap items-center gap-4">
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-ink text-sm font-semibold text-white">
                                    {initials}
                                </span>
                                <div className="min-w-0">
                                    <p className="text-lg font-semibold text-ink">
                                        {booking.name}
                                    </p>
                                    <p className="mt-0.5 text-sm text-muted">
                                        Main contact for this booking
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
                                <a
                                    href={`tel:${booking.phone}`}
                                    className="group flex items-center gap-3"
                                >
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-white text-brand transition-colors group-hover:border-brand group-hover:bg-brand-soft">
                                        <PhoneIcon
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                            Phone
                                        </span>
                                        <span
                                            className="mt-0.5 block text-sm font-semibold text-ink transition-colors group-hover:text-brand"
                                            dir="ltr"
                                        >
                                            {booking.phone}
                                        </span>
                                    </span>
                                </a>

                                {hasEmail ? (
                                    <a
                                        href={`mailto:${booking.email}`}
                                        className="group flex items-center gap-3"
                                    >
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-white text-brand transition-colors group-hover:border-brand group-hover:bg-brand-soft">
                                            <MailIcon
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                                Email
                                            </span>
                                            <span className="mt-0.5 block truncate text-sm font-semibold text-ink transition-colors group-hover:text-brand">
                                                {booking.email}
                                            </span>
                                        </span>
                                    </a>
                                ) : (
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-mist text-muted">
                                            <MailIcon
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span>
                                            <span className="block text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                                Email
                                            </span>
                                            <span className="mt-0.5 block text-sm text-muted">
                                                Not provided
                                            </span>
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <CarIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">
                                Vehicle & service
                            </h2>
                        </div>

                        <div className="grid md:grid-cols-2">
                            <div className="p-5">
                                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                    Vehicle
                                </p>
                                <div className="mt-3 flex items-start gap-3">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-brand-soft text-brand">
                                        <CarIcon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-lg font-semibold text-ink">
                                            {booking.car}
                                        </p>
                                        <p className="mt-1.5 inline-flex border border-line bg-mist px-2 py-1 text-xs font-medium text-muted">
                                            {vehicleTypeName}
                                        </p>
                                        {booking.registration ? (
                                            <p className="mt-2 font-en text-xs font-semibold tracking-[0.04em] text-muted">
                                                {booking.registration}
                                            </p>
                                        ) : null}
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-line p-5 md:border-t-0 md:border-l">
                                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                    Service
                                </p>
                                {serviceName ? (
                                    <div className="mt-3 flex gap-4">
                                        {booking.serviceBannerImage ? (
                                            <img
                                                src={booking.serviceBannerImage}
                                                alt=""
                                                className="h-20 w-24 shrink-0 border border-line object-cover"
                                            />
                                        ) : null}
                                        <div className="min-w-0">
                                            <p className="text-[15px] font-semibold text-ink">
                                                {serviceName}
                                            </p>
                                            <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                                {serviceDuration ? (
                                                    <span className="inline-flex items-center gap-1.5 border border-line bg-mist px-2 py-1 text-muted">
                                                        <ClockIcon
                                                            className="h-3.5 w-3.5 text-brand"
                                                            aria-hidden="true"
                                                        />
                                                        {serviceDuration}
                                                    </span>
                                                ) : null}
                                                {servicePrice ? (
                                                    <span className="inline-flex items-center border border-brand/20 bg-brand-soft px-2 py-1 font-semibold text-brand">
                                                        {servicePrice}
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="mt-3 text-sm text-muted">
                                        No service selected.
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <FileTextIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">Notes</h2>
                        </div>
                        <div className="grid gap-5 p-5 md:grid-cols-2">
                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                    Customer notes
                                </p>
                                <div className="mt-2 min-h-24 border border-line bg-mist/40 p-4 text-sm leading-relaxed text-ink">
                                    {booking.notes ? (
                                        <p className="whitespace-pre-line">
                                            {booking.notes}
                                        </p>
                                    ) : (
                                        <p className="text-muted">
                                            No notes from the customer.
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label
                                    htmlFor="booking-admin-notes"
                                    className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase"
                                >
                                    Internal notes
                                </label>
                                {canUpdate ? (
                                    <form
                                        onSubmit={submitNotes}
                                        className="mt-2"
                                    >
                                        <textarea
                                            id="booking-admin-notes"
                                            rows={5}
                                            maxLength={2000}
                                            value={notesForm.data.adminNotes}
                                            disabled={notesForm.processing}
                                            onChange={(event) =>
                                                notesForm.setData(
                                                    'adminNotes',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="Add an internal note for your team…"
                                            className={`${inputClass} min-h-28 resize-y`}
                                        />
                                        {notesForm.errors.adminNotes ? (
                                            <p className="mt-1 text-xs text-red-600">
                                                {notesForm.errors.adminNotes}
                                            </p>
                                        ) : null}
                                        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                {notesForm.recentlySuccessful ? (
                                                    <p className="text-xs font-medium text-emerald-700">
                                                        Internal note saved.
                                                    </p>
                                                ) : (
                                                    <span className="text-[11px] text-muted">
                                                        {
                                                            notesForm.data
                                                                .adminNotes
                                                                .length
                                                        }
                                                        /2000
                                                    </span>
                                                )}
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={
                                                    notesForm.processing ||
                                                    notesForm.data
                                                        .adminNotes ===
                                                        (booking.adminNotes ??
                                                            '')
                                                }
                                                className={btnPrimary}
                                            >
                                                {notesForm.processing
                                                    ? 'Saving…'
                                                    : 'Save note'}
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="mt-2 min-h-24 border border-l-4 border-line border-l-brand bg-brand-soft/30 p-4 text-sm leading-relaxed text-ink">
                                        {booking.adminNotes ? (
                                            <p className="whitespace-pre-line">
                                                {booking.adminNotes}
                                            </p>
                                        ) : (
                                            <p className="text-muted">
                                                No internal notes yet.
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                </div>

                <aside className="space-y-6">
                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <ClockIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">
                                Status
                            </h2>
                        </div>
                        <div className="p-5">
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-sm text-muted">
                                    Current status
                                </span>
                                <Badge tone={statusTone as never}>
                                    {humanize(booking.status)}
                                </Badge>
                            </div>

                            {isCancelled ? (
                                <div className="mt-5 space-y-1 border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-800">
                                    <p className="font-semibold">
                                        This booking has been cancelled.
                                    </p>
                                    {booking.cancelledAt ? (
                                        <p className="text-xs text-red-700/80">
                                            Cancelled{' '}
                                            {formatDisplayDateTime(
                                                booking.cancelledAt,
                                            )}
                                        </p>
                                    ) : null}
                                    {booking.cancellationReason ? (
                                        <p className="text-xs text-red-700/80">
                                            Reason: {booking.cancellationReason}
                                        </p>
                                    ) : null}
                                </div>
                            ) : (
                                <ol className="mt-5">
                                    {BOOKING_FLOW.map((step, index) => {
                                        const state =
                                            index < activeIndex
                                                ? 'done'
                                                : index === activeIndex
                                                  ? 'current'
                                                  : 'upcoming';

                                        return (
                                            <li
                                                key={step.key}
                                                className="relative flex gap-3 pb-5 last:pb-0"
                                            >
                                                {index <
                                                BOOKING_FLOW.length - 1 ? (
                                                    <span
                                                        className={`absolute top-7 left-[13px] h-[calc(100%-20px)] w-px ${
                                                            index < activeIndex
                                                                ? 'bg-brand'
                                                                : 'bg-line'
                                                        }`}
                                                        aria-hidden="true"
                                                    />
                                                ) : null}
                                                <span
                                                    className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center border text-[11px] font-semibold ${
                                                        state === 'upcoming'
                                                            ? 'border-line bg-white text-muted'
                                                            : 'border-brand bg-brand text-white'
                                                    }`}
                                                >
                                                    {state === 'done' ||
                                                    (state === 'current' &&
                                                        booking.status ===
                                                            'completed') ? (
                                                        <CheckIcon
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                    ) : (
                                                        index + 1
                                                    )}
                                                </span>
                                                <div>
                                                    <p
                                                        className={`text-sm font-semibold ${
                                                            state === 'upcoming'
                                                                ? 'text-muted'
                                                                : 'text-ink'
                                                        }`}
                                                    >
                                                        {step.label}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-muted">
                                                        {step.hint}
                                                    </p>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ol>
                            )}

                            {canUpdate ? (
                                <div className="mt-5 space-y-3 border-t border-line pt-5">
                                    {booking.status === 'pending' ? (
                                        <button
                                            type="button"
                                            onClick={confirmBooking}
                                            disabled={actionBusy !== null}
                                            className={`${btnPrimary} w-full`}
                                        >
                                            {actionBusy === 'confirm'
                                                ? 'Confirming…'
                                                : 'Confirm booking'}
                                        </button>
                                    ) : null}
                                    {canCancel ? (
                                        <button
                                            type="button"
                                            onClick={cancelBooking}
                                            disabled={actionBusy !== null}
                                            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 border border-red-200 bg-white px-4 text-sm font-semibold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {actionBusy === 'cancel'
                                                ? 'Cancelling…'
                                                : 'Cancel booking'}
                                        </button>
                                    ) : null}
                                    {booking.jobCardStatus ? (
                                        <p className="text-xs leading-relaxed text-muted">
                                            Booking status stays in sync with
                                            the linked job card stage.
                                        </p>
                                    ) : null}
                                </div>
                            ) : null}

                            <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
                                Use the three-dot menu to view the job card,
                                call or email the customer, or delete this
                                booking.
                            </p>
                        </div>
                    </section>

                    <section className={cardClass}>
                        <div className="border-b border-line px-5 py-4">
                            <h2 className="headline text-xl text-ink">
                                Booking info
                            </h2>
                        </div>
                        <dl className="divide-y divide-line text-sm">
                            <div className="flex items-center justify-between gap-3 px-5 py-3">
                                <dt className="text-muted">Reference</dt>
                                <dd className="font-mono font-semibold text-ink">
                                    {booking.reference}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3 px-5 py-3">
                                <dt className="text-muted">Booking ID</dt>
                                <dd className="font-mono font-semibold text-ink">
                                    #{booking.id}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3 px-5 py-3">
                                <dt className="text-muted">Submitted</dt>
                                <dd className="text-right font-medium text-ink">
                                    {formatDisplayDateTime(booking.createdAt)}
                                </dd>
                            </div>
                            <div className="px-5 py-3">
                                <DetailRow label="Vehicle type">
                                    {vehicleTypeName}
                                </DetailRow>
                            </div>
                            {booking.jobCardId ? (
                                <div className="flex items-center justify-between gap-3 px-5 py-3">
                                    <dt className="text-muted">Job card</dt>
                                    <dd className="flex flex-wrap items-center justify-end gap-2">
                                        {booking.jobCardDatabaseId &&
                                        can('job-cards.view') ? (
                                            <Link
                                                href={
                                                    jobCardsShow(
                                                        booking.jobCardDatabaseId,
                                                    ).url
                                                }
                                                className="font-mono font-semibold text-brand hover:text-ink"
                                            >
                                                {booking.jobCardId}
                                            </Link>
                                        ) : (
                                            <span className="font-mono font-semibold text-ink">
                                                {booking.jobCardId}
                                            </span>
                                        )}
                                        {booking.jobCardStatus ? (
                                            <Badge
                                                tone={
                                                    (jobTones[
                                                        booking.jobCardStatus
                                                    ] ?? 'slate') as never
                                                }
                                            >
                                                {humanize(
                                                    booking.jobCardStatus,
                                                )}
                                            </Badge>
                                        ) : null}
                                    </dd>
                                </div>
                            ) : null}
                        </dl>
                    </section>
                </aside>
            </div>
        </>
    );
}

BookingShow.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default BookingShow;
