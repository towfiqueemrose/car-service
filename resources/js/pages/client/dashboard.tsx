import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    ClientCard,
    EmptyState,
    StatusPill,
} from '@/components/client/ClientUi';
import {
    AlertIcon,
    ArrowRightIcon,
    CalendarIcon,
    CarIcon,
    ClockIcon,
    FileTextIcon,
    RotateCcwIcon,
    UserIcon,
    WrenchIcon,
} from '@/components/icons';
import { statusPillClasses } from '@/components/track-service/toneStyles';
import { ClientLayout } from '@/layouts/ClientLayout';
import { clientCopy } from '@/lib/clientCopy';
import { rebookUrl } from '@/lib/clientLinks';
import type {
    ClientApprovalSummary,
    ClientBookingSummary,
    ClientJobSummary,
    ClientUser,
    Localized,
} from '@/lib/clientTypes';
import { bookingStatusPill } from '@/lib/clientTypes';
import {
    formatDate,
    formatDateTime,
    formatNumber,
    formatTaka,
} from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { getStageTone } from '@/lib/trackService';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import {
    create as bookingCreate,
    show as bookingShow,
} from '@/routes/client/bookings';
import { edit as profileEdit } from '@/routes/client/profile';
import {
    index as servicesIndex,
    show as serviceShow,
} from '@/routes/client/services';

type Props = {
    stats: {
        totalBookings: number;
        upcomingBookings: number;
        activeServices: number;
        completedServices: number;
    };
    upcomingBooking: ClientBookingSummary | null;
    activeJob: ClientJobSummary | null;
    recentJobs: ClientJobSummary[];
    rebook: ClientBookingSummary | null;
    pendingApprovals: ClientApprovalSummary[];
};

function Dashboard({
    stats,
    upcomingBooking,
    activeJob,
    recentJobs,
    rebook,
    pendingApprovals,
}: Props) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang];
    const trackCopy = trackServiceCopy[lang];
    const { props: pageProps } = usePage<{
        auth?: { user?: ClientUser | null };
    }>();
    const user = pageProps.auth?.user ?? null;
    const firstName = user?.name.trim().split(/\s+/)[0] || user?.name || '';
    const serviceName = (title: Localized): string =>
        title[lang].trim() || copy.common.fallbackService;
    const bookingServiceNames = (item: ClientBookingSummary): string => {
        const names = item.services
            .map((line) => line.name[lang].trim())
            .filter((name) => name !== '');

        return names.length > 0
            ? names.join(' · ')
            : serviceName(item.serviceTitle);
    };
    const jobServiceNames = (job: ClientJobSummary): string => {
        const names = job.services
            .map((line) => line.name[lang].trim())
            .filter((name) => name !== '');

        return names.length > 0
            ? names.join(' · ')
            : serviceName(job.serviceTitle);
    };
    const bookingLabel = (status: string): string =>
        copy.bookings.statuses[status] ?? status.replaceAll('_', ' ');

    const statCards = [
        {
            label: copy.dashboard.stats.bookings,
            value: stats.totalBookings,
            Icon: FileTextIcon,
        },
        {
            label: copy.dashboard.stats.upcoming,
            value: stats.upcomingBookings,
            Icon: CalendarIcon,
        },
        {
            label: copy.dashboard.stats.active,
            value: stats.activeServices,
            Icon: WrenchIcon,
        },
        {
            label: copy.dashboard.stats.completed,
            value: stats.completedServices,
            Icon: CarIcon,
        },
    ];

    return (
        <>
            <Head title={copy.dashboard.metaTitle}>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="space-y-6">
                <section className="relative overflow-hidden border border-white/10 bg-ink p-5 text-white sm:p-6">
                    <div
                        className="grid-lines pointer-events-none absolute inset-0 opacity-50"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -top-16 -right-12 h-48 w-48 rounded-full border-[26px] border-brand/20"
                        aria-hidden="true"
                    />
                    <div className="relative">
                        <p className="eyebrow">
                            <span
                                className="h-2 w-2 bg-brand"
                                aria-hidden="true"
                            />
                            {copy.common.portalEyebrow}
                        </p>
                        <h2 className="headline mt-2 text-2xl text-white sm:text-3xl">
                            {copy.dashboard.greeting.replace(
                                '{name}',
                                firstName,
                            )}
                        </h2>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/65">
                            {copy.dashboard.greetingText}
                        </p>
                    </div>
                </section>

                {pendingApprovals.length > 0 ? (
                    <section className="space-y-3">
                        {pendingApprovals.map((approval) => (
                            <div
                                key={approval.id}
                                className="flex flex-col gap-4 border border-l-4 border-amber-200 border-l-amber-500 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex items-start gap-3.5">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-amber-100 text-amber-700">
                                        <AlertIcon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-amber-700 overline">
                                            {copy.approvals.pendingEyebrow}
                                        </p>
                                        <h2 className="headline mt-1 text-lg text-amber-950 sm:text-xl">
                                            {copy.approvals.pendingTitle}
                                        </h2>
                                        <p className="mt-1.5 text-sm font-medium text-amber-900/85">
                                            {approval.jobCardCode} ·{' '}
                                            {serviceName(approval.serviceTitle)}{' '}
                                            ·{' '}
                                            {copy.approvals.itemsCount.replace(
                                                '{count}',
                                                formatNumber(
                                                    approval.itemsCount,
                                                    lang,
                                                ),
                                            )}
                                        </p>
                                        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-amber-900/70">
                                            {copy.approvals.pendingText}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                                    <span className="text-lg font-semibold text-amber-950 tabular-nums">
                                        {formatTaka(approval.totalPrice, lang)}
                                    </span>
                                    {approval.jobCardId ? (
                                        <Link
                                            href={serviceShow(
                                                approval.jobCardId,
                                            )}
                                            className="btn h-11 bg-amber-500 px-5 text-[11px] text-amber-950 hover:bg-amber-400"
                                        >
                                            {copy.approvals.reviewCta}
                                            <ArrowRightIcon
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    ) : null}
                                </div>
                            </div>
                        ))}
                    </section>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statCards.map((stat) => {
                        const Icon = stat.Icon;

                        return (
                            <ClientCard key={stat.label} className="p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                            {stat.label}
                                        </p>
                                        <p className="headline mt-2 text-3xl text-ink">
                                            {formatNumber(stat.value, lang)}
                                        </p>
                                    </div>
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-mist/60 text-brand">
                                        <Icon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </div>
                            </ClientCard>
                        );
                    })}
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-8">
                        <ClientCard className="p-5 sm:p-6">
                            <div className="flex flex-wrap items-end justify-between gap-3">
                                <div>
                                    <p className="text-brand overline">
                                        {copy.dashboard.activeJob.eyebrow}
                                    </p>
                                    <h2 className="headline mt-1.5 text-xl text-ink sm:text-2xl">
                                        {copy.dashboard.activeJob.title}
                                    </h2>
                                </div>
                                {activeJob ? (
                                    <Link
                                        href={serviceShow(activeJob.id)}
                                        className="group inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-ink"
                                    >
                                        {copy.common.viewDetails}
                                        <ArrowRightIcon
                                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                ) : null}
                            </div>

                            {activeJob ? (
                                <div className="mt-5">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <StatusPill
                                            className={statusPillClasses(
                                                activeJob.status,
                                            )}
                                        >
                                            <span
                                                className={`h-1.5 w-1.5 rounded-full ${
                                                    getStageTone(
                                                        activeJob.status,
                                                    ) === 'amber'
                                                        ? 'bg-amber-500'
                                                        : getStageTone(
                                                                activeJob.status,
                                                            ) === 'emerald'
                                                          ? 'bg-emerald-600'
                                                          : 'bg-indigo-600'
                                                }`}
                                                aria-hidden="true"
                                            />
                                            {trackCopy.status[activeJob.status]}
                                        </StatusPill>
                                        <span className="font-en text-xs font-semibold tracking-[0.06em] text-muted uppercase">
                                            {activeJob.jobCardId}
                                        </span>
                                    </div>

                                    <h3 className="headline mt-3 text-xl text-ink sm:text-2xl">
                                        {jobServiceNames(activeJob)}
                                    </h3>
                                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                                        <span>
                                            {activeJob.vehicle.brand}{' '}
                                            {activeJob.vehicle.model}
                                        </span>
                                        {activeJob.vehicle.registration ? (
                                            <>
                                                <span aria-hidden="true">
                                                    ·
                                                </span>
                                                <span
                                                    className="font-en text-xs tracking-[0.04em]"
                                                    dir="ltr"
                                                >
                                                    {
                                                        activeJob.vehicle
                                                            .registration
                                                    }
                                                </span>
                                            </>
                                        ) : null}
                                    </p>

                                    <dl className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                                        <div>
                                            <dt className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                                {copy.dashboard.activeJob.eta}
                                            </dt>
                                            <dd className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-ink">
                                                <ClockIcon
                                                    className="h-4 w-4 text-brand"
                                                    aria-hidden="true"
                                                />
                                                {formatDateTime(
                                                    activeJob.eta,
                                                    lang,
                                                )}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                                {
                                                    copy.dashboard.activeJob
                                                        .updated
                                                }
                                            </dt>
                                            <dd className="mt-1.5 text-sm font-medium text-ink">
                                                {formatDateTime(
                                                    activeJob.updatedAt,
                                                    lang,
                                                )}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            ) : (
                                <div className="mt-5">
                                    <EmptyState
                                        compact
                                        title={
                                            copy.dashboard.activeJob.emptyTitle
                                        }
                                        text={
                                            copy.dashboard.activeJob.emptyText
                                        }
                                        action={
                                            <Link
                                                href={bookingCreate()}
                                                className="btn btn-primary h-11 px-5 text-[11px]"
                                            >
                                                {copy.common.bookService}
                                                <ArrowRightIcon
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        }
                                    />
                                </div>
                            )}
                        </ClientCard>

                        <ClientCard className="p-5 sm:p-6">
                            <div className="flex flex-wrap items-end justify-between gap-3">
                                <div>
                                    <p className="text-brand overline">
                                        {copy.dashboard.upcoming.eyebrow}
                                    </p>
                                    <h2 className="headline mt-1.5 text-xl text-ink sm:text-2xl">
                                        {copy.dashboard.upcoming.title}
                                    </h2>
                                </div>
                                {upcomingBooking ? (
                                    <Link
                                        href={bookingShow(upcomingBooking.id)}
                                        className="group inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-ink"
                                    >
                                        {copy.common.viewDetails}
                                        <ArrowRightIcon
                                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                ) : null}
                            </div>

                            {upcomingBooking ? (
                                <div className="mt-5 border border-line bg-mist/30 p-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                                        <span className="font-en text-xs font-semibold tracking-[0.06em] text-muted uppercase">
                                            {upcomingBooking.reference}
                                        </span>
                                        <StatusPill
                                            className={bookingStatusPill(
                                                upcomingBooking.status,
                                            )}
                                        >
                                            {bookingLabel(
                                                upcomingBooking.status,
                                            )}
                                        </StatusPill>
                                    </div>
                                    <h3 className="headline mt-3 text-lg text-ink sm:text-xl">
                                        {bookingServiceNames(upcomingBooking)}
                                    </h3>
                                    {upcomingBooking.totalPrice > 0 ? (
                                        <p className="mt-1.5 text-sm text-muted">
                                            {copy.bookings.totalCost}:{' '}
                                            <span className="font-semibold text-ink">
                                                {formatTaka(
                                                    upcomingBooking.totalPrice,
                                                    lang,
                                                )}
                                            </span>
                                        </p>
                                    ) : null}
                                    <dl className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-3">
                                        <div>
                                            <dt className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                                {copy.dashboard.upcoming.date}
                                            </dt>
                                            <dd className="mt-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                                                <CalendarIcon
                                                    className="h-4 w-4 text-brand"
                                                    aria-hidden="true"
                                                />
                                                {upcomingBooking.preferredDate
                                                    ? formatDate(
                                                          `${upcomingBooking.preferredDate}T00:00:00`,
                                                          lang,
                                                      )
                                                    : '—'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                                {copy.dashboard.upcoming.slot}
                                            </dt>
                                            <dd className="mt-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                                                <ClockIcon
                                                    className="h-4 w-4 text-brand"
                                                    aria-hidden="true"
                                                />
                                                {upcomingBooking.slot}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                                {
                                                    copy.dashboard.upcoming
                                                        .service
                                                }
                                            </dt>
                                            <dd className="mt-1.5 text-sm font-medium text-ink">
                                                {upcomingBooking.car}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            ) : (
                                <div className="mt-5">
                                    <EmptyState
                                        compact
                                        title={
                                            copy.dashboard.upcoming.emptyTitle
                                        }
                                        text={copy.dashboard.upcoming.emptyText}
                                    />
                                </div>
                            )}
                        </ClientCard>

                        <ClientCard className="p-5 sm:p-6">
                            <div className="flex flex-wrap items-end justify-between gap-3">
                                <div>
                                    <p className="text-brand overline">
                                        {copy.dashboard.recent.eyebrow}
                                    </p>
                                    <h2 className="headline mt-1.5 text-xl text-ink sm:text-2xl">
                                        {copy.dashboard.recent.title}
                                    </h2>
                                </div>
                                <Link
                                    href={servicesIndex()}
                                    className="group inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-ink"
                                >
                                    {copy.common.viewAll}
                                    <ArrowRightIcon
                                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>

                            {recentJobs.length === 0 ? (
                                <p className="mt-5 border border-dashed border-line bg-mist/40 px-5 py-8 text-center text-sm text-muted">
                                    {copy.dashboard.recent.empty}
                                </p>
                            ) : (
                                <ul className="mt-5 divide-y divide-line border-y border-line">
                                    {recentJobs.map((job) => (
                                        <li key={job.id}>
                                            <Link
                                                href={serviceShow(job.id)}
                                                className="group flex flex-wrap items-center justify-between gap-3 py-4 transition-colors hover:bg-mist/30"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-en text-xs font-semibold tracking-[0.06em] text-muted uppercase">
                                                        {job.jobCardId}
                                                    </p>
                                                    <p className="mt-1 text-sm font-semibold text-ink">
                                                        {jobServiceNames(job)}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-muted">
                                                        {job.vehicle.brand}{' '}
                                                        {job.vehicle.model} ·{' '}
                                                        {formatDateTime(
                                                            job.updatedAt,
                                                            lang,
                                                        )}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <StatusPill
                                                        className={statusPillClasses(
                                                            job.status,
                                                        )}
                                                    >
                                                        {
                                                            trackCopy.status[
                                                                job.status
                                                            ]
                                                        }
                                                    </StatusPill>
                                                    <ArrowRightIcon
                                                        className="h-4 w-4 text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-brand"
                                                        aria-hidden="true"
                                                    />
                                                </div>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </ClientCard>
                    </div>

                    <aside className="lg:col-span-4">
                        <ClientCard className="p-5 sm:p-6 lg:sticky lg:top-24">
                            <p className="text-brand overline">
                                {copy.dashboard.quick.eyebrow}
                            </p>
                            <h2 className="headline mt-1.5 text-xl text-ink sm:text-2xl">
                                {copy.dashboard.quick.title}
                            </h2>

                            <div className="mt-5 space-y-3">
                                <Link
                                    href={bookingCreate()}
                                    className="group flex items-start gap-3.5 bg-brand p-4 text-white transition-colors hover:bg-brand-strong"
                                >
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/20 bg-white/10 text-white">
                                        <CalendarIcon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-semibold">
                                            {copy.dashboard.quick.bookTitle}
                                        </span>
                                        <span className="mt-1 block text-xs leading-relaxed text-white/80">
                                            {copy.dashboard.quick.bookText}
                                        </span>
                                    </span>
                                    <ArrowRightIcon
                                        className="mt-1 h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                                        aria-hidden="true"
                                    />
                                </Link>

                                {rebook ? (
                                    <Link
                                        href={rebookUrl(rebook)}
                                        className="group flex items-start gap-3.5 border border-line bg-white p-4 transition-colors hover:border-brand"
                                    >
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-mist/60 text-brand">
                                            <RotateCcwIcon
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-semibold text-ink">
                                                {
                                                    copy.dashboard.quick
                                                        .rebookTitle
                                                }
                                            </span>
                                            <span className="mt-1 block text-xs leading-relaxed text-muted">
                                                {
                                                    copy.dashboard.quick
                                                        .rebookText
                                                }
                                            </span>
                                        </span>
                                        <ArrowRightIcon
                                            className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-brand"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                ) : (
                                    <p className="border border-dashed border-line bg-mist/40 px-4 py-3 text-xs leading-relaxed text-muted">
                                        {copy.dashboard.quick.rebookEmpty}
                                    </p>
                                )}

                                <Link
                                    href={servicesIndex()}
                                    className="group flex items-start gap-3.5 border border-line bg-white p-4 transition-colors hover:border-brand"
                                >
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-mist/60 text-brand">
                                        <WrenchIcon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-semibold text-ink">
                                            {copy.dashboard.quick.historyTitle}
                                        </span>
                                        <span className="mt-1 block text-xs leading-relaxed text-muted">
                                            {copy.dashboard.quick.historyText}
                                        </span>
                                    </span>
                                    <ArrowRightIcon
                                        className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-brand"
                                        aria-hidden="true"
                                    />
                                </Link>

                                <Link
                                    href={profileEdit()}
                                    className="group flex items-start gap-3.5 border border-line bg-white p-4 transition-colors hover:border-brand"
                                >
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-mist/60 text-brand">
                                        <UserIcon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-semibold text-ink">
                                            {copy.dashboard.quick.profileTitle}
                                        </span>
                                        <span className="mt-1 block text-xs leading-relaxed text-muted">
                                            {copy.dashboard.quick.profileText}
                                        </span>
                                    </span>
                                    <ArrowRightIcon
                                        className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-brand"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>
                        </ClientCard>
                    </aside>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = (page: ReactNode) => (
    <ClientLayout active="dashboard">{page}</ClientLayout>
);

export default Dashboard;
