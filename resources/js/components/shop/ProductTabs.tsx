import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { CheckIcon } from '@/components/icons';
import { useLanguage } from '@/lib/i18n';
import { productDetailCopy } from '@/lib/productDetailCopy';
import type { ProductDetail } from '@/lib/productTypes';

type TabKey = 'description' | 'specs' | 'warranty';

export function ProductTabs({ product }: { product: ProductDetail }) {
    const { lang } = useLanguage();
    const copy = productDetailCopy[lang];
    const t = copy.tabs;
    const baseId = useId();
    const [active, setActive] = useState<TabKey>('description');
    const tabRefs = useRef<Record<TabKey, HTMLButtonElement | null>>({
        description: null,
        specs: null,
        warranty: null,
    });

    const tabs: { key: TabKey; label: string }[] = [
        { key: 'description', label: t.description },
        { key: 'specs', label: t.specs },
        { key: 'warranty', label: t.warranty },
    ];

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        const order: TabKey[] = ['description', 'specs', 'warranty'];
        const currentIndex = order.indexOf(active);
        let nextIndex: number | null = null;

        if (event.key === 'ArrowRight') {
            nextIndex = (currentIndex + 1) % order.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex = (currentIndex - 1 + order.length) % order.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = order.length - 1;
        }

        if (nextIndex !== null) {
            event.preventDefault();
            const nextKey = order[nextIndex];
            setActive(nextKey);
            tabRefs.current[nextKey]?.focus();
        }
    };

    return (
        <section
            aria-label={t.aria}
            className="border border-line bg-white"
            data-reveal
        >
            <div
                role="tablist"
                aria-label={t.aria}
                className="flex gap-1 overflow-x-auto border-b border-line px-2 sm:px-4"
            >
                {tabs.map((tab) => {
                    const selected = active === tab.key;

                    return (
                        <button
                            key={tab.key}
                            ref={(element) => {
                                tabRefs.current[tab.key] = element;
                            }}
                            type="button"
                            role="tab"
                            id={`${baseId}-tab-${tab.key}`}
                            aria-selected={selected}
                            aria-controls={`${baseId}-panel-${tab.key}`}
                            tabIndex={selected ? 0 : -1}
                            onClick={() => setActive(tab.key)}
                            onKeyDown={handleKeyDown}
                            className={`relative shrink-0 cursor-pointer px-4 py-4 text-sm font-semibold whitespace-nowrap transition-colors after:absolute after:inset-x-4 after:bottom-0 after:h-0.5 after:transition-colors ${
                                selected
                                    ? 'text-ink after:bg-brand'
                                    : 'text-muted after:bg-transparent hover:text-ink'
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <div
                role="tabpanel"
                id={`${baseId}-panel-${active}`}
                aria-labelledby={`${baseId}-tab-${active}`}
                className="p-6 sm:p-8"
            >
                {active === 'description' ? (
                    <div className="space-y-8">
                        {product.highlights.length > 0 ? (
                            <div>
                                <p className="text-brand overline">
                                    {t.highlights}
                                </p>
                                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                                    {product.highlights.map((highlight) => (
                                        <li
                                            key={highlight[lang]}
                                            className="flex items-start gap-2.5 text-[15px] text-ink/85"
                                        >
                                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center bg-brand-soft text-brand">
                                                <CheckIcon
                                                    className="h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            {highlight[lang]}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : null}

                        <div className="max-w-3xl space-y-4">
                            {product.description.map((paragraph) => (
                                <p
                                    key={paragraph[lang]}
                                    className="text-[15px] leading-relaxed text-muted"
                                >
                                    {paragraph[lang]}
                                </p>
                            ))}
                        </div>
                    </div>
                ) : null}

                {active === 'specs' ? (
                    <div className="max-w-3xl overflow-x-auto">
                        <table className="w-full border-collapse text-left">
                            <caption className="sr-only">
                                {t.specCaption}
                            </caption>
                            <tbody className="divide-y divide-line border-y border-line">
                                {product.specs.map((spec) => (
                                    <tr key={spec.label[lang]}>
                                        <th
                                            scope="row"
                                            className="w-2/5 bg-mist/50 px-4 py-3.5 align-top sm:w-1/3 sm:px-5"
                                        >
                                            <span className="text-muted overline">
                                                {spec.label[lang]}
                                            </span>
                                        </th>
                                        <td className="px-4 py-3.5 align-top text-sm leading-relaxed text-ink sm:px-5">
                                            {spec.value[lang]}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : null}

                {active === 'warranty' ? (
                    <div className="grid gap-5 md:grid-cols-2">
                        {[product.warranty, product.returns].map(
                            (policy, index) => (
                                <div
                                    key={policy.title[lang]}
                                    className={`border p-6 ${
                                        index === 0
                                            ? 'border-l-4 border-brand/25 border-l-brand bg-brand-soft/60'
                                            : 'border-line bg-white'
                                    }`}
                                >
                                    <h3 className="headline text-lg text-ink sm:text-xl">
                                        {policy.title[lang]}
                                    </h3>
                                    <ul className="mt-4 space-y-3">
                                        {policy.points.map((point) => (
                                            <li
                                                key={point[lang]}
                                                className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/85"
                                            >
                                                <span
                                                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center ${
                                                        index === 0
                                                            ? 'bg-brand text-white'
                                                            : 'bg-brand-soft text-brand'
                                                    }`}
                                                >
                                                    <CheckIcon
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                {point[lang]}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ),
                        )}
                    </div>
                ) : null}
            </div>
        </section>
    );
}
