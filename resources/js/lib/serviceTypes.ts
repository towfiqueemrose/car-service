import type { Lang } from '@/lib/i18n';

export type Localized = Record<Lang, string>;

export type VehicleId = 'sedan' | 'suv' | 'microbus';

export type PricingRow = {
    id: VehicleId;
    label: Localized;
    examples: Localized;
    price: number;
};

export type IncludedItem = {
    title: Localized;
    description?: Localized;
};

export type ProcessStep = {
    title: Localized;
    text: Localized;
};

export type FaqItem = {
    q: Localized;
    a: Localized;
};

export type ReviewItem = {
    name: Localized;
    car: Localized;
    rating: number;
    comment: Localized;
};

export type RatingSummary = {
    average: number;
    count: number;
};

export type WarrantyPolicy = {
    title: Localized;
    points: Localized[];
};

export type ServiceDetail = {
    slug: string;
    title: Localized;
    category: Localized;
    shortDescription: Localized;
    bannerImage: string;
    bannerAlt: Localized;
    estimatedTime: Localized;
    warranty: Localized;
    priceFrom: number;
    rating: RatingSummary;
    includedItems: IncludedItem[];
    pricingByVehicle: PricingRow[];
    processSteps: ProcessStep[];
    brands: string[];
    warrantyPolicy: WarrantyPolicy;
    faqs: FaqItem[];
    reviews: ReviewItem[];
    relatedSlugs: string[];
    metaTitle: Localized;
    metaDescription: Localized;
};

export type RelatedService = {
    slug: string;
    title: Localized;
    category: Localized;
    shortDescription: Localized;
    bannerImage: string;
    bannerAlt: Localized;
    priceFrom: number;
    estimatedTime: Localized;
};

export type ServiceListing = {
    slug: string;
    title: Localized;
    category: Localized;
    shortDescription: Localized;
    estimatedTime: Localized;
    priceFrom: number;
    bannerImage: string | null;
    bannerAlt: Localized;
    icon: string;
    features: Localized[];
    rating: RatingSummary;
};

export type ServiceSummary = {
    slug: string;
    title: Localized;
    category: Localized;
    priceFrom: number;
    estimatedTime: Localized;
    bannerImage: string;
    bannerAlt: Localized;
    pricingByVehicle: PricingRow[];
};

export const vehicleIds: VehicleId[] = ['sedan', 'suv', 'microbus'];
