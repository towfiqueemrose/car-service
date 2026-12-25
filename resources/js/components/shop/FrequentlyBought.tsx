import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { CartIcon, CheckIcon } from '@/components/icons';
import { DetailHeading } from '@/components/service-detail/DetailHeading';
import { formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { productDetailCopy } from '@/lib/productDetailCopy';
import {
    effectivePrice,
    type ProductDetail,
    type ProductSummary,
} from '@/lib/productTypes';
import { useShop, type CartProductInput } from '@/lib/shopStore';
import { show as shopShow } from '@/routes/shop';

type FrequentlyBoughtProps = {
    product: ProductDetail;
    items: ProductSummary[];
};

type BundleItem = CartProductInput & { isMain: boolean };

export function FrequentlyBought({ product, items }: FrequentlyBoughtProps) {
    const { lang } = useLanguage();
    const t = productDetailCopy[lang].fbt;
    const { addBundle } = useShop();
    const [added, setAdded] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    if (items.length === 0) {
        return null;
    }

    const firstImage = product.images[0];
    const bundleItems: BundleItem[] = [
        {
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            sku: product.sku,
            image: firstImage?.src ?? '',
            imageAlt: firstImage?.alt ?? product.name,
            unitPrice: effectivePrice(product),
            isMain: true,
        },
        ...items.map((item) => ({
            slug: item.slug,
            name: item.name,
            brand: item.brand,
            sku: item.sku,
            image: item.image,
            imageAlt: item.imageAlt,
            unitPrice: effectivePrice(item),
            isMain: false,
        })),
    ];

    const totalBefore = bundleItems.reduce(
        (total, item) => total + item.unitPrice,
        0,
    );
    const bundleTotal = Math.round(totalBefore * 0.95);
    const saving = totalBefore - bundleTotal;

    const allInStock =
        product.stockStatus !== 'out_of_stock' &&
        items.every((item) => item.stockStatus !== 'out_of_stock');

    const handleAddBundle = () => {
        if (!allInStock) {
            return;
        }

        addBundle(
            bundleItems.map(({ isMain: _isMain, ...rest }) => rest),
            'delivery',
        );
        setAdded(true);

        if (timerRef.current) {
            window.clearTimeout(timerRef.current);
        }

        timerRef.current = window.setTimeout(() => setAdded(false), 3000);
    };

    return (
        <section
            aria-labelledby="fbt-title"
            className="border border-line bg-white p-6 sm:p-8"
        >
            <DetailHeading
                id="fbt-title"
                eyebrow={t.eyebrow}
                title={t.title}
                description={t.subtitle}
            />

            <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                <ul className="flex flex-wrap items-center gap-x-3 gap-y-5">
                    {bundleItems.map((item, index) => (
                        <li key={item.slug} className="flex items-center gap-3">
                            {index > 0 ? (
                                <span
                                    className="pt-0 font-en text-xl text-muted/60"
                                    aria-hidden="true"
                                >
                                    +
                                </span>
                            ) : null}

                            {item.isMain ? (
                                <div className="flex w-28 flex-col gap-2 sm:w-36">
                                    <span className="block overflow-hidden rounded-lg border border-line bg-mist">
                                        <img
                                            src={item.image}
                                            alt={item.imageAlt[lang]}
                                            loading="lazy"
                                            className="aspect-square w-full object-cover"
                                        />
                                    </span>
                                    <span className="line-clamp-2 text-xs leading-snug text-ink">
                                        {item.name[lang]}
                                    </span>
                                </div>
                            ) : (
                                <Link
                                    href={shopShow(item.slug)}
                                    className="group flex w-28 flex-col gap-2 sm:w-36"
                                >
                                    <span className="block overflow-hidden rounded-lg border border-line bg-mist">
                                        <img
                                            src={item.image}
                                            alt={item.imageAlt[lang]}
                                            loading="lazy"
                                            className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                    </span>
                                    <span className="line-clamp-2 text-xs leading-snug text-ink transition-colors group-hover:text-brand">
                                        {item.name[lang]}
                                    </span>
                                </Link>
                            )}
                        </li>
                    ))}
                </ul>

                <div className="border-t border-line pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                    <p className="text-xs text-muted">{t.totalLabel}</p>
                    <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="headline text-2xl text-ink tabular-nums">
                            {formatTaka(bundleTotal, lang)}
                        </span>
                        {saving > 0 ? (
                            <span className="text-sm text-muted tabular-nums line-through">
                                {formatTaka(totalBefore, lang)}
                            </span>
                        ) : null}
                    </div>
                    {saving > 0 ? (
                        <p className="mt-1.5 inline-flex items-center border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            {t.saveTemplate.replace(
                                '{amount}',
                                formatTaka(saving, lang),
                            )}
                        </p>
                    ) : null}

                    <button
                        type="button"
                        onClick={handleAddBundle}
                        disabled={!allInStock}
                        className="btn btn-primary group mt-4 h-12 w-full disabled:cursor-not-allowed disabled:opacity-45"
                    >
                        <CartIcon className="h-4 w-4" aria-hidden="true" />
                        {t.addBundle}
                    </button>

                    {added ? (
                        <p
                            role="status"
                            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-emerald-700"
                        >
                            <CheckIcon className="h-4 w-4" aria-hidden="true" />
                            {t.added}
                        </p>
                    ) : null}
                </div>
            </div>
        </section>
    );
}
