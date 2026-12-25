import { Head } from '@inertiajs/react';
import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
} from 'react';
import { ApprovalAlert } from '@/components/track-service/ApprovalAlert';
import { ClientPortalPrompt } from '@/components/track-service/ClientPortalPrompt';
import { JobStatusStepper } from '@/components/track-service/JobStatusStepper';
import { JobSummaryCard } from '@/components/track-service/JobSummaryCard';
import { TaskList } from '@/components/track-service/TaskList';
import { TrackActions } from '@/components/track-service/TrackActions';
import {
    TrackSearchForm,
    type TrackFieldErrors,
} from '@/components/track-service/TrackSearchForm';
import { TrackSkeleton } from '@/components/track-service/TrackSkeleton';
import {
    statusPillClasses,
    toneDot,
} from '@/components/track-service/toneStyles';
import { RotateCcwIcon } from '@/components/icons';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { formatDateTime } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import {
    JOB_CARD_PATTERN,
    getStageTone,
    isValidVerificationFormat,
    trackJobCard,
    type PublicJob,
} from '@/lib/trackService';

type Phase = 'idle' | 'loading' | 'success';

function TrackService() {
    const { lang } = useLanguage();
    const t = trackServiceCopy[lang];
    const scopeRef = useReveal<HTMLDivElement>();

    const [jobCardId, setJobCardId] = useState('');
    const [verification, setVerification] = useState('');
    const [fieldErrors, setFieldErrors] = useState<TrackFieldErrors>({});
    const [error, setError] = useState<string | null>(null);
    const [phase, setPhase] = useState<Phase>('idle');
    const [job, setJob] = useState<PublicJob | null>(null);

    const requestIdRef = useRef(0);
    const resultRef = useRef<HTMLDivElement>(null);

    // Prefill the Job Card ID from ?job= (verification detail is never put in the URL).
    useEffect(() => {
        const jobParam = new URLSearchParams(window.location.search).get('job');

        if (jobParam) {
            setJobCardId(jobParam.toUpperCase().slice(0, 20));
        }
    }, []);

    useEffect(() => {
        return () => {
            requestIdRef.current += 1;
        };
    }, []);

    // Move focus + scroll to the result once a job loads.
    useEffect(() => {
        if (phase !== 'success' || !job) {
            return;
        }

        const element = resultRef.current;

        if (!element) {
            return;
        }

        const reduce = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        const frame = window.requestAnimationFrame(() => {
            element.focus({ preventScroll: true });
            element.scrollIntoView({
                behavior: reduce ? 'auto' : 'smooth',
                block: 'start',
            });
        });

        return () => window.cancelAnimationFrame(frame);
    }, [phase, job]);

    const runTrack = async (rawJob: string, rawVerification: string) => {
        const errors: TrackFieldErrors = {};
        const normalizedJob = rawJob.trim().toUpperCase();

        if (!normalizedJob) {
            errors.jobCardId = t.search.errors.jobRequired;
        } else if (!JOB_CARD_PATTERN.test(normalizedJob)) {
            errors.jobCardId = t.search.errors.jobFormat;
        }

        if (!rawVerification.trim()) {
            errors.verification = t.search.errors.verifyRequired;
        } else if (!isValidVerificationFormat(rawVerification)) {
            errors.verification = t.search.errors.verifyFormat;
        }

        setFieldErrors(errors);
        setError(null);

        if (errors.jobCardId || errors.verification) {
            setPhase('idle');
            setJob(null);

            return;
        }

        const requestId = requestIdRef.current + 1;
        requestIdRef.current = requestId;

        setPhase('loading');
        setJob(null);

        const result = await trackJobCard(normalizedJob, rawVerification);

        if (requestIdRef.current !== requestId) {
            return;
        }

        if (result.ok) {
            setJob(result.job);
            setPhase('success');

            const url = new URL(window.location.href);
            url.searchParams.set('job', result.job.jobCardId);
            window.history.replaceState(
                window.history.state,
                '',
                url.toString(),
            );
        } else {
            setPhase('idle');
            setError(t.search.errors.notFound);
        }
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        void runTrack(jobCardId, verification);
    };

    const handleDemo = (demoJob: string, demoVerification: string) => {
        setJobCardId(demoJob);
        setVerification(demoVerification);
        setFieldErrors({});
        setError(null);
        void runTrack(demoJob, demoVerification);
    };

    const handleReset = () => {
        setPhase('idle');
        setJob(null);
        setError(null);
        setFieldErrors({});
        setVerification('');
        setJobCardId('');

        const url = new URL(window.location.href);
        url.searchParams.delete('job');
        window.history.replaceState(window.history.state, '', url.toString());

        window.requestAnimationFrame(() => {
            document.getElementById('track-job-card')?.focus();
        });
    };

    const handleJobChange = (value: string) => {
        setJobCardId(value);
        setFieldErrors((current) => ({
            ...current,
            jobCardId: undefined,
        }));
        setError(null);
    };

    const handleVerificationChange = (value: string) => {
        setVerification(value);
        setFieldErrors((current) => ({
            ...current,
            verification: undefined,
        }));
        setError(null);
    };

    const legend = [
        { key: 'pending', dot: 'bg-slate-400', label: t.search.legend.pending },
        { key: 'active', dot: toneDot.indigo, label: t.search.legend.active },
        {
            key: 'approval',
            dot: toneDot.amber,
            label: t.search.legend.approval,
        },
        { key: 'done', dot: toneDot.emerald, label: t.search.legend.done },
    ];

    return (
        <div ref={scopeRef}>
            <Head title={t.metaTitle}>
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
                            {t.hero.eyebrow}
                        </p>
                        <h1
                            className="headline mt-4 text-[2.1rem] leading-tight text-balance text-ink sm:text-5xl lg:text-[3.2rem]"
                            data-reveal
                            data-reveal-delay="0.05"
                        >
                            {t.hero.title}
                        </h1>
                        <p
                            className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base"
                            data-reveal
                            data-reveal-delay="0.1"
                        >
                            {t.hero.subtitle}
                        </p>
                    </div>

                    <div
                        className="mx-auto mt-9 max-w-3xl"
                        data-reveal
                        data-reveal-delay="0.14"
                    >
                        <TrackSearchForm
                            jobCardId={jobCardId}
                            verification={verification}
                            onJobCardChange={handleJobChange}
                            onVerificationChange={handleVerificationChange}
                            fieldErrors={fieldErrors}
                            error={error}
                            loading={phase === 'loading'}
                            onSubmit={handleSubmit}
                            onDemo={handleDemo}
                        />

                        <ul
                            aria-label={t.search.legendTitle}
                            className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted"
                        >
                            <li className="font-medium text-ink">
                                {t.search.legendTitle}
                            </li>
                            {legend.map((item) => (
                                <li
                                    key={item.key}
                                    className="inline-flex items-center gap-2"
                                >
                                    <span
                                        className={`h-2 w-2 rounded-full ${item.dot}`}
                                        aria-hidden="true"
                                    />
                                    {item.label}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {phase === 'loading' ? (
                <section
                    aria-label={t.loading.checking}
                    className="bg-mist/30 py-12 sm:py-14 lg:py-16"
                >
                    <div className="shell">
                        <TrackSkeleton label={t.loading.checking} />
                    </div>
                </section>
            ) : null}

            {phase === 'success' && job ? (
                <section className="bg-mist/30 py-12 sm:py-14 lg:py-16">
                    <div
                        ref={resultRef}
                        tabIndex={-1}
                        className="track-in shell scroll-mt-28 outline-none"
                    >
                        <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
                            <div>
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

                            <button
                                type="button"
                                onClick={handleReset}
                                className="inline-flex w-fit cursor-pointer items-center gap-2 border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                            >
                                <RotateCcwIcon
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                                {t.result.reset}
                            </button>
                        </div>

                        <div className="mt-8 space-y-8">
                            <ApprovalAlert job={job} />

                            <JobStatusStepper job={job} />

                            <div className="grid gap-8 lg:grid-cols-12">
                                <div className="order-2 min-w-0 space-y-8 lg:order-1 lg:col-span-8">
                                    <TaskList tasks={job.tasks} />
                                    <TrackActions job={job} />
                                    <ClientPortalPrompt />
                                </div>

                                <div className="order-1 min-w-0 lg:sticky lg:top-[104px] lg:order-2 lg:col-span-4 lg:self-start">
                                    <JobSummaryCard job={job} />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            ) : null}
        </div>
    );
}

TrackService.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default TrackService;
