import type { Lang } from '@/lib/i18n';

export type Localized = Record<Lang, string>;

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export type FulfillmentType = 'delivery' | 'fitting';

export type ProductImage = {
    src: string;
    alt: Localized;
};

export type SpecRow = {
    label: Localized;
    value: Localized;
};

export type PolicyCopy = {
    title: Localized;
    points: Localized[];
};

export type ProductReview = {
    name: Localized;
    car: Localized;
    rating: number;
    date: string;
    comment: Localized;
};

export type RatingSummary = {
    average: number;
    count: number;
};

export type FulfillmentOption = {
    charge: number;
    eta?: Localized;
    time?: Localized;
    note: Localized;
};

export type ProductDetail = {
    slug: string;
    name: Localized;
    brand: string;
    sku: string;
    category: Localized;
    price: number;
    discountPrice: number | null;
    vatNote: Localized;
    stockStatus: StockStatus;
    stockCount: number;
    shortDescription: Localized;
    images: ProductImage[];
    highlights: Localized[];
    description: Localized[];
    specs: SpecRow[];
    warranty: PolicyCopy;
    returns: PolicyCopy;
    fulfillment: {
        delivery: FulfillmentOption;
        fitting: FulfillmentOption;
    };
    rating: RatingSummary;
    reviews: ProductReview[];
    relatedSlugs: string[];
    frequentlyBought: string[];
    metaTitle: Localized;
    metaDescription: Localized;
};

export type ProductSummary = {
    slug: string;
    name: Localized;
    brand: string;
    sku: string;
    category: Localized;
    price: number;
    discountPrice: number | null;
    stockStatus: StockStatus;
    stockCount: number;
    image: string;
    imageAlt: Localized;
    rating: RatingSummary;
};

export function effectivePrice(product: {
    price: number;
    discountPrice: number | null;
}): number {
    return product.discountPrice ?? product.price;
}

export function discountPercent(product: {
    price: number;
    discountPrice: number | null;
}): number {
    if (!product.discountPrice || product.discountPrice >= product.price) {
        return 0;
    }

    return Math.round(
        ((product.price - product.discountPrice) / product.price) * 100,
    );
}
