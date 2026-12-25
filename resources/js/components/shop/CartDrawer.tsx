import { Link } from '@inertiajs/react';
import { useEffect } from 'react';
import {
    ArrowRightIcon,
    CartIcon,
    CloseIcon,
    MinusIcon,
    PlusIcon,
} from '@/components/icons';
import { formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { productDetailCopy } from '@/lib/productDetailCopy';
import { useShop } from '@/lib/shopStore';
import { contact } from '@/routes';
import { index as shopIndex } from '@/routes/shop';

export function CartDrawer() {
    const { lang } = useLanguage();
    const t = productDetailCopy[lang].cart;
    const {
        cart,
        cartCount,
        subtotal,
        isCartOpen,
        openCart,
        closeCart,
        setQty,
        removeItem,
    } = useShop();

    useEffect(() => {
        if (!isCartOpen) {
            return;
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closeCart();
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [isCartOpen, closeCart]);

    return (
        <>
            <div
                className={`fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
                    isCartOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
                onClick={closeCart}
                aria-hidden="true"
            />

            <aside
                id="cart-drawer"
                role="dialog"
                aria-modal="true"
                aria-label={t.title}
                aria-hidden={!isCartOpen}
                inert={!isCartOpen}
                className={`fixed inset-y-0 right-0 z-[70] flex w-[92%] max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
                    isCartOpen
                        ? 'translate-x-0'
                        : 'pointer-events-none translate-x-full'
                }`}
            >
                <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-2.5">
                        <CartIcon
                            className="h-5 w-5 text-brand"
                            aria-hidden="true"
                        />
                        <h2 className="headline text-lg text-ink">{t.title}</h2>
                        {cartCount > 0 ? (
                            <span className="inline-flex h-5 min-w-5 items-center justify-center bg-brand px-1.5 font-en text-[11px] font-semibold text-white">
                                {cartCount}
                            </span>
                        ) : null}
                    </div>
                    <button
                        type="button"
                        onClick={closeCart}
                        aria-label={t.close}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center border border-line text-ink transition-colors hover:border-brand hover:text-brand"
                    >
                        <CloseIcon className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-2 sm:px-6">
                    {cart.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                            <span className="flex h-14 w-14 items-center justify-center bg-mist text-muted">
                                <CartIcon
                                    className="h-6 w-6"
                                    aria-hidden="true"
                                />
                            </span>
                            <h3 className="headline mt-5 text-lg text-ink">
                                {t.emptyTitle}
                            </h3>
                            <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
                                {t.emptyText}
                            </p>
                            <Link
                                href={shopIndex()}
                                onClick={closeCart}
                                className="btn btn-dark mt-6 h-11 px-5"
                            >
                                {t.browse}
                            </Link>
                        </div>
                    ) : (
                        <ul className="divide-y divide-line">
                            {cart.map((item) => (
                                <li key={item.slug} className="flex gap-4 py-4">
                                    <img
                                        src={item.image}
                                        alt={item.imageAlt[lang]}
                                        className="h-20 w-20 shrink-0 rounded-lg border border-line bg-mist object-cover"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-sm leading-snug font-semibold text-ink">
                                                    {item.name[lang]}
                                                </p>
                                                <p className="mt-1 font-en text-[11px] tracking-[0.06em] text-muted">
                                                    {item.brand} · {item.sku}
                                                </p>
                                            </div>
                                            <span className="shrink-0 text-sm font-semibold text-ink tabular-nums">
                                                {formatTaka(
                                                    item.unitPrice * item.qty,
                                                    lang,
                                                )}
                                            </span>
                                        </div>

                                        <p className="mt-1.5 text-xs text-muted">
                                            {item.fulfillment === 'fitting'
                                                ? t.fittingLabel
                                                : t.deliveryLabel}
                                        </p>

                                        <div className="mt-3 flex items-center justify-between gap-3">
                                            <div className="inline-flex h-9 items-stretch border border-line">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setQty(
                                                            item.slug,
                                                            item.qty - 1,
                                                        )
                                                    }
                                                    aria-label={t.decrease}
                                                    className="flex w-9 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-mist"
                                                >
                                                    <MinusIcon
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                                <span className="flex w-9 items-center justify-center border-x border-line font-en text-xs font-semibold">
                                                    {item.qty}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setQty(
                                                            item.slug,
                                                            item.qty + 1,
                                                        )
                                                    }
                                                    aria-label={t.increase}
                                                    className="flex w-9 cursor-pointer items-center justify-center text-ink transition-colors hover:bg-mist"
                                                >
                                                    <PlusIcon
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeItem(item.slug)
                                                }
                                                className="cursor-pointer text-xs text-muted underline underline-offset-2 transition-colors hover:text-red-600"
                                            >
                                                {t.remove}
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {cart.length > 0 ? (
                    <div className="space-y-4 border-t border-line p-5 sm:p-6">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-sm text-muted">
                                {t.subtotal}
                            </span>
                            <span className="headline text-2xl text-ink tabular-nums">
                                {formatTaka(subtotal, lang)}
                            </span>
                        </div>
                        <p className="text-xs leading-relaxed text-muted">
                            {t.note}
                        </p>
                        <Link
                            href={contact()}
                            onClick={closeCart}
                            className="btn btn-primary group w-full"
                        >
                            {t.checkout}
                            <ArrowRightIcon
                                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                aria-hidden="true"
                            />
                        </Link>
                    </div>
                ) : null}
            </aside>
        </>
    );
}
