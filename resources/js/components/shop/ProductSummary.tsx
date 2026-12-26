import { Link, useForm } from '@inertiajs/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    CartIcon,
    CheckIcon,
    HeartIcon,
    MinusIcon,
    PlusIcon,
    TruckIcon,
    WrenchIcon,
} from '@/components/icons';
import { formatNumber, formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import {
    discountPercent,
    effectivePrice,
    type FulfillmentType,
    type ProductDetail,
    type StockStatus,
} from '@/lib/productTypes';
import { useShop, type CartProductInput } from '@/lib/shopStore';
import { booking } from '@/routes';
import { notify as shopNotify } from '@/routes/shop';
import { useProductPageCopy } from './ProductPageContent';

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

export function ProductSummary({ product }: { product: ProductDetail }) {
    const { lang } = useLanguage();
    const copy = useProductPageCopy();
    const t = copy.summary;
    const { addItem, openCart, toggleWishlist, isWishlisted } = useShop();

    const [qty, setQty] = useState(1);
    const [fulfillment, setFulfillment] = useState<FulfillmentType>('delivery');
    const [added, setAdded] = useState(false);
    const notifyForm = useForm({ email: '' });
    const timerRef = useRef<number | null>(null);

    const submitNotify = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        notifyForm.post(shopNotify(product.slug).url, {
            preserveScroll: true,
            onSuccess: () => notifyForm.reset('email'),
        });
    };

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    const inStock = product.stockStatus !== 'out_of_stock';
    const maxQty = 10;
    const price = effectivePrice(product);
    const percent = discountPercent(product);
    const wishlisted = isWishlisted(product.slug);
    const firstImage = product.images[0];

    const cartProduct: CartProductInput = {
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        sku: product.sku,
        image: firstImage?.src ?? '',
        imageAlt: firstImage?.alt ?? product.name,
        unitPrice: price,
    };

    const showAdded = () => {
        setAdded(true);

        if (timerRef.current) {
            window.clearTimeout(timerRef.current);
        }

        timerRef.current = window.setTimeout(() => setAdded(false), 3000);
    };

    const handleAdd = () => {
        if (!inStock) {
            return;
        }

        addItem(cartProduct, qty, fulfillment);
        showAdded();
    };

    const handleBuyNow = () => {
        if (!inStock) {
            return;
        }

        addItem(cartProduct, qty, fulfillment);
        openCart();
    };

    const handleQtyInput = (value: string) => {
        const parsed = Number(value.replace(/\D/g, '')) || 1;
        setQty(Math.min(Math.max(1, parsed), maxQty));
    };

    return (
        <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                <span className="text-brand overline">{product.brand}</span>
                <span
                    className="h-1 w-1 rounded-full bg-line"
                    aria-hidden="true"
                />
                <span className="text-muted">{product.category[lang]}</span>
            </div>

            <h1 className="headline mt-3 text-2xl text-balance text-ink sm:text-3xl lg:text-[2.15rem]">
                {product.name[lang]}
            </h1>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2.5">
                <span className="font-en text-[11px] tracking-[0.08em] text-muted">
                    {t.skuLabel}:{' '}
                    <span className="text-ink">{product.sku}</span>
                </span>
                <span
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold ${stockBadgeClass[product.stockStatus]}`}
                >
                    <span
                        className={`h-1.5 w-1.5 rounded-full ${stockDotClass[product.stockStatus]}`}
                        aria-hidden="true"
                    />
                    {t.stock[product.stockStatus]}
                </span>
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-muted">
                {product.shortDescription[lang]}
            </p>

            <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-2">
                <span className="headline text-4xl text-ink tabular-nums">
                    {formatTaka(price, lang)}
                </span>
                {product.discountPrice ? (
                    <>
                        <span className="pb-1 text-lg text-muted tabular-nums line-through">
                            {formatTaka(product.price, lang)}
                        </span>
                        <span className="mb-1 bg-brand px-2.5 py-1 text-xs font-semibold text-white">
                            {t.saveTemplate.replace(
                                '{percent}',
                                formatNumber(percent, lang),
                            )}
                        </span>
                    </>
                ) : null}
            </div>
            <p className="mt-1.5 text-xs text-muted">{product.vatNote[lang]}</p>

            {inStock ? (
                <div className="mt-6">
                    <label htmlFor="product-qty" className="field-label">
                        {t.quantity}
                    </label>
                    <div className="inline-flex h-11 items-stretch border border-line bg-white">
                        <button
                            type="button"
                            onClick={() =>
                                setQty((value) => Math.max(1, value - 1))
                            }
                            disabled={qty <= 1}
                            aria-label={t.decreaseQty}
                            className="flex w-11 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-mist disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <MinusIcon className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <input
                            id="product-qty"
                            name="quantity"
                            type="text"
                            inputMode="numeric"
                            value={qty}
                            onChange={(event) =>
                                handleQtyInput(event.target.value)
                            }
                            aria-label={t.quantity}
                            className="w-12 border-x border-line bg-white text-center font-en text-sm font-semibold text-ink outline-none disabled:bg-mist/50"
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setQty((value) => Math.min(maxQty, value + 1))
                            }
                            disabled={qty >= maxQty}
                            aria-label={t.increaseQty}
                            className="flex w-11 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-mist disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <PlusIcon className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            ) : null}

            {!inStock ? (
                <p className="mt-4 border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
                    {t.outOfStockNote}
                </p>
            ) : null}

            {!inStock ? (
                <div className="mt-4 border border-line bg-mist/40 p-4">
                    <p className="text-sm font-semibold text-ink">
                        {t.notifyTitle}
                    </p>
                    {notifyForm.recentlySuccessful ? (
                        <p
                            role="status"
                            className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-emerald-700"
                        >
                            <CheckIcon
                                className="h-4 w-4 shrink-0"
                                aria-hidden="true"
                            />
                            {t.notifySuccess}
                        </p>
                    ) : (
                        <form
                            onSubmit={submitNotify}
                            className="mt-3 flex flex-col gap-2 sm:flex-row"
                        >
                            <input
                                type="email"
                                required
                                value={notifyForm.data.email}
                                onChange={(event) =>
                                    notifyForm.setData(
                                        'email',
                                        event.target.value,
                                    )
                                }
                                placeholder={t.notifyPlaceholder}
                                aria-label={t.notifyPlaceholder}
                                className="h-11 min-w-0 flex-1 border border-line bg-white px-3 text-sm text-ink transition-colors outline-none placeholder:text-muted/50 focus:border-brand"
                            />
                            <button
                                type="submit"
                                disabled={notifyForm.processing}
                                className="btn btn-primary h-11 shrink-0 px-4"
                            >
                                {notifyForm.processing
                                    ? 'Sending…'
                                    : t.notifyButton}
                            </button>
                        </form>
                    )}
                    {notifyForm.errors.email ? (
                        <p className="mt-2 text-sm text-red-600">
                            {notifyForm.errors.email}
                        </p>
                    ) : null}
                </div>
            ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={handleAdd}
                        className="btn btn-primary group w-full"
                    >
                        <CartIcon className="h-4 w-4" aria-hidden="true" />
                        {t.addToCart}
                    </button>
                    <button
                        type="button"
                        onClick={handleBuyNow}
                        className="btn btn-dark group w-full"
                    >
                        {t.buyNow}
                        <ArrowRightIcon
                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                            aria-hidden="true"
                        />
                    </button>
                </div>
            )}

            <button
                type="button"
                onClick={() => toggleWishlist(product.slug)}
                aria-pressed={wishlisted}
                className={`mt-3 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 border text-sm font-semibold transition-colors ${
                    wishlisted
                        ? 'border-brand bg-brand-soft text-brand'
                        : 'border-line bg-white text-ink hover:border-brand hover:text-brand'
                }`}
            >
                <HeartIcon
                    className="h-4 w-4"
                    fill={wishlisted ? 'currentColor' : 'none'}
                    aria-hidden="true"
                />
                {wishlisted ? t.wishlistAdded : t.wishlistAdd}
            </button>

            {added ? (
                <p
                    role="status"
                    className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-emerald-700"
                >
                    <CheckIcon className="h-4 w-4" aria-hidden="true" />
                    {t.addedToCart}
                </p>
            ) : null}

            <fieldset className="mt-7 border-t border-line pt-5">
                <legend className="field-label">{t.fulfillmentTitle}</legend>
                <div className="grid gap-2.5">
                    {(['delivery', 'fitting'] as const).map((option) => {
                        const optionData = product.fulfillment[option];
                        const active = fulfillment === option;
                        const Icon =
                            option === 'delivery' ? TruckIcon : WrenchIcon;

                        return (
                            <label
                                key={option}
                                className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
                                    active
                                        ? 'border-brand bg-brand-soft/40'
                                        : 'border-line bg-white hover:border-ink/30'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name={`fulfillment-${product.slug}`}
                                    value={option}
                                    checked={active}
                                    onChange={() => setFulfillment(option)}
                                    className="sr-only"
                                />
                                <span
                                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                                        active ? 'border-brand' : 'border-line'
                                    }`}
                                    aria-hidden="true"
                                >
                                    {active ? (
                                        <span className="h-2 w-2 rounded-full bg-brand" />
                                    ) : null}
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                                            <Icon
                                                className="h-4 w-4 text-brand"
                                                aria-hidden="true"
                                            />
                                            {option === 'delivery'
                                                ? t.delivery
                                                : t.fitting}
                                        </span>
                                        <span className="text-sm font-semibold text-ink tabular-nums">
                                            {optionData.charge === 0
                                                ? t.chargeFree
                                                : formatTaka(
                                                      optionData.charge,
                                                      lang,
                                                  )}
                                        </span>
                                    </span>
                                    <span className="mt-1 block text-xs leading-relaxed text-muted">
                                        {option === 'delivery'
                                            ? `${t.etaLabel}: ${optionData.eta?.[lang] ?? ''}`
                                            : `${t.timeLabel}: ${optionData.time?.[lang] ?? ''}`}
                                    </span>
                                    <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                                        {optionData.note[lang]}
                                    </span>
                                </span>
                            </label>
                        );
                    })}
                </div>

                {fulfillment === 'fitting' ? (
                    <Link
                        href={booking()}
                        className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-ink"
                    >
                        {t.fittingLink}
                        <ArrowUpRightIcon
                            className="h-4 w-4"
                            aria-hidden="true"
                        />
                    </Link>
                ) : null}
            </fieldset>
        </div>
    );
}
