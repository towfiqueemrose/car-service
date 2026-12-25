import { type FormEvent } from 'react';
import { AlertIcon, ArrowRightIcon, ShieldIcon } from '@/components/icons';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import { DEMO_JOBS } from '@/lib/trackService';

export type TrackFieldErrors = {
    jobCardId?: string;
    verification?: string;
};

type TrackSearchFormProps = {
    jobCardId: string;
    verification: string;
    onJobCardChange: (value: string) => void;
    onVerificationChange: (value: string) => void;
    fieldErrors: TrackFieldErrors;
    error: string | null;
    loading: boolean;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onDemo: (jobCardId: string, verification: string) => void;
};

export function TrackSearchForm({
    jobCardId,
    verification,
    onJobCardChange,
    onVerificationChange,
    fieldErrors,
    error,
    loading,
    onSubmit,
    onDemo,
}: TrackSearchFormProps) {
    const { lang } = useLanguage();
    const t = trackServiceCopy[lang].search;

    const primaryDemo = DEMO_JOBS[0];
    const moreDemos = DEMO_JOBS.slice(1);

    return (
        <form
            onSubmit={onSubmit}
            noValidate
            aria-busy={loading}
            className="border border-t-4 border-line border-t-brand bg-white p-6 shadow-[0_30px_70px_-48px_rgba(14,16,19,0.45)] sm:p-8"
        >
            <h2 className="headline text-xl text-ink sm:text-2xl">{t.title}</h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="track-job-card" className="field-label">
                        {t.jobLabel}
                    </label>
                    <input
                        id="track-job-card"
                        name="job_card_id"
                        type="text"
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        value={jobCardId}
                        onChange={(event) =>
                            onJobCardChange(event.target.value)
                        }
                        placeholder={t.jobPlaceholder}
                        aria-invalid={Boolean(fieldErrors.jobCardId)}
                        aria-describedby={
                            fieldErrors.jobCardId
                                ? 'track-job-card-hint track-job-card-error'
                                : 'track-job-card-hint'
                        }
                        className="field font-en uppercase placeholder:normal-case"
                    />
                    <p
                        id="track-job-card-hint"
                        className="mt-1.5 text-xs leading-relaxed text-muted"
                    >
                        {t.jobHint}
                    </p>
                    {fieldErrors.jobCardId ? (
                        <p
                            id="track-job-card-error"
                            className="mt-1.5 text-xs text-red-600"
                        >
                            {fieldErrors.jobCardId}
                        </p>
                    ) : null}
                </div>

                <div>
                    <label htmlFor="track-verification" className="field-label">
                        {t.verifyLabel}
                    </label>
                    <input
                        id="track-verification"
                        name="verification"
                        type="text"
                        autoComplete="off"
                        spellCheck={false}
                        value={verification}
                        onChange={(event) =>
                            onVerificationChange(event.target.value)
                        }
                        placeholder={t.verifyPlaceholder}
                        aria-invalid={Boolean(fieldErrors.verification)}
                        aria-describedby={
                            fieldErrors.verification
                                ? 'track-verification-hint track-verification-error'
                                : 'track-verification-hint'
                        }
                        className="field"
                    />
                    <p
                        id="track-verification-hint"
                        className="mt-1.5 text-xs leading-relaxed text-muted"
                    >
                        {t.verifyHint}
                    </p>
                    {fieldErrors.verification ? (
                        <p
                            id="track-verification-error"
                            className="mt-1.5 text-xs text-red-600"
                        >
                            {fieldErrors.verification}
                        </p>
                    ) : null}
                </div>
            </div>

            {error ? (
                <p
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700"
                >
                    <AlertIcon
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                    />
                    {error}
                </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary group h-12 min-w-[200px] disabled:cursor-wait disabled:opacity-80"
                >
                    {loading ? (
                        <>
                            <span
                                className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
                                aria-hidden="true"
                            />
                            {t.submitting}
                        </>
                    ) : (
                        <>
                            {t.submit}
                            <ArrowRightIcon
                                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                aria-hidden="true"
                            />
                        </>
                    )}
                </button>

                <div className="text-[13px] leading-relaxed text-muted">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span>{t.demoLabel}</span>
                        <button
                            type="button"
                            onClick={() =>
                                onDemo(
                                    primaryDemo.jobCardId,
                                    primaryDemo.verification,
                                )
                            }
                            disabled={loading}
                            className="cursor-pointer border-b border-brand/40 font-en text-ink transition-colors hover:border-brand hover:text-brand disabled:cursor-wait disabled:opacity-60"
                        >
                            {t.demoHint}
                        </button>
                    </p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span>{t.moreDemos}</span>
                        {moreDemos.map((demo) => (
                            <button
                                key={demo.jobCardId}
                                type="button"
                                onClick={() =>
                                    onDemo(demo.jobCardId, demo.verification)
                                }
                                disabled={loading}
                                className="cursor-pointer border-b border-line font-en text-muted transition-colors hover:border-brand hover:text-brand disabled:cursor-wait disabled:opacity-60"
                            >
                                {demo.jobCardId} / {demo.verification}
                            </button>
                        ))}
                    </p>
                </div>
            </div>

            <p className="mt-6 flex items-start gap-2 border-t border-line pt-5 text-xs leading-relaxed text-muted">
                <ShieldIcon
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                    aria-hidden="true"
                />
                {t.privacy}
            </p>
        </form>
    );
}
