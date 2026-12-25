import { CheckIcon } from '@/components/icons';
import { useLanguage } from '@/lib/i18n';
import { serviceDetailCopy } from '@/lib/serviceDetailCopy';
import type { IncludedItem } from '@/lib/serviceTypes';
import { DetailHeading } from './DetailHeading';
import { EmptyState } from './EmptyState';

export function IncludedChecklist({ items }: { items: IncludedItem[] }) {
    const { lang } = useLanguage();
    const t = serviceDetailCopy[lang].included;

    return (
        <section aria-labelledby="included-title">
            <DetailHeading
                id="included-title"
                eyebrow={t.eyebrow}
                title={t.title}
                description={t.subtitle}
            />

            {items.length === 0 ? (
                <EmptyState text={serviceDetailCopy[lang].empty.included} />
            ) : (
                <ul
                    className="mt-7 grid gap-x-8 gap-y-5 border border-line bg-white p-6 sm:grid-cols-2 sm:p-7"
                    data-reveal
                    data-reveal-delay="0.06"
                >
                    {items.map((item) => (
                        <li
                            key={item.title[lang]}
                            className="flex items-start gap-3.5"
                        >
                            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center bg-brand-soft text-brand">
                                <CheckIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <div>
                                <p className="text-[15px] font-semibold text-ink">
                                    {item.title[lang]}
                                </p>
                                {item.description?.[lang] ? (
                                    <p className="mt-1 text-sm leading-relaxed text-muted">
                                        {item.description[lang]}
                                    </p>
                                ) : null}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
