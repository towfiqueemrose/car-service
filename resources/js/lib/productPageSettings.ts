import type { Lang } from '@/lib/i18n';
import {
    productDetailCopy,
    type ProductDetailUiCopy,
} from '@/lib/productDetailCopy';
import type { Localized, StockStatus } from '@/lib/productTypes';
import {
    localizedText,
    SERVICE_PAGE_ICON_COMPONENTS,
    SERVICE_PAGE_ICONS,
    type ServicePageIcon,
} from '@/lib/servicePageSettings';

export type ProductTrustItem = {
    icon: ServicePageIcon;
    title: Localized;
    text: Localized;
};

export type ProductPageOverrides = {
    summary?: {
        skuLabel?: Localized;
        stock?: Record<StockStatus, Localized>;
        notifyTitle?: Localized;
        notifyPlaceholder?: Localized;
        notifyButton?: Localized;
        notifySuccess?: Localized;
        saveTemplate?: Localized;
        quantity?: Localized;
        decreaseQty?: Localized;
        increaseQty?: Localized;
        addToCart?: Localized;
        buyNow?: Localized;
        wishlistAdd?: Localized;
        wishlistAdded?: Localized;
        addedToCart?: Localized;
        outOfStockNote?: Localized;
        fulfillmentTitle?: Localized;
        delivery?: Localized;
        fitting?: Localized;
        chargeFree?: Localized;
        chargeLabel?: Localized;
        etaLabel?: Localized;
        timeLabel?: Localized;
        fittingLink?: Localized;
    };
    fitment?: {
        eyebrow?: Localized;
        title?: Localized;
        text?: Localized;
        contact?: Localized;
        call?: Localized;
        whatsapp?: Localized;
        whatsappText?: Localized;
    };
    tabs?: {
        description?: Localized;
        specs?: Localized;
        warranty?: Localized;
        highlights?: Localized;
        specCaption?: Localized;
    };
    reviews?: {
        eyebrow?: Localized;
        title?: Localized;
        subtitle?: Localized;
        outOf?: Localized;
        verified?: Localized;
        basedOn?: Localized;
        starsLabel?: Localized;
        empty?: Localized;
    };
    fbt?: {
        eyebrow?: Localized;
        title?: Localized;
        subtitle?: Localized;
        totalLabel?: Localized;
        saveTemplate?: Localized;
        addBundle?: Localized;
        added?: Localized;
    };
    related?: {
        eyebrow?: Localized;
        title?: Localized;
        subtitle?: Localized;
        from?: Localized;
        view?: Localized;
        empty?: Localized;
    };
    trust?: {
        items?: ProductTrustItem[];
    };
};

export type ProductPageFieldDef = {
    key: string;
    label: string;
    hint?: string;
    multiline?: boolean;
    rows?: number;
};

export type ProductPageSectionDef = {
    title: string;
    description?: string;
    fields: ProductPageFieldDef[];
    trustItems?: boolean;
};

export type ProductPageTabDef = {
    key: string;
    label: string;
    sections: ProductPageSectionDef[];
};

export const DEFAULT_PRODUCT_TRUST_ICONS: ServicePageIcon[] = [
    'shield',
    'chat',
    'rotate-ccw',
    'credit-card',
];

export const PRODUCT_PAGE_TABS: ProductPageTabDef[] = [
    {
        key: 'purchase',
        label: 'Purchase panel',
        sections: [
            {
                title: 'Product summary',
                description:
                    'Labels, stock states and action buttons shown in the purchase panel.',
                fields: [
                    { key: 'summary.skuLabel', label: 'SKU label' },
                    {
                        key: 'summary.stock.in_stock',
                        label: 'In stock badge',
                    },
                    {
                        key: 'summary.stock.low_stock',
                        label: 'Low stock badge',
                    },
                    {
                        key: 'summary.stock.out_of_stock',
                        label: 'Out of stock badge',
                    },
                    {
                        key: 'summary.notifyTitle',
                        label: 'Out-of-stock notify title',
                    },
                    {
                        key: 'summary.notifyPlaceholder',
                        label: 'Email input placeholder',
                    },
                    {
                        key: 'summary.notifyButton',
                        label: 'Notify me button text',
                    },
                    {
                        key: 'summary.notifySuccess',
                        label: 'Notify success message',
                        multiline: true,
                        rows: 2,
                    },
                    {
                        key: 'summary.saveTemplate',
                        label: 'Discount badge text',
                        hint: 'Use {percent} for discount percentage.',
                    },
                    { key: 'summary.quantity', label: 'Quantity label' },
                    {
                        key: 'summary.decreaseQty',
                        label: 'Decrease quantity label',
                    },
                    {
                        key: 'summary.increaseQty',
                        label: 'Increase quantity label',
                    },
                    {
                        key: 'summary.addToCart',
                        label: 'Add to cart button text',
                    },
                    { key: 'summary.buyNow', label: 'Buy now button text' },
                    {
                        key: 'summary.wishlistAdd',
                        label: 'Wishlist add text',
                    },
                    {
                        key: 'summary.wishlistAdded',
                        label: 'Wishlist added text',
                    },
                    {
                        key: 'summary.addedToCart',
                        label: 'Added to cart message',
                    },
                    {
                        key: 'summary.outOfStockNote',
                        label: 'Out of stock note',
                        multiline: true,
                        rows: 2,
                    },
                ],
            },
        ],
    },
    {
        key: 'fulfillment',
        label: 'Fulfillment',
        sections: [
            {
                title: 'Delivery & fitting options',
                description:
                    'Fulfillment block inside the purchase panel — labels, helper texts and fitting CTA.',
                fields: [
                    {
                        key: 'summary.fulfillmentTitle',
                        label: 'Fulfillment heading',
                    },
                    { key: 'summary.delivery', label: 'Home delivery label' },
                    { key: 'summary.fitting', label: 'Service center label' },
                    { key: 'summary.chargeFree', label: 'Free charge text' },
                    { key: 'summary.chargeLabel', label: 'Charge label' },
                    { key: 'summary.etaLabel', label: 'Delivery time label' },
                    { key: 'summary.timeLabel', label: 'Fitting time label' },
                    { key: 'summary.fittingLink', label: 'Fitting link text' },
                ],
            },
        ],
    },
    {
        key: 'fitment',
        label: 'Fitment & Trust',
        sections: [
            {
                title: 'Fitment callout',
                description:
                    'The fitment confirmation banner shown below the purchase panel.',
                fields: [
                    { key: 'fitment.eyebrow', label: 'Eyebrow' },
                    { key: 'fitment.title', label: 'Title' },
                    {
                        key: 'fitment.text',
                        label: 'Description',
                        multiline: true,
                        rows: 2,
                    },
                    { key: 'fitment.contact', label: 'Contact button text' },
                    { key: 'fitment.call', label: 'Call button text' },
                    {
                        key: 'fitment.whatsapp',
                        label: 'WhatsApp button text',
                    },
                    {
                        key: 'fitment.whatsappText',
                        label: 'WhatsApp prefilled message',
                        hint: 'Use {product} and {sku} placeholders.',
                        multiline: true,
                        rows: 3,
                    },
                ],
            },
            {
                title: 'Trust strip',
                description:
                    'Shown at the bottom of the product page. Add up to 6 items with an icon, title and text.',
                fields: [],
                trustItems: true,
            },
        ],
    },
    {
        key: 'content',
        label: 'Tabs & Reviews',
        sections: [
            {
                title: 'Product tabs',
                description: 'Tab labels and highlights heading.',
                fields: [
                    { key: 'tabs.description', label: 'Description tab' },
                    { key: 'tabs.specs', label: 'Specifications tab' },
                    { key: 'tabs.warranty', label: 'Warranty & returns tab' },
                    { key: 'tabs.highlights', label: 'Highlights heading' },
                    {
                        key: 'tabs.specCaption',
                        label: 'Specifications table caption',
                    },
                ],
            },
            {
                title: 'Customer reviews',
                description:
                    'Review section headings, summary labels and empty state.',
                fields: [
                    { key: 'reviews.eyebrow', label: 'Eyebrow' },
                    { key: 'reviews.title', label: 'Title' },
                    { key: 'reviews.subtitle', label: 'Subtitle' },
                    { key: 'reviews.outOf', label: 'Out of text' },
                    { key: 'reviews.verified', label: 'Verified badge text' },
                    {
                        key: 'reviews.basedOn',
                        label: 'Based on text',
                        hint: 'Use {count} for review count.',
                    },
                    {
                        key: 'reviews.starsLabel',
                        label: 'Stars aria label',
                        hint: 'Use {rating} for rating value.',
                    },
                    { key: 'reviews.empty', label: 'Empty state text' },
                ],
            },
        ],
    },
    {
        key: 'bundles',
        label: 'Bundles & Related',
        sections: [
            {
                title: 'Frequently bought together',
                description: 'Bundle block headings and action texts.',
                fields: [
                    { key: 'fbt.eyebrow', label: 'Eyebrow' },
                    { key: 'fbt.title', label: 'Title' },
                    { key: 'fbt.subtitle', label: 'Subtitle' },
                    { key: 'fbt.totalLabel', label: 'Total label' },
                    {
                        key: 'fbt.saveTemplate',
                        label: 'Savings text',
                        hint: 'Use {amount} for saving amount.',
                    },
                    { key: 'fbt.addBundle', label: 'Add bundle button' },
                    { key: 'fbt.added', label: 'Bundle added message' },
                ],
            },
            {
                title: 'Related products',
                description: 'Related section headings and card labels.',
                fields: [
                    { key: 'related.eyebrow', label: 'Eyebrow' },
                    { key: 'related.title', label: 'Title' },
                    { key: 'related.subtitle', label: 'Subtitle' },
                    { key: 'related.from', label: 'From label' },
                    { key: 'related.view', label: 'View label' },
                    { key: 'related.empty', label: 'Empty state text' },
                ],
            },
        ],
    },
];

export const PRODUCT_PAGE_FIELDS: ProductPageFieldDef[] =
    PRODUCT_PAGE_TABS.flatMap((tab) =>
        tab.sections.flatMap((section) => section.fields),
    );

function pair(bn: string, en: string): Localized {
    return { bn, en };
}

export function defaultProductPageForm(): ProductPageOverrides {
    const bn = productDetailCopy.bn;
    const en = productDetailCopy.en;

    return {
        summary: {
            skuLabel: pair(bn.summary.skuLabel, en.summary.skuLabel),
            stock: {
                in_stock: pair(
                    bn.summary.stock.in_stock,
                    en.summary.stock.in_stock,
                ),
                low_stock: pair(
                    bn.summary.stock.low_stock,
                    en.summary.stock.low_stock,
                ),
                out_of_stock: pair(
                    bn.summary.stock.out_of_stock,
                    en.summary.stock.out_of_stock,
                ),
            },
            notifyTitle: pair(bn.summary.notifyTitle, en.summary.notifyTitle),
            notifyPlaceholder: pair(
                bn.summary.notifyPlaceholder,
                en.summary.notifyPlaceholder,
            ),
            notifyButton: pair(
                bn.summary.notifyButton,
                en.summary.notifyButton,
            ),
            notifySuccess: pair(
                bn.summary.notifySuccess,
                en.summary.notifySuccess,
            ),
            saveTemplate: pair(
                bn.summary.saveTemplate,
                en.summary.saveTemplate,
            ),
            quantity: pair(bn.summary.quantity, en.summary.quantity),
            decreaseQty: pair(bn.summary.decreaseQty, en.summary.decreaseQty),
            increaseQty: pair(bn.summary.increaseQty, en.summary.increaseQty),
            addToCart: pair(bn.summary.addToCart, en.summary.addToCart),
            buyNow: pair(bn.summary.buyNow, en.summary.buyNow),
            wishlistAdd: pair(bn.summary.wishlistAdd, en.summary.wishlistAdd),
            wishlistAdded: pair(
                bn.summary.wishlistAdded,
                en.summary.wishlistAdded,
            ),
            addedToCart: pair(bn.summary.addedToCart, en.summary.addedToCart),
            outOfStockNote: pair(
                bn.summary.outOfStockNote,
                en.summary.outOfStockNote,
            ),
            fulfillmentTitle: pair(
                bn.summary.fulfillmentTitle,
                en.summary.fulfillmentTitle,
            ),
            delivery: pair(bn.summary.delivery, en.summary.delivery),
            fitting: pair(bn.summary.fitting, en.summary.fitting),
            chargeFree: pair(bn.summary.chargeFree, en.summary.chargeFree),
            chargeLabel: pair(bn.summary.chargeLabel, en.summary.chargeLabel),
            etaLabel: pair(bn.summary.etaLabel, en.summary.etaLabel),
            timeLabel: pair(bn.summary.timeLabel, en.summary.timeLabel),
            fittingLink: pair(bn.summary.fittingLink, en.summary.fittingLink),
        },
        fitment: {
            eyebrow: pair(bn.fitment.eyebrow, en.fitment.eyebrow),
            title: pair(bn.fitment.title, en.fitment.title),
            text: pair(bn.fitment.text, en.fitment.text),
            contact: pair(bn.fitment.contact, en.fitment.contact),
            call: pair(bn.fitment.call, en.fitment.call),
            whatsapp: pair(bn.fitment.whatsapp, en.fitment.whatsapp),
            whatsappText: pair(
                bn.fitment.whatsappText,
                en.fitment.whatsappText,
            ),
        },
        tabs: {
            description: pair(bn.tabs.description, en.tabs.description),
            specs: pair(bn.tabs.specs, en.tabs.specs),
            warranty: pair(bn.tabs.warranty, en.tabs.warranty),
            highlights: pair(bn.tabs.highlights, en.tabs.highlights),
            specCaption: pair(bn.tabs.specCaption, en.tabs.specCaption),
        },
        reviews: {
            eyebrow: pair(bn.reviews.eyebrow, en.reviews.eyebrow),
            title: pair(bn.reviews.title, en.reviews.title),
            subtitle: pair(bn.reviews.subtitle, en.reviews.subtitle),
            outOf: pair(bn.reviews.outOf, en.reviews.outOf),
            verified: pair(bn.reviews.verified, en.reviews.verified),
            basedOn: pair(bn.reviews.basedOn, en.reviews.basedOn),
            starsLabel: pair(bn.reviews.starsLabel, en.reviews.starsLabel),
            empty: pair(bn.reviews.empty, en.reviews.empty),
        },
        fbt: {
            eyebrow: pair(bn.fbt.eyebrow, en.fbt.eyebrow),
            title: pair(bn.fbt.title, en.fbt.title),
            subtitle: pair(bn.fbt.subtitle, en.fbt.subtitle),
            totalLabel: pair(bn.fbt.totalLabel, en.fbt.totalLabel),
            saveTemplate: pair(bn.fbt.saveTemplate, en.fbt.saveTemplate),
            addBundle: pair(bn.fbt.addBundle, en.fbt.addBundle),
            added: pair(bn.fbt.added, en.fbt.added),
        },
        related: {
            eyebrow: pair(bn.related.eyebrow, en.related.eyebrow),
            title: pair(bn.related.title, en.related.title),
            subtitle: pair(bn.related.subtitle, en.related.subtitle),
            from: pair(bn.related.from, en.related.from),
            view: pair(bn.related.view, en.related.view),
            empty: pair(bn.related.empty, en.related.empty),
        },
        trust: {
            items: bn.trust.items.map((item, index) => ({
                icon: DEFAULT_PRODUCT_TRUST_ICONS[index] ?? 'shield',
                title: pair(
                    item.title,
                    en.trust.items[index]?.title ?? item.title,
                ),
                text: pair(item.text, en.trust.items[index]?.text ?? item.text),
            })),
        },
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function getPath(source: unknown, path: string): unknown {
    let current: unknown = source;

    for (const segment of path.split('.')) {
        if (!isRecord(current)) {
            return undefined;
        }

        current = current[segment];
    }

    return current;
}

type PlainObject = Record<string, unknown>;

function setPath<T extends object>(source: T, path: string, value: unknown): T {
    const segments = path.split('.');
    const head = segments[0];

    if (!head) {
        return source;
    }

    const current = source as PlainObject;

    if (segments.length === 1) {
        return { ...current, [head]: value } as T;
    }

    const child = isRecord(current[head]) ? current[head] : {};

    return {
        ...current,
        [head]: setPath(child, segments.slice(1).join('.'), value),
    } as T;
}

function rawPair(value: unknown): Localized | null {
    if (!isRecord(value)) {
        return null;
    }

    return {
        bn: typeof value.bn === 'string' ? value.bn : '',
        en: typeof value.en === 'string' ? value.en : '',
    };
}

function isServicePageIcon(value: unknown): value is ServicePageIcon {
    return (
        typeof value === 'string' &&
        SERVICE_PAGE_ICONS.includes(value as ServicePageIcon)
    );
}

export function productPageFormFromSaved(saved: unknown): ProductPageOverrides {
    const defaults = defaultProductPageForm();

    if (!isRecord(saved)) {
        return defaults;
    }

    let result = defaults;

    for (const field of PRODUCT_PAGE_FIELDS) {
        const raw = rawPair(getPath(saved, field.key));

        if (raw) {
            result = setPath(result, field.key, raw);
        }
    }

    const savedTrust = isRecord(saved.trust) ? saved.trust.items : undefined;

    if (Array.isArray(savedTrust) && savedTrust.length > 0) {
        const fallbackItems = defaults.trust?.items ?? [];

        result = setPath(
            result,
            'trust.items',
            savedTrust.map((item, index) => {
                const row = isRecord(item) ? item : {};
                const fallback = fallbackItems[index] ??
                    fallbackItems[0] ?? {
                        icon: 'shield' as ServicePageIcon,
                        title: pair('', ''),
                        text: pair('', ''),
                    };

                return {
                    icon: isServicePageIcon(row.icon)
                        ? row.icon
                        : fallback.icon,
                    title: rawPair(row.title) ?? { ...fallback.title },
                    text: rawPair(row.text) ?? { ...fallback.text },
                };
            }),
        );
    }

    return result;
}

export type ResolvedProductTrustItem = {
    icon: ServicePageIcon;
    title: string;
    text: string;
};

export type ResolvedProductPageCopy = Omit<ProductDetailUiCopy, 'trust'> & {
    trust: { items: ResolvedProductTrustItem[] };
};

export function mergeProductPageCopy(
    base: ProductDetailUiCopy,
    overrides: ProductPageOverrides | null | undefined,
    lang: Lang,
): ResolvedProductPageCopy {
    const settings: ProductPageOverrides =
        overrides && typeof overrides === 'object' && !Array.isArray(overrides)
            ? overrides
            : {};
    const summary = settings.summary ?? {};
    const fitment = settings.fitment ?? {};
    const tabs = settings.tabs ?? {};
    const reviews = settings.reviews ?? {};
    const fbt = settings.fbt ?? {};
    const related = settings.related ?? {};

    const resolvedSummary: ProductDetailUiCopy['summary'] = {
        ...base.summary,
        skuLabel: localizedText(summary.skuLabel, lang, base.summary.skuLabel),
        stock: {
            in_stock: localizedText(
                summary.stock?.in_stock,
                lang,
                base.summary.stock.in_stock,
            ),
            low_stock: localizedText(
                summary.stock?.low_stock,
                lang,
                base.summary.stock.low_stock,
            ),
            out_of_stock: localizedText(
                summary.stock?.out_of_stock,
                lang,
                base.summary.stock.out_of_stock,
            ),
        },
        notifyTitle: localizedText(
            summary.notifyTitle,
            lang,
            base.summary.notifyTitle,
        ),
        notifyPlaceholder: localizedText(
            summary.notifyPlaceholder,
            lang,
            base.summary.notifyPlaceholder,
        ),
        notifyButton: localizedText(
            summary.notifyButton,
            lang,
            base.summary.notifyButton,
        ),
        notifySuccess: localizedText(
            summary.notifySuccess,
            lang,
            base.summary.notifySuccess,
        ),
        saveTemplate: localizedText(
            summary.saveTemplate,
            lang,
            base.summary.saveTemplate,
        ),
        quantity: localizedText(summary.quantity, lang, base.summary.quantity),
        decreaseQty: localizedText(
            summary.decreaseQty,
            lang,
            base.summary.decreaseQty,
        ),
        increaseQty: localizedText(
            summary.increaseQty,
            lang,
            base.summary.increaseQty,
        ),
        addToCart: localizedText(
            summary.addToCart,
            lang,
            base.summary.addToCart,
        ),
        buyNow: localizedText(summary.buyNow, lang, base.summary.buyNow),
        wishlistAdd: localizedText(
            summary.wishlistAdd,
            lang,
            base.summary.wishlistAdd,
        ),
        wishlistAdded: localizedText(
            summary.wishlistAdded,
            lang,
            base.summary.wishlistAdded,
        ),
        addedToCart: localizedText(
            summary.addedToCart,
            lang,
            base.summary.addedToCart,
        ),
        outOfStockNote: localizedText(
            summary.outOfStockNote,
            lang,
            base.summary.outOfStockNote,
        ),
        fulfillmentTitle: localizedText(
            summary.fulfillmentTitle,
            lang,
            base.summary.fulfillmentTitle,
        ),
        delivery: localizedText(summary.delivery, lang, base.summary.delivery),
        fitting: localizedText(summary.fitting, lang, base.summary.fitting),
        chargeFree: localizedText(
            summary.chargeFree,
            lang,
            base.summary.chargeFree,
        ),
        chargeLabel: localizedText(
            summary.chargeLabel,
            lang,
            base.summary.chargeLabel,
        ),
        etaLabel: localizedText(summary.etaLabel, lang, base.summary.etaLabel),
        timeLabel: localizedText(
            summary.timeLabel,
            lang,
            base.summary.timeLabel,
        ),
        fittingLink: localizedText(
            summary.fittingLink,
            lang,
            base.summary.fittingLink,
        ),
    };

    const savedTrust = settings.trust?.items;
    const trustItems =
        Array.isArray(savedTrust) && savedTrust.length > 0
            ? savedTrust
                  .map((item, index) => ({
                      icon: isServicePageIcon(item.icon)
                          ? item.icon
                          : (DEFAULT_PRODUCT_TRUST_ICONS[index] ?? 'shield'),
                      title: localizedText(item.title, lang, ''),
                      text: localizedText(item.text, lang, ''),
                  }))
                  .filter((item) => item.title !== '' || item.text !== '')
            : base.trust.items.map((item, index) => ({
                  icon: DEFAULT_PRODUCT_TRUST_ICONS[index] ?? 'shield',
                  title: item.title,
                  text: item.text,
              }));

    return {
        ...base,
        summary: resolvedSummary,
        fitment: {
            ...base.fitment,
            eyebrow: localizedText(fitment.eyebrow, lang, base.fitment.eyebrow),
            title: localizedText(fitment.title, lang, base.fitment.title),
            text: localizedText(fitment.text, lang, base.fitment.text),
            contact: localizedText(fitment.contact, lang, base.fitment.contact),
            call: localizedText(fitment.call, lang, base.fitment.call),
            whatsapp: localizedText(
                fitment.whatsapp,
                lang,
                base.fitment.whatsapp,
            ),
            whatsappText: localizedText(
                fitment.whatsappText,
                lang,
                base.fitment.whatsappText,
            ),
        },
        tabs: {
            ...base.tabs,
            description: localizedText(
                tabs.description,
                lang,
                base.tabs.description,
            ),
            specs: localizedText(tabs.specs, lang, base.tabs.specs),
            warranty: localizedText(tabs.warranty, lang, base.tabs.warranty),
            highlights: localizedText(
                tabs.highlights,
                lang,
                base.tabs.highlights,
            ),
            specCaption: localizedText(
                tabs.specCaption,
                lang,
                base.tabs.specCaption,
            ),
        },
        reviews: {
            ...base.reviews,
            eyebrow: localizedText(reviews.eyebrow, lang, base.reviews.eyebrow),
            title: localizedText(reviews.title, lang, base.reviews.title),
            subtitle: localizedText(
                reviews.subtitle,
                lang,
                base.reviews.subtitle,
            ),
            outOf: localizedText(reviews.outOf, lang, base.reviews.outOf),
            verified: localizedText(
                reviews.verified,
                lang,
                base.reviews.verified,
            ),
            basedOn: localizedText(reviews.basedOn, lang, base.reviews.basedOn),
            starsLabel: localizedText(
                reviews.starsLabel,
                lang,
                base.reviews.starsLabel,
            ),
            empty: localizedText(reviews.empty, lang, base.reviews.empty),
        },
        fbt: {
            ...base.fbt,
            eyebrow: localizedText(fbt.eyebrow, lang, base.fbt.eyebrow),
            title: localizedText(fbt.title, lang, base.fbt.title),
            subtitle: localizedText(fbt.subtitle, lang, base.fbt.subtitle),
            totalLabel: localizedText(
                fbt.totalLabel,
                lang,
                base.fbt.totalLabel,
            ),
            saveTemplate: localizedText(
                fbt.saveTemplate,
                lang,
                base.fbt.saveTemplate,
            ),
            addBundle: localizedText(fbt.addBundle, lang, base.fbt.addBundle),
            added: localizedText(fbt.added, lang, base.fbt.added),
        },
        related: {
            ...base.related,
            eyebrow: localizedText(related.eyebrow, lang, base.related.eyebrow),
            title: localizedText(related.title, lang, base.related.title),
            subtitle: localizedText(
                related.subtitle,
                lang,
                base.related.subtitle,
            ),
            from: localizedText(related.from, lang, base.related.from),
            view: localizedText(related.view, lang, base.related.view),
            empty: localizedText(related.empty, lang, base.related.empty),
        },
        trust: { items: trustItems },
    };
}

export { SERVICE_PAGE_ICON_COMPONENTS };
