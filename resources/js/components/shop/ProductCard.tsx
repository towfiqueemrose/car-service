import { Link } from '@inertiajs/react';
import { ArrowUpRightIcon } from '@/components/icons';
import { formatNumber, formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { productDetailCopy } from '@/lib/productDetailCopy';
import {
    effectivePrice,
    type ProductSummary,
    type StockStatus,
} from '@/lib/productTypes';
import { show as shopShow } from '@/routes/shop';

const stockBadgeClass: Record<StockStatus, string> = {
    in_stock: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    low_stock: 'border-amber-200 bg-amber-50 text-amber-800',
    out_of_stock: 'border-slate-200 bg-slate-100 text-slate-600',
};

const stockDotClass: Record<StockStatus, string> = {
    in_stock: 'bg-emerald-500',
    low_stock: 'bg-amber-500',
    out_of_stock: 'bg-slate-400',
};

export function ProductCard({ product }: { product: ProductSummary }) {
    const { lang } = useLanguage();
    const copy = productDetailCopy[lang];
    const price = effectivePrice(product);

    return (
        <Link
            href={shopShow(product.slug)}
            className="group flex h-full flex-col border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-ink/50"
        >
            <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-mist">
                <img
                    src={product.image}
                    alt={product.imageAlt[lang]}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                    className={`absolute top-3 left-3 inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold ${stockBadgeClass[product.stockStatus]}`}
                >
                    <span
                        className={`h-1.5 w-1.5 rounded-full ${stockDotClass[product.stockStatus]}`}
                        aria-hidden="true"
                    />
                    {copy.summary.stock[product.stockStatus]}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
                <p className="text-brand overline">{product.category[lang]}</p>
                <h3 className="headline mt-2 line-clamp-2 text-lg leading-snug text-ink">
                    {product.name[lang]}
                </h3>
                <p className="mt-1.5 text-xs text-muted">{product.brand}</p>

                <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
                    <div>
                        <p className="text-[11px] text-muted">
                            {copy.related.from}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
                            <span className="headline text-base text-ink tabular-nums">
                                {formatTaka(price, lang)}
                            </span>
                            {product.discountPrice ? (
                                <span className="text-xs text-muted tabular-nums line-through">
                                    {formatTaka(product.price, lang)}
                                </span>
                            ) : null}
                        </div>
                    </div>
                    <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center border border-line text-ink transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-white"
                        aria-hidden="true"
                    >
                        <ArrowUpRightIcon className="h-4 w-4" />
                    </span>
                </div>

                <p className="mt-3 text-xs text-muted">
                    ★{' '}
                    {new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                    }).format(product.rating.average)}{' '}
                    ({formatNumber(product.rating.count, lang)})
                </p>
            </div>
        </Link>
    );
}
