import { Head, router } from '@inertiajs/react';
import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
} from 'react';
import {
    TrackSearchForm,
    type TrackFieldErrors,
} from '@/components/track-service/TrackSearchForm';
import { TrackSkeleton } from '@/components/track-service/TrackSkeleton';
import { toneDot } from '@/components/track-service/toneStyles';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import {
    JOB_CARD_PATTERN,
    isValidVerificationFormat,
    trackJobCard,
} from '@/lib/trackService';
import { trackService } from '@/routes';

type Phase = 'idle' | 'loading';

function TrackService({
    initialJobCardId = '',
}: {
    initialJobCardId?: string;
}) {
    const { lang } = useLanguage();
    const t = trackServiceCopy[lang];
    const scopeRef = useReveal<HTMLDivElement>();

    const [jobCardId, setJobCardId] = useState(
        initialJobCardId.toUpperCase().slice(0, 20),
    );
    const [verification, setVerification] = useState('');
    const [fieldErrors, setFieldErrors] = useState<TrackFieldErrors>({});
    const [error, setError] = useState<string | null>(null);
    const [phase, setPhase] = useState<Phase>('idle');

    const requestIdRef = useRef(0);

    useEffect(() => {
        return () => {
            requestIdRef.current += 1;
        };
    }, []);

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

            return;
        }

        const requestId = requestIdRef.current + 1;
        requestIdRef.current = requestId;

        setPhase('loading');

        const result = await trackJobCard(normalizedJob, rawVerification);

        if (requestIdRef.current !== requestId) {
            return;
        }

        if (result.ok) {
            router.visit(
                trackService({
                    query: {
                        jc: result.job.jobCardId,
                        c: rawVerification,
                    },
                }).url,
            );

            return;
        }

        setPhase('idle');
        setError(t.search.errors.notFound);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        void runTrack(jobCardId, verification);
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
        </div>
    );
}

TrackService.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default TrackService;
