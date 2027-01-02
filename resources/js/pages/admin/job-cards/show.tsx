import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    ActionMenu,
    Badge,
    cardClass,
    type ActionMenuItem,
} from '@/components/admin/AdminUi';
import {
    JobCardApprovalsCard,
    type AdminApprovalRequest,
    type ApprovalServiceOption,
} from '@/components/admin/JobCardApprovalsCard';
import { JobCardTrackingCard } from '@/components/admin/JobCardTrackingCard';
import {
    ArrowLeftIcon,
    CalendarIcon,
    CarIcon,
    CheckIcon,
    ClockIcon,
    CreditCardIcon,
    FileTextIcon,
    PhoneIcon,
    UserIcon,
    WrenchIcon,
} from '@/components/icons';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import { humanize, jobTones, type Localized } from '@/lib/adminTypes';
import { show as bookingsShow } from '@/routes/admin/bookings';
import {
    destroy as jobCardsDestroy,
    edit as jobCardsEdit,
    index as jobCardsIndex,
} from '@/routes/admin/job-cards';


type Task = {
    id: string;
    name: Localized;
};

type JobCardService = {
    id: number;
    serviceId: number | null;
    name: Localized;
    price: number;
    vehicleType: string | null;
};

type JobCardDetails = {
    id: number;
    jobCardId: string;
    customerName: string;
    phone: string;
    registration: string;
    vehicleBrand: string;
    vehicleModel: string;
    vehicleYear: number | null;
    status: string;
    checkInAt: string | null;
    eta: string | null;
    advisorName: Localized;
    advisorRole: Localized;
    advisorPhone: string | null;
    estimateId: string | null;
    tasks: Task[];
    services: JobCardService[];
    totalCost: number;
    notes: string | null;
    bookingId: number | null;
    bookingReference: string | null;
    updatedAt: string | null;
};

type PaymentReceipt = {
    id: number;
    receiptNumber: string;
    subtotal: number;
    discount: number;
    total: number;
    notes: string | null;
    issuedAt: string | null;
    createdAt: string | null;
} | null;

type Props = {
    jobCard: JobCardDetails;
    paymentReceipt: PaymentReceipt;
    stages: string[];
    approvalRequests: AdminApprovalRequest[];
    clientLinked: boolean;
    approvalClientName: string | null;
    serviceOptions: ApprovalServiceOption[];
    bookingVehicleType: string | null;
};

function localizedLabel(
    value: Localized | null | undefined,
    fallback = '—',
): string {
    if (!value) {
        return fallback;
    }

    return value.en?.trim() || value.bn?.trim() || fallback;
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

function formatPrice(value: number): string {
    return `৳${(Number.isFinite(value) ? value : 0).toLocaleString('en-US')}`;
}

function initialsOf(name: string): string {
    return (
        name
            .split(/\s+/)
            .filter(Boolean)
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase() || '?'
    );
}

function JobCardShow({
    jobCard,
    paymentReceipt,
    stages,
    approvalRequests,
    clientLinked,
    approvalClientName,
    serviceOptions,
    bookingVehicleType,
}: Props) {
    const { can } = useAdminPermissions();

    const actionItems: ActionMenuItem[] = [];

    if (can('job-cards.update')) {
        actionItems.push({
            label: 'Edit job card',
            href: jobCardsEdit(jobCard.id).url,
        });
    }

    if (jobCard.bookingId) {
        actionItems.push({
            label: 'View linked booking',
            href: bookingsShow(jobCard.bookingId).url,
        });
    }

    const statusTone = jobTones[jobCard.status] ?? 'slate';
    const activeStageIndex = stages.indexOf(jobCard.status);
    const receiptUnlocked = activeStageIndex >= stages.indexOf('work_in_progress');
    const vehicleLabel = [jobCard.vehicleBrand, jobCard.vehicleModel]
        .filter(Boolean)
        .join(' ');

    if (receiptUnlocked && can('job-cards.view')) {
        actionItems.push({
            label: 'Payment receipt (PDF)',
            href: `/admin/job-cards/${jobCard.id}/receipt`,
        });
    }

    actionItems.push({
        label: 'Call customer',
        href: `tel:${jobCard.phone}`,
    });

    if (can('job-cards.delete')) {
        actionItems.push({
            type: 'delete',
            url: jobCardsDestroy(jobCard.id).url,
            title: 'Delete this job card?',
            description: `Job card ${jobCard.jobCardId} will be permanently removed, and public tracking for it will stop working.`,
        });
    }
    const existingServiceIds = jobCard.services
        .map((service) => service.serviceId)
        .filter((id): id is number => id !== null);

    return (
        <>
            <Head title={`Job Card ${jobCard.jobCardId} — Admin`} />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href={jobCardsIndex().url}
                    className="inline-flex h-10 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
                >
                    <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                    All job cards
                </Link>
                <ActionMenu
                    items={actionItems}
                    label={`Actions for job card ${jobCard.jobCardId}`}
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
                    <p className="eyebrow">
                        <span className="h-2 w-2 bg-brand" aria-hidden="true" />
                        Job card details
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                        <h1 className="headline font-en text-3xl tracking-[0.03em] text-white sm:text-[2.1rem]">
                            {jobCard.jobCardId}
                        </h1>
                        <Badge tone={statusTone as never}>
                            {humanize(jobCard.status)}
                        </Badge>
                    </div>
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/55">
                        <span>
                            Updated {formatDisplayDateTime(jobCard.updatedAt)}
                        </span>
                        {jobCard.bookingReference ? (
                            <>
                                <span aria-hidden="true">·</span>
                                <span>
                                    Linked booking {jobCard.bookingReference}
                                </span>
                            </>
                        ) : null}
                    </p>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <UserIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Customer
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {jobCard.customerName}
                            </p>
                            <p
                                className="mt-0.5 text-xs text-white/45"
                                dir="ltr"
                            >
                                {jobCard.phone}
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
                                {vehicleLabel || '—'}
                                {jobCard.vehicleYear
                                    ? ` ${jobCard.vehicleYear}`
                                    : ''}
                            </p>
                            <p className="mt-0.5 font-en text-xs tracking-[0.04em] text-white/45">
                                {jobCard.registration || 'No registration'}
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <CalendarIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Checked in
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {formatDisplayDateTime(jobCard.checkInAt)}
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
                                Estimated delivery
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {formatDisplayDateTime(jobCard.eta)}
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <CreditCardIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Total cost
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {formatPrice(jobCard.totalCost)}
                            </p>
                            <p className="mt-0.5 text-xs text-white/45">
                                {jobCard.services.length}{' '}
                                {jobCard.services.length === 1
                                    ? 'service'
                                    : 'services'}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <div className="mt-6">
                <JobCardTrackingCard
                    jobCardId={jobCard.jobCardId}
                    phone={jobCard.phone}
                    registration={jobCard.registration}
                />
            </div>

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
                                    {initialsOf(jobCard.customerName)}
                                </span>
                                <div className="min-w-0">
                                    <p className="text-lg font-semibold text-ink">
                                        {jobCard.customerName}
                                    </p>
                                    <p className="mt-0.5 text-sm text-muted">
                                        Main contact for this job card
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
                                <a
                                    href={`tel:${jobCard.phone}`}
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
                                            {jobCard.phone}
                                        </span>
                                    </span>
                                </a>

                                <div className="flex items-center gap-3">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-mist text-muted">
                                        <CarIcon
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                            Registration
                                        </span>
                                        <span className="mt-0.5 block font-en text-sm font-semibold tracking-[0.04em] text-ink">
                                            {jobCard.registration ||
                                                'Not provided'}
                                        </span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className={cardClass}>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                    <CreditCardIcon
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <h2 className="headline text-xl text-ink">
                                    Services &amp; cost
                                </h2>
                            </div>
                            {receiptUnlocked ? (
                                <Link
                                    href={`/admin/job-cards/${jobCard.id}/receipt`}
                                    className="inline-flex h-9 items-center gap-2 border border-line bg-white px-3 text-xs font-semibold tracking-[0.06em] text-ink uppercase transition-colors hover:border-brand hover:text-brand"
                                >
                                    <FileTextIcon className="h-4 w-4 text-brand" aria-hidden="true" />
                                    Payment receipt
                                </Link>
                            ) : (
                                <span
                                    className="inline-flex h-9 items-center gap-2 border border-line bg-mist px-3 text-xs font-semibold tracking-[0.06em] text-muted uppercase"
                                    title="Available from Work in progress stage"
                                >
                                    <FileTextIcon className="h-4 w-4" aria-hidden="true" />
                                    Receipt locked
                                </span>
                            )}
                        </div>

                        {jobCard.services.length === 0 ? (
                            <p className="p-5 text-sm text-muted">
                                No services have been added to this job card
                                yet.
                            </p>
                        ) : (
                            <div>
                                <ul className="divide-y divide-line">
                                    {jobCard.services.map((service, index) => (
                                        <li
                                            key={`${service.id}-${index}`}
                                            className="flex items-start justify-between gap-4 px-5 py-3.5"
                                        >
                                            <div className="flex min-w-0 items-start gap-3">
                                                <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-line bg-mist font-en text-[10px] font-semibold text-muted">
                                                    {String(index + 1).padStart(
                                                        2,
                                                        '0',
                                                    )}
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-ink">
                                                        {localizedLabel(
                                                            service.name,
                                                            'Service',
                                                        )}
                                                    </p>
                                                    {service.vehicleType ? (
                                                        <p className="mt-0.5 text-xs tracking-[0.06em] text-muted uppercase">
                                                            {
                                                                service.vehicleType
                                                            }
                                                        </p>
                                                    ) : null}
                                                </div>
                                            </div>
                                            <p className="shrink-0 font-en text-sm font-semibold text-ink">
                                                {formatPrice(service.price)}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                                <div className="space-y-2 border-t border-line bg-mist/30 px-5 py-4">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-muted">Subtotal</span>
                                        <span className="font-semibold text-ink">{formatPrice(paymentReceipt?.subtotal ?? jobCard.totalCost)}</span>
                                    </div>
                                    {paymentReceipt && paymentReceipt.discount > 0 ? (
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted">Discount</span>
                                            <span className="font-semibold text-ink">- {formatPrice(paymentReceipt.discount)}</span>
                                        </div>
                                    ) : null}
                                    <div className="flex items-center justify-between border-t border-line pt-2">
                                        <span className="text-sm font-medium text-ink">Grand total</span>
                                        <span className="headline text-xl text-ink">{formatPrice(paymentReceipt?.total ?? jobCard.totalCost)}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </section>

                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <WrenchIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">Tasks</h2>
                        </div>

                        {jobCard.tasks.length === 0 ? (
                            <p className="p-5 text-sm text-muted">
                                No tasks have been added to this job card yet.
                            </p>
                        ) : (
                            <ul className="divide-y divide-line">
                                {jobCard.tasks.map((task, index) => (
                                    <li
                                        key={`${task.id}-${index}`}
                                        className="flex items-center gap-3 px-5 py-3.5"
                                    >
                                        <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-line bg-mist font-en text-[10px] font-semibold text-muted">
                                            {String(index + 1).padStart(2, '0')}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-ink">
                                                {localizedLabel(
                                                    task.name,
                                                    'Untitled task',
                                                )}
                                            </p>
                                            {task.id ? (
                                                <p className="mt-0.5 font-mono text-[11px] text-muted">
                                                    {task.id}
                                                </p>
                                            ) : null}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <JobCardApprovalsCard
                        jobCardId={jobCard.id}
                        jobCardCode={jobCard.jobCardId}
                        clientLinked={clientLinked}
                        clientName={approvalClientName}
                        requests={approvalRequests}
                        canManage={can('job-cards.update')}
                        serviceOptions={serviceOptions}
                        existingServiceIds={existingServiceIds}
                        vehicleType={bookingVehicleType}
                    />

                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <FileTextIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">
                                Internal notes
                            </h2>
                        </div>
                        <div className="p-5">
                            <div className="min-h-24 border border-l-4 border-line border-l-brand bg-brand-soft/30 p-4 text-sm leading-relaxed text-ink">
                                {jobCard.notes ? (
                                    <p className="whitespace-pre-line">
                                        {jobCard.notes}
                                    </p>
                                ) : (
                                    <p className="text-muted">
                                        No internal notes on this job card.
                                    </p>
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
                                Workshop stage
                            </h2>
                        </div>
                        <div className="p-5">
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-sm text-muted">
                                    Current stage
                                </span>
                                <Badge tone={statusTone as never}>
                                    {humanize(jobCard.status)}
                                </Badge>
                            </div>

                            <form method="POST" action={`/admin/job-cards/${jobCard.id}/status`} className="mt-4 flex items-center gap-2">
                                <input type="hidden" name="_method" value="PUT" />
                                <input type="hidden" name="_token" value={typeof document !== 'undefined' ? (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null)?.content ?? '' : ''} />
                                <select
                                    name="status"
                                    defaultValue={jobCard.status}
                                    className="flex-1 border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
                                >
                                    {stages.map((stage, index) => {
                                        const currentIndex = stages.indexOf(jobCard.status);
                                        const isPast = currentIndex !== -1 && index < currentIndex;
                                        return (
                                            <option key={stage} value={stage} disabled={isPast}>
                                                {humanize(stage)}{isPast ? ' (completed)' : ''}
                                            </option>
                                        );
                                    })}
                                </select>
                                <button type="submit" className="btn btn-primary h-10 px-4 text-[11px]">
                                    Update
                                </button>
                            </form>

                            <ol className="mt-5">
                                {stages.map((stage, index) => {
                                    const state =
                                        index < activeStageIndex
                                            ? 'done'
                                            : index === activeStageIndex
                                              ? 'current'
                                              : 'upcoming';

                                    return (
                                        <li
                                            key={stage}
                                            className="relative flex gap-3 pb-5 last:pb-0"
                                        >
                                            {index < stages.length - 1 ? (
                                                <span
                                                    className={`absolute top-7 left-[13px] h-[calc(100%-20px)] w-px ${
                                                        index < activeStageIndex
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
                                                    jobCard.status ===
                                                        'delivered') ? (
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
                                                    {humanize(stage)}
                                                </p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>

                            <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
                                Use the three-dot menu above to edit this job
                                card, call the customer, or delete it.
                            </p>
                        </div>
                    </section>

                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <UserIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">
                                Service advisor
                            </h2>
                        </div>
                        <div className="space-y-4 p-5">
                            <div>
                                <p className="text-[15px] font-semibold text-ink">
                                    {localizedLabel(jobCard.advisorName)}
                                </p>
                                <p className="mt-0.5 text-sm text-muted">
                                    {localizedLabel(jobCard.advisorRole)}
                                </p>
                            </div>
                            {jobCard.advisorPhone ? (
                                <a
                                    href={`tel:${jobCard.advisorPhone}`}
                                    className="inline-flex h-10 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                                >
                                    <PhoneIcon
                                        className="h-4 w-4 text-brand"
                                        aria-hidden="true"
                                    />
                                    <span dir="ltr">
                                        {jobCard.advisorPhone}
                                    </span>
                                </a>
                            ) : null}
                        </div>
                    </section>

                    <section className={cardClass}>
                        <div className="border-b border-line px-5 py-4">
                            <h2 className="headline text-xl text-ink">
                                Job card info
                            </h2>
                        </div>
                        <dl className="divide-y divide-line text-sm">
                            <div className="flex items-center justify-between gap-3 px-5 py-3">
                                <dt className="text-muted">Job card ID</dt>
                                <dd className="font-mono font-semibold text-ink">
                                    {jobCard.jobCardId}
                                </dd>
                            </div>
                            {jobCard.bookingReference ? (
                                <div className="flex items-center justify-between gap-3 px-5 py-3">
                                    <dt className="text-muted">
                                        Linked booking
                                    </dt>
                                    <dd>
                                        {jobCard.bookingId ? (
                                            <Link
                                                href={
                                                    bookingsShow(
                                                        jobCard.bookingId,
                                                    ).url
                                                }
                                                className="font-mono font-semibold text-brand hover:text-ink"
                                            >
                                                {jobCard.bookingReference}
                                            </Link>
                                        ) : (
                                            <span className="font-mono font-semibold text-ink">
                                                {jobCard.bookingReference}
                                            </span>
                                        )}
                                    </dd>
                                </div>
                            ) : null}
                            <div className="flex items-center justify-between gap-3 px-5 py-3">
                                <dt className="text-muted">Estimate ID</dt>
                                <dd className="font-mono font-semibold text-ink">
                                    {jobCard.estimateId || '—'}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3 px-5 py-3">
                                <dt className="text-muted">Last updated</dt>
                                <dd className="text-right font-medium text-ink">
                                    {formatDisplayDateTime(jobCard.updatedAt)}
                                </dd>
                            </div>
                        </dl>
                    </section>
                </aside>
            </div>
        </>
    );
}

JobCardShow.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default JobCardShow;
