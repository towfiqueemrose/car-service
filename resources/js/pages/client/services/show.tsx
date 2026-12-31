import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    ApprovalHistoryCard,
    PendingApprovalCard,
} from '@/components/client/ApprovalCard';
import { ClientCard, StatusPill } from '@/components/client/ClientUi';
import {
    AlertIcon,
    ArrowLeftIcon,
    ArrowRightIcon,
    CheckIcon,
    WrenchIcon,
} from '@/components/icons';
import { JobStatusStepper } from '@/components/track-service/JobStatusStepper';
import { JobSummaryCard } from '@/components/track-service/JobSummaryCard';
import { statusPillClasses } from '@/components/track-service/toneStyles';
import { ClientLayout } from '@/layouts/ClientLayout';
import { clientCopy } from '@/lib/clientCopy';
import { rebookUrl } from '@/lib/clientLinks';
import type {
    ClientApprovalRequest,
    ClientJobDetails,
} from '@/lib/clientTypes';
import { formatDateTime, formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import { trackService } from '@/routes';
import { dashboard } from '@/routes/client';
import { show as bookingShow } from '@/routes/client/bookings';
import { index as servicesIndex } from '@/routes/client/services';

type Props = {
    job: ClientJobDetails;
    pendingApproval: ClientApprovalRequest | null;
    approvalHistory: ClientApprovalRequest[];
};

function ServiceShow({ job, pendingApproval, approvalHistory }: Props) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang];
    const t = copy.services.details;
    const trackCopy = trackServiceCopy[lang];
    const { props: pageProps } = usePage<{
        flash?: { status?: string | null };
    }>();
    const status = pageProps.flash?.status ?? null;
    const jobServiceNames = job.services
        .map((line) => line.name[lang].trim())
        .filter((name) => name !== '');
    const serviceName =
        jobServiceNames.length > 0
            ? jobServiceNames.join(' · ')
            : job.serviceTitle[lang].trim() || copy.common.fallbackService;
    const vehicleName = `${job.vehicle.brand} ${job.vehicle.model}`.trim();
    const rebookSource = {
        serviceSlug: job.serviceSlug,
        serviceSlugs: job.serviceSlugs,
        vehicleType: job.vehicleType ?? 'sedan',
        car: vehicleName,
    };

    return (
        <>
            <Head title={t.metaTitle.replace('{jobCardId}', job.jobCardId)}>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href={servicesIndex()}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-ink"
                    >
                        <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                        {t.back}
                    </Link>
                    <Link
                        href={dashboard()}
                        className="text-xs font-medium text-muted transition-colors hover:text-brand"
                    >
                        {copy.common.backToDashboard}
                    </Link>
                </div>

                {status === 'approval-approved' ? (
                    <div
                        role="status"
                        className="flex items-start gap-2.5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-emerald-800"
                    >
                        <CheckIcon
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span>{copy.approvals.approvedBanner}</span>
                    </div>
                ) : null}

                {status === 'approval-rejected' ? (
                    <div
                        role="status"
                        className="flex items-start gap-2.5 border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700"
                    >
                        <AlertIcon
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span>{copy.approvals.rejectedBanner}</span>
                    </div>
                ) : null}

                <ClientCard className="border-t-4 border-t-brand p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <p className="text-brand overline">{t.eyebrow}</p>
                            <h2 className="headline mt-2 text-2xl text-ink sm:text-3xl">
                                {t.title.replace('{jobCardId}', job.jobCardId)}
                            </h2>
                            <p className="mt-2 text-sm text-muted">
                                {serviceName}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                                {t.lastUpdated}:{' '}
                                {formatDateTime(job.updatedAt, lang)}
                            </p>
                        </div>
                        <StatusPill className={statusPillClasses(job.status)}>
                            {trackCopy.status[job.status]}
                        </StatusPill>
                    </div>
                </ClientCard>

                {pendingApproval ? (
                    <PendingApprovalCard approval={pendingApproval} />
                ) : null}

                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="min-w-0 space-y-6 lg:col-span-8">
                        <div className="min-w-0">
                            <JobStatusStepper job={job} />
                        </div>

                        <ClientCard className="p-5 sm:p-7">
                            <div className="flex items-start gap-3.5">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-mist/60 text-brand">
                                    <WrenchIcon
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <h2 className="headline text-xl text-ink sm:text-2xl">
                                        {t.workTitle}
                                    </h2>

                                    {job.services.length === 0 ? (
                                        <p className="mt-4 border border-dashed border-line bg-mist/40 px-5 py-6 text-center text-sm text-muted">
                                            {t.workEmpty}
                                        </p>
                                    ) : (
                                        <div className="mt-4">
                                            <div className="hidden grid-cols-[1fr_auto] gap-4 border-b border-line pb-2 text-xs font-semibold tracking-[0.08em] text-muted uppercase sm:grid">
                                                <span>{t.serviceHeader}</span>
                                                <span>{t.priceHeader}</span>
                                            </div>
                                            <ul className="divide-y divide-line">
                                                {job.services.map((service) => (
                                                    <li
                                                        key={service.id}
                                                        className="flex flex-wrap items-start justify-between gap-3 py-3.5"
                                                    >
                                                        <span className="text-sm font-medium text-ink">
                                                            {service.name[
                                                                lang
                                                            ] ||
                                                                service.name.en}
                                                        </span>
                                                        <span className="font-en text-sm font-semibold text-ink tabular-nums">
                                                            {formatTaka(
                                                                service.price,
                                                                lang,
                                                            )}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                            <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
                                                <span className="text-sm font-semibold text-ink">
                                                    {t.total}
                                                </span>
                                                <span className="headline text-2xl text-ink tabular-nums">
                                                    {formatTaka(
                                                        job.totalCost,
                                                        lang,
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </ClientCard>

                        <ClientCard className="p-5 sm:p-7">
                            <h2 className="headline text-xl text-ink sm:text-2xl">
                                {t.tasksTitle}
                            </h2>

                            {job.tasks.length === 0 ? (
                                <p className="mt-5 border border-dashed border-line bg-mist/40 px-5 py-6 text-center text-sm text-muted">
                                    {t.tasksEmpty}
                                </p>
                            ) : (
                                <ul className="mt-5 divide-y divide-line border-t border-line">
                                    {job.tasks.map((task) => (
                                        <li
                                            key={task.id}
                                            className="flex items-start gap-3 py-3.5 text-[15px] font-medium text-ink"
                                        >
                                            <CheckIcon
                                                className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                                                aria-hidden="true"
                                            />
                                            {task.name[lang] || task.name.en}
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <p className="mt-4 text-xs leading-relaxed text-muted">
                                {t.tasksNote}
                            </p>
                        </ClientCard>

                        <ApprovalHistoryCard requests={approvalHistory} />

                        {job.bookingId ? (
                            <ClientCard className="p-5 sm:p-7">
                                <p className="text-brand overline">
                                    {t.bookingTitle}
                                </p>
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                            {t.bookingReference}
                                        </p>
                                        <p
                                            className="mt-1 font-en text-sm font-semibold tracking-[0.06em] text-ink"
                                            dir="ltr"
                                        >
                                            {job.bookingReference}
                                        </p>
                                        {job.serviceTitle[lang] ? (
                                            <p className="mt-1 text-xs text-muted">
                                                {t.service}: {serviceName}
                                            </p>
                                        ) : null}
                                    </div>
                                    <Link
                                        href={bookingShow(job.bookingId)}
                                        className="btn h-11 border border-ink/15 bg-white px-5 text-[11px] text-ink hover:border-brand hover:text-brand"
                                    >
                                        {t.viewBooking}
                                        <ArrowRightIcon
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </ClientCard>
                        ) : null}
                    </div>

                    <aside className="min-w-0 space-y-6 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
                        <JobSummaryCard job={job} />

                        <ClientCard className="p-5 sm:p-6">
                            <p className="text-brand overline">
                                {t.trackTitle}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-muted">
                                {t.trackText}
                            </p>
                            <Link
                                href={trackService({
                                    query: { jc: job.jobCardId },
                                })}
                                className="btn mt-5 h-11 w-full border border-ink/15 bg-white px-5 text-[11px] text-ink hover:border-brand hover:text-brand"
                            >
                                {t.openTracking}
                                <ArrowRightIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        </ClientCard>

                        <ClientCard className="p-5 sm:p-6">
                            <p className="text-brand overline">
                                {t.rebookTitle}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-muted">
                                {t.rebookText}
                            </p>
                            <Link
                                href={rebookUrl(rebookSource)}
                                className="btn btn-primary mt-5 h-11 w-full px-5 text-[11px]"
                            >
                                {t.rebookCta}
                                <ArrowRightIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        </ClientCard>
                    </aside>
                </div>
            </div>
        </>
    );
}

ServiceShow.layout = (page: ReactNode) => (
    <ClientLayout active="services">{page}</ClientLayout>
);

export default ServiceShow;
