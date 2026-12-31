import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    ClientCard,
    ClientPagination,
    EmptyState,
    StatusPill,
} from '@/components/client/ClientUi';
import { ArrowRightIcon, CarIcon, ClockIcon } from '@/components/icons';
import { statusPillClasses } from '@/components/track-service/toneStyles';
import { ClientLayout } from '@/layouts/ClientLayout';
import { clientCopy } from '@/lib/clientCopy';
import type {
    ClientJobSummary,
    ClientPaginator,
    Localized,
} from '@/lib/clientTypes';
import { formatDateTime, formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import { create as bookingCreate } from '@/routes/client/bookings';
import { show as serviceShow } from '@/routes/client/services';

type Props = {
    jobs: ClientPaginator<ClientJobSummary>;
};

function ServicesIndex({ jobs }: Props) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang];
    const t = copy.services;
    const trackCopy = trackServiceCopy[lang];
    const serviceName = (title: Localized): string =>
        title[lang].trim() || copy.common.fallbackService;
    const jobServiceNames = (job: ClientJobSummary): string => {
        const names = job.services
            .map((line) => line.name[lang].trim())
            .filter((name) => name !== '');

        return names.length > 0
            ? names.join(' · ')
            : serviceName(job.serviceTitle);
    };

    return (
        <>
            <Head title={t.metaTitle}>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="space-y-5">
                {jobs.data.length === 0 ? (
                    <EmptyState
                        title={t.emptyTitle}
                        text={t.emptyText}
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
                ) : (
                    <>
                        <ul className="space-y-3">
                            {jobs.data.map((job) => (
                                <li key={job.id}>
                                    <Link
                                        href={serviceShow(job.id)}
                                        className="group block border border-line bg-white p-4 transition-colors hover:border-brand sm:p-5"
                                    >
                                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <span
                                                        className="font-en text-xs font-semibold tracking-[0.06em] text-muted uppercase"
                                                        dir="ltr"
                                                    >
                                                        {job.jobCardId}
                                                    </span>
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
                                                </div>
                                                <h2 className="headline mt-2 text-lg text-ink sm:text-xl">
                                                    {jobServiceNames(job)}
                                                </h2>
                                                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                                                    <CarIcon
                                                        className="h-4 w-4 text-brand"
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        {job.vehicle.brand}{' '}
                                                        {job.vehicle.model}
                                                    </span>
                                                    {job.vehicle
                                                        .registration ? (
                                                        <>
                                                            <span aria-hidden="true">
                                                                ·
                                                            </span>
                                                            <span
                                                                className="font-en text-xs tracking-[0.04em]"
                                                                dir="ltr"
                                                            >
                                                                {
                                                                    job.vehicle
                                                                        .registration
                                                                }
                                                            </span>
                                                        </>
                                                    ) : null}
                                                </p>
                                            </div>

                                            <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-3 lg:border-t-0 lg:border-l lg:border-line lg:pt-0 lg:pl-6">
                                                <div>
                                                    <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                                        {t.updated}
                                                    </p>
                                                    <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                                                        <ClockIcon
                                                            className="h-4 w-4 text-brand"
                                                            aria-hidden="true"
                                                        />
                                                        {formatDateTime(
                                                            job.updatedAt,
                                                            lang,
                                                        )}
                                                    </p>
                                                    <p className="mt-1 text-xs text-muted">
                                                        {t.total}:{' '}
                                                        <span className="font-semibold text-ink">
                                                            {formatTaka(
                                                                job.totalCost,
                                                                lang,
                                                            )}
                                                        </span>
                                                    </p>
                                                </div>
                                                <ArrowRightIcon
                                                    className="h-4 w-4 text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-brand"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        <ClientCard className="p-4">
                            <ClientPagination paginator={jobs} />
                        </ClientCard>
                    </>
                )}
            </div>
        </>
    );
}

ServicesIndex.layout = (page: ReactNode) => (
    <ClientLayout active="services">{page}</ClientLayout>
);

export default ServicesIndex;
