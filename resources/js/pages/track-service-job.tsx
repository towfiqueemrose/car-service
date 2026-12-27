import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ApprovalAlert } from '@/components/track-service/ApprovalAlert';
import { ClientPortalPrompt } from '@/components/track-service/ClientPortalPrompt';
import { JobStatusStepper } from '@/components/track-service/JobStatusStepper';
import { JobSummaryCard } from '@/components/track-service/JobSummaryCard';
import { TaskList } from '@/components/track-service/TaskList';
import { TrackActions } from '@/components/track-service/TrackActions';
import {
    statusPillClasses,
    toneDot,
} from '@/components/track-service/toneStyles';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { formatDateTime } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import { getStageTone, type PublicJob } from '@/lib/trackService';
import { trackService } from '@/routes';

type Props = {
    jobCardId: string;
    verification: string;
    job: PublicJob;
};

function TrackServiceJob({ jobCardId, verification, job }: Props) {
    const { lang } = useLanguage();
    const t = trackServiceCopy[lang];
    const scopeRef = useReveal<HTMLDivElement>();

    return (
        <div ref={scopeRef}>
            <Head title={`${jobCardId} — ${t.metaTitle}`}>
                <meta name="description" content={t.metaDescription} />
                <meta name="robots" content="noindex, follow" />
            </Head>

            <section className="border-b border-line bg-white">
                <div className="shell py-12 sm:py-16 lg:py-20">
                    <div className="mx-auto max-w-3xl text-center">
                        <p className="eyebrow justify-center" data-reveal>
                            <span
                                className="h-2 w-2 bg-brand"
                                aria-hidden="true"
                            />
                            {t.jobPage.eyebrow}
                        </p>
                        <h1
                            className="headline mt-4 text-[2.1rem] leading-tight text-balance text-ink sm:text-5xl lg:text-[3.2rem]"
                            data-reveal
                            data-reveal-delay="0.05"
                        >
                            {t.jobPage.title}
                        </h1>

                        <div
                            className="mt-6 flex flex-wrap items-center justify-center gap-3"
                            data-reveal
                            data-reveal-delay="0.1"
                        >
                            <span className="inline-flex items-center gap-2 border border-line bg-mist/60 px-4 py-2 font-en text-sm font-semibold tracking-[0.06em] text-ink uppercase">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-brand"
                                    aria-hidden="true"
                                />
                                {jobCardId}
                            </span>
                            <Link
                                href={trackService().url}
                                className="inline-flex items-center gap-2 border border-line bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                            >
                                {t.jobPage.trackDifferent}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-mist/30 py-12 sm:py-14 lg:py-16">
                <div className="track-in shell">
                    <div className="border-b border-line pb-6">
                        <p className="text-brand overline">
                            {t.result.jobCardLabel}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                            <h2 className="headline font-en text-2xl tracking-[0.04em] text-ink sm:text-3xl">
                                {job.jobCardId}
                            </h2>
                            <span
                                className={`inline-flex items-center gap-2 border px-3 py-1 text-xs font-semibold ${statusPillClasses(job.status)}`}
                            >
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${toneDot[getStageTone(job.status)]}`}
                                    aria-hidden="true"
                                />
                                {t.status[job.status]}
                            </span>
                        </div>
                        <p className="mt-2 text-xs text-muted">
                            {t.result.lastUpdated}:{' '}
                            {formatDateTime(job.updatedAt, lang)}
                        </p>
                    </div>

                    <div className="mt-8 space-y-8">
                        <ApprovalAlert job={job} />

                        <JobStatusStepper job={job} />

                        <div className="grid gap-8 lg:grid-cols-12">
                            <div className="order-2 min-w-0 space-y-8 lg:order-1 lg:col-span-8">
                                <TaskList tasks={job.tasks} />
                                <TrackActions
                                    job={job}
                                    verification={verification}
                                />
                                <ClientPortalPrompt />
                            </div>

                            <div className="order-1 min-w-0 lg:sticky lg:top-[104px] lg:order-2 lg:col-span-4 lg:self-start">
                                <JobSummaryCard job={job} />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

TrackServiceJob.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default TrackServiceJob;
