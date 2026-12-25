import { useLanguage } from '@/lib/i18n';
import { serviceDetailCopy } from '@/lib/serviceDetailCopy';
import type { ProcessStep } from '@/lib/serviceTypes';
import { DetailHeading } from './DetailHeading';

export function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
    const { lang } = useLanguage();
    const t = serviceDetailCopy[lang].process;

    return (
        <section aria-labelledby="process-title">
            <DetailHeading
                id="process-title"
                eyebrow={t.eyebrow}
                title={t.title}
                description={t.subtitle}
            />

            <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                {steps.map((step, index) => (
                    <li
                        key={step.title[lang]}
                        className="relative"
                        data-reveal
                        data-reveal-delay={String(index * 0.07)}
                    >
                        <div className="flex items-center gap-3">
                            <span className="headline flex h-10 w-10 shrink-0 items-center justify-center bg-ink text-base text-white">
                                {index + 1}
                            </span>
                            <span
                                className="hidden h-px flex-1 bg-line lg:block"
                                aria-hidden="true"
                            />
                        </div>
                        <h3 className="headline mt-4 text-lg text-ink">
                            {step.title[lang]}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                            {step.text[lang]}
                        </p>
                    </li>
                ))}
            </ol>
        </section>
    );
}
