import { useEffect, useRef, useState } from 'react';
import { ChatIcon, CheckIcon, CopyIcon, PhoneIcon } from '@/components/icons';
import { contactWhatsAppHref } from '@/lib/contactSettings';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import type { PublicJob } from '@/lib/trackService';

type CopyState = 'idle' | 'copied' | 'error';

export function TrackActions({
    job,
    verification,
}: {
    job: PublicJob;
    verification: string;
}) {
    const { lang, copy, contact } = useLanguage();
    const t = trackServiceCopy[lang].actions;
    const [copyState, setCopyState] = useState<CopyState>('idle');
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    const whatsappText = t.whatsappText.replace('{job}', job.jobCardId);
    const whatsappHref = contactWhatsAppHref(
        contact.details.phone,
        whatsappText,
    );

    const handleCopy = async () => {
        const params = new URLSearchParams({
            jc: job.jobCardId,
            c: verification,
        });
        const url = `${window.location.origin}/track-service?${params.toString()}`;

        try {
            if (!navigator.clipboard?.writeText) {
                throw new Error('Clipboard unavailable');
            }

            await navigator.clipboard.writeText(url);
            setCopyState('copied');
        } catch {
            setCopyState('error');
        }

        if (timerRef.current) {
            window.clearTimeout(timerRef.current);
        }

        timerRef.current = window.setTimeout(() => {
            setCopyState('idle');
        }, 2600);
    };

    return (
        <section
            aria-labelledby="actions-title"
            className="border border-line bg-white p-6 sm:p-7"
        >
            <p className="text-brand overline">{t.eyebrow}</p>
            <h2
                id="actions-title"
                className="headline mt-2 text-xl text-ink sm:text-2xl"
            >
                {t.title}
            </h2>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <a
                    href={`tel:${copy.topbar.phoneHref}`}
                    className="inline-flex h-12 items-center justify-center gap-2.5 bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-brand"
                >
                    <PhoneIcon className="h-4 w-4" aria-hidden="true" />
                    {t.call}
                </a>

                <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center gap-2.5 border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                >
                    <ChatIcon
                        className="h-4 w-4 text-brand"
                        aria-hidden="true"
                    />
                    {t.whatsapp}
                </a>

                <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                >
                    {copyState === 'copied' ? (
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
                    {copyState === 'copied' ? t.copied : t.copy}
                </button>
            </div>

            <p
                role="status"
                aria-live="polite"
                className={`mt-3 text-xs leading-relaxed ${
                    copyState === 'error' ? 'text-red-600' : 'sr-only'
                }`}
            >
                {copyState === 'error'
                    ? t.copyError
                    : copyState === 'copied'
                      ? t.copied
                      : ''}
            </p>
        </section>
    );
}
