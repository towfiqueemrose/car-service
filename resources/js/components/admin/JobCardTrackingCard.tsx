import { useEffect, useRef, useState } from 'react';
import {
    btnPrimary,
    btnSecondary,
} from '@/components/admin/AdminUi';
import {
    ArrowUpRightIcon,
    CarIcon,
    CheckIcon,
    CopyIcon,
    GlobeIcon,
    PhoneIcon,
} from '@/components/icons';
import { trackService } from '@/routes';

type CopyFeedback = {
    key: string;
    ok: boolean;
};

function CopyButton({
    label,
    copied,
    failed,
    onClick,
}: {
    label: string;
    copied: boolean;
    failed: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            title={copied ? 'Copied' : failed ? 'Copy failed' : label}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-line bg-white text-muted transition-colors hover:border-brand hover:text-brand"
        >
            {copied ? (
                <CheckIcon
                    className="h-3.5 w-3.5 text-emerald-600"
                    aria-hidden="true"
                />
            ) : (
                <CopyIcon className="h-3.5 w-3.5" aria-hidden="true" />
            )}
        </button>
    );
}

export function JobCardTrackingCard({
    jobCardId,
    phone,
    registration,
}: {
    jobCardId: string;
    phone: string;
    registration: string;
}) {
    const [feedback, setFeedback] = useState<CopyFeedback | null>(null);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    const verification = phone || registration;
    const liveTrackUrl = trackService({
        query: {
            jc: jobCardId,
            ...(verification ? { c: verification } : {}),
        },
    }).url;
    const shareTrackUrl = trackService({
        query: { jc: jobCardId },
    }).url;

    const copyToClipboard = async (key: string, value: string) => {
        let ok = true;

        try {
            if (!navigator.clipboard?.writeText) {
                throw new Error('Clipboard unavailable');
            }

            await navigator.clipboard.writeText(value);
        } catch {
            ok = false;
        }

        setFeedback({ key, ok });

        if (timerRef.current) {
            window.clearTimeout(timerRef.current);
        }

        timerRef.current = window.setTimeout(() => {
            setFeedback(null);
        }, 2600);
    };

    const copyShareLink = () => {
        const url = `${window.location.origin}${shareTrackUrl}`;
        void copyToClipboard('share-link', url);
    };

    const copyState = (key: string) => ({
        copied: feedback?.key === key && feedback.ok,
        failed: feedback?.key === key && !feedback.ok,
    });

    const shareCopy = copyState('share-link');
    const jobCardCopy = copyState('job-card-id');
    const phoneCopy = copyState('phone');
    const registrationCopy = copyState('registration');

    return (
        <section
            aria-labelledby="tracking-details-title"
            className="relative overflow-hidden border border-brand/30 bg-brand-soft/50"
        >
            <div className="h-1 w-full bg-brand" aria-hidden="true" />
            <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand text-white">
                            <GlobeIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-[10px] font-semibold tracking-[0.16em] text-brand uppercase">
                                Public tracking
                            </p>
                            <h2
                                id="tracking-details-title"
                                className="headline mt-1 text-xl text-ink"
                            >
                                Customer tracking details
                            </h2>
                            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                                Customers can track this job at{' '}
                                <span className="font-mono text-ink">
                                    /track-service
                                </span>{' '}
                                using the job card ID plus the phone number or
                                registration number below.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href={liveTrackUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={btnPrimary}
                        >
                            <ArrowUpRightIcon
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                            Open live tracking
                        </a>
                        <button
                            type="button"
                            onClick={copyShareLink}
                            className={btnSecondary}
                        >
                            {shareCopy.copied ? (
                                <CheckIcon
                                    className="h-4 w-4 text-emerald-600"
                                    aria-hidden="true"
                                />
                            ) : (
                                <CopyIcon
                                    className="h-4 w-4 text-brand"
                                    aria-hidden="true"
                                />
                            )}
                            {shareCopy.copied
                                ? 'Link copied'
                                : shareCopy.failed
                                  ? 'Copy failed'
                                  : 'Copy tracking link'}
                        </button>
                    </div>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-3">
                    <div className="border border-line bg-white p-4">
                        <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                            Job Card ID
                        </p>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                            <p className="font-mono text-lg font-semibold text-ink">
                                {jobCardId}
                            </p>
                            <CopyButton
                                label="Copy job card ID"
                                copied={jobCardCopy.copied}
                                failed={jobCardCopy.failed}
                                onClick={() =>
                                    void copyToClipboard(
                                        'job-card-id',
                                        jobCardId,
                                    )
                                }
                            />
                        </div>
                    </div>

                    <div className="border border-line bg-white p-4">
                        <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                            <PhoneIcon
                                className="h-3.5 w-3.5 text-brand"
                                aria-hidden="true"
                            />
                            Customer phone
                        </p>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                            <p
                                className="font-mono text-lg font-semibold text-ink"
                                dir="ltr"
                            >
                                {phone || '—'}
                            </p>
                            {phone ? (
                                <CopyButton
                                    label="Copy customer phone"
                                    copied={phoneCopy.copied}
                                    failed={phoneCopy.failed}
                                    onClick={() =>
                                        void copyToClipboard('phone', phone)
                                    }
                                />
                            ) : null}
                        </div>
                    </div>

                    <div className="border border-line bg-white p-4">
                        <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                            <CarIcon
                                className="h-3.5 w-3.5 text-brand"
                                aria-hidden="true"
                            />
                            Registration
                        </p>
                        {registration ? (
                            <div className="mt-1.5 flex items-center justify-between gap-2">
                                <p className="font-en text-base font-semibold tracking-[0.04em] text-ink">
                                    {registration}
                                </p>
                                <CopyButton
                                    label="Copy registration"
                                    copied={registrationCopy.copied}
                                    failed={registrationCopy.failed}
                                    onClick={() =>
                                        void copyToClipboard(
                                            'registration',
                                            registration,
                                        )
                                    }
                                />
                            </div>
                        ) : (
                            <p className="mt-1.5 text-sm text-muted">
                                No registration — use phone
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
