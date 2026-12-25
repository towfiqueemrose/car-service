import { useId, useState } from 'react';
import { ChevronDownIcon } from '@/components/icons';
import { useLanguage } from '@/lib/i18n';
import { serviceDetailCopy } from '@/lib/serviceDetailCopy';
import type { FaqItem } from '@/lib/serviceTypes';
import { DetailHeading } from './DetailHeading';
import { EmptyState } from './EmptyState';

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
    const { lang } = useLanguage();
    const t = serviceDetailCopy[lang].faq;
    const [open, setOpen] = useState<number | null>(0);
    const baseId = useId();

    return (
        <section aria-labelledby="faq-title">
            <DetailHeading
                id="faq-title"
                eyebrow={t.eyebrow}
                title={t.title}
                description={t.subtitle}
            />

            {faqs.length === 0 ? (
                <EmptyState text={serviceDetailCopy[lang].empty.faqs} />
            ) : (
                <div className="mt-7 border-t border-line">
                    {faqs.map((faq, index) => {
                        const isOpen = open === index;
                        const panelId = `${baseId}-faq-panel-${index}`;

                        return (
                            <div
                                key={faq.q[lang]}
                                className="border-b border-line"
                                data-reveal
                                data-reveal-delay={String(index * 0.03)}
                            >
                                <h3>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setOpen(isOpen ? null : index)
                                        }
                                        aria-expanded={isOpen}
                                        aria-controls={panelId}
                                        className="flex w-full cursor-pointer items-center justify-between gap-5 py-5 text-left"
                                    >
                                        <span className="flex items-baseline gap-3.5">
                                            <span className="font-en text-xs text-brand">
                                                {String(index + 1).padStart(
                                                    2,
                                                    '0',
                                                )}
                                            </span>
                                            <span className="text-[15px] font-semibold text-ink sm:text-base">
                                                {faq.q[lang]}
                                            </span>
                                        </span>
                                        <span
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center border transition-all duration-300 ${
                                                isOpen
                                                    ? 'rotate-180 border-brand bg-brand text-white'
                                                    : 'border-line text-ink'
                                            }`}
                                            aria-hidden="true"
                                        >
                                            <ChevronDownIcon className="h-4 w-4" />
                                        </span>
                                    </button>
                                </h3>
                                <div
                                    id={panelId}
                                    className={`grid transition-all duration-300 ease-out ${
                                        isOpen
                                            ? 'grid-rows-[1fr] opacity-100'
                                            : 'grid-rows-[0fr] opacity-0'
                                    }`}
                                >
                                    <div className="overflow-hidden">
                                        <p className="pr-8 pb-6 text-sm leading-relaxed text-muted sm:pl-8">
                                            {faq.a[lang]}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
