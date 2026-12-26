import { Link, useForm } from '@inertiajs/react';
import {
    useEffect,
    useState,
    type FormEvent,
    type KeyboardEvent,
    type ReactNode,
} from 'react';
import { ImageUploadButton } from '@/components/admin/ImageUploadButton';
import {
    btnPrimary,
    btnSecondary,
    cardClass,
    compactInputClass,
    Field,
    LocalizedPair,
} from '@/components/admin/AdminUi';
import type { Localized } from '@/lib/adminTypes';

type Policy = { title: Localized; points: Localized[] };
type IncludedItem = { title: Localized; description: Localized };
type VehiclePrice = {
    id: string;
    label: Localized;
    examples: Localized;
    price: number;
};
type ProcessStep = { title: Localized; text: Localized };
type FaqItem = { q: Localized; a: Localized };
type ReviewItem = {
    name: Localized;
    car: Localized;
    rating: number;
    comment: Localized;
};

export type AdminService = {
    id: number;
    slug: string;
    categoryId: number;
    title: Localized;
    shortDescription: Localized;
    bannerImage: string | null;
    bannerAlt: Localized;
    estimatedTime: Localized;
    warranty: Localized | null;
    priceFrom: number;
    ratingAverage: number;
    ratingCount: number;
    includedItems: IncludedItem[];
    pricingByVehicle: VehiclePrice[];
    processSteps: ProcessStep[];
    brands: string[];
    warrantyPolicy: Policy;
    faqs: FaqItem[];
    reviews: ReviewItem[];
    relatedSlugs: string[];
    metaTitle: Localized;
    metaDescription: Localized;
    icon: string | null;
    isActive: boolean;
    sortOrder: number;
};

type ServiceFormData = {
    slug: string;
    categoryId: string;
    title: Localized;
    shortDescription: Localized;
    bannerImage: string;
    bannerAlt: Localized;
    estimatedTime: Localized;
    warranty: Localized;
    priceFrom: string;
    ratingAverage: string;
    ratingCount: string;
    includedItems: IncludedItem[];
    pricingByVehicle: {
        id: string;
        label: Localized;
        examples: Localized;
        price: string;
    }[];
    processSteps: ProcessStep[];
    brands: string[];
    brandsText: string;
    warrantyPolicy: Policy;
    faqs: FaqItem[];
    reviews: {
        name: Localized;
        car: Localized;
        rating: string;
        comment: Localized;
    }[];
    relatedSlugs: string[];
    metaTitle: Localized;
    metaDescription: Localized;
    icon: string;
    isActive: boolean;
    sortOrder: string;
};

type Option = { id: number; name: Localized };
type ServiceOption = { slug: string; title: Localized; isCurrent: boolean };

type TabKey = 'overview' | 'inclusions' | 'process' | 'pricing' | 'reviews';

const tabs: { key: TabKey; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'inclusions', label: 'Inclusions & Warranty' },
    { key: 'process', label: 'Process & FAQs' },
    { key: 'pricing', label: 'Pricing & Related' },
    { key: 'reviews', label: 'Reviews & SEO' },
];

function tabForError(key: string): TabKey {
    if (
        key.startsWith('includedItems') ||
        key.startsWith('brands') ||
        key.startsWith('warrantyPolicy')
    ) {
        return 'inclusions';
    }

    if (key.startsWith('processSteps') || key.startsWith('faqs')) {
        return 'process';
    }

    if (key.startsWith('pricingByVehicle') || key.startsWith('relatedSlugs')) {
        return 'pricing';
    }

    if (
        key.startsWith('reviews') ||
        key.startsWith('metaTitle') ||
        key.startsWith('metaDescription')
    ) {
        return 'reviews';
    }

    return 'overview';
}

const empty = (): Localized => ({ bn: '', en: '' });
const iconOptions = [
    'wrench',
    'oil',
    'diagnostics',
    'gear',
    'sparkle',
    'brake',
    'tire',
    'shield',
    'car',
    'bolt',
    'award',
];

function blankVehicleRow(): ServiceFormData['pricingByVehicle'][number] {
    return {
        id: '',
        label: empty(),
        examples: empty(),
        price: '',
    };
}

function blankData(categories: Option[]): ServiceFormData {
    return {
        slug: '',
        categoryId: categories[0] ? String(categories[0].id) : '',
        title: empty(),
        shortDescription: empty(),
        bannerImage: '',
        bannerAlt: empty(),
        estimatedTime: empty(),
        warranty: empty(),
        priceFrom: '',
        ratingAverage: '0',
        ratingCount: '0',
        includedItems: [{ title: empty(), description: empty() }],
        pricingByVehicle: [blankVehicleRow()],
        processSteps: [{ title: empty(), text: empty() }],
        brands: [],
        brandsText: '',
        warrantyPolicy: { title: empty(), points: [empty()] },
        faqs: [{ q: empty(), a: empty() }],
        reviews: [],
        relatedSlugs: [],
        metaTitle: empty(),
        metaDescription: empty(),
        icon: 'wrench',
        isActive: true,
        sortOrder: '0',
    };
}

function fromService(service: AdminService): ServiceFormData {
    const rows = service.pricingByVehicle.length
        ? service.pricingByVehicle.map((row) => ({
              id: row.id ?? '',
              label: { ...row.label },
              examples: { ...row.examples },
              price: String(row.price),
          }))
        : [blankVehicleRow()];

    return {
        slug: service.slug,
        categoryId: String(service.categoryId),
        title: { ...service.title },
        shortDescription: { ...service.shortDescription },
        bannerImage: service.bannerImage ?? '',
        bannerAlt: { ...service.bannerAlt },
        estimatedTime: { ...service.estimatedTime },
        warranty: { ...(service.warranty ?? empty()) },
        priceFrom: String(service.priceFrom),
        ratingAverage: String(service.ratingAverage),
        ratingCount: String(service.ratingCount),
        includedItems: service.includedItems.map((item) => ({
            title: { ...item.title },
            description: { ...item.description },
        })),
        pricingByVehicle: rows,
        processSteps: service.processSteps.map((step) => ({
            title: { ...step.title },
            text: { ...step.text },
        })),
        brands: [...service.brands],
        brandsText: service.brands.join(', '),
        warrantyPolicy: {
            title: { ...service.warrantyPolicy.title },
            points: service.warrantyPolicy.points.map((point) => ({
                ...point,
            })),
        },
        faqs: service.faqs.map((faq) => ({
            q: { ...faq.q },
            a: { ...faq.a },
        })),
        reviews: service.reviews.map((review) => ({
            name: { ...review.name },
            car: { ...review.car },
            rating: String(review.rating),
            comment: { ...review.comment },
        })),
        relatedSlugs: [...service.relatedSlugs],
        metaTitle: { ...service.metaTitle },
        metaDescription: { ...service.metaDescription },
        icon: service.icon ?? 'wrench',
        isActive: service.isActive,
        sortOrder: String(service.sortOrder),
    };
}

function Section({
    title,
    hint,
    error,
    action,
    children,
}: {
    title: string;
    hint?: string;
    error?: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className={cardClass}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
                <div className="min-w-0">
                    <h2 className="text-base font-semibold text-ink">
                        {title}
                    </h2>
                    {hint ? (
                        <p className="mt-0.5 text-sm text-muted">{hint}</p>
                    ) : null}
                </div>
                {action}
            </div>
            {error ? (
                <p className="border-b border-red-100 bg-red-50 px-4 py-1.5 text-sm text-red-700">
                    {error}
                </p>
            ) : null}
            <div className="p-4">{children}</div>
        </section>
    );
}

function AddButton({
    onClick,
    children,
}: {
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="cursor-pointer text-sm font-semibold text-brand transition-colors hover:text-ink"
        >
            + {children}
        </button>
    );
}

function RemoveMini({
    onClick,
    label,
    disabled = false,
}: {
    onClick: () => void;
    label: string;
    disabled?: boolean;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            title={label}
            disabled={disabled}
            className="flex h-[34px] w-9 shrink-0 cursor-pointer items-center justify-center border border-line text-base leading-none text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-35"
        >
            ×
        </button>
    );
}

function ColumnHeader({ labels }: { labels: string[] }) {
    return (
        <div className="mb-1.5 hidden gap-2 px-2 text-xs font-semibold tracking-[0.06em] text-muted uppercase lg:grid lg:grid-cols-[1fr_1fr_1.35fr_1.35fr_2.25rem]">
            {labels.map((label) => (
                <span key={label}>{label}</span>
            ))}
            <span />
        </div>
    );
}

export function ServiceForm({
    service,
    categories,
    serviceOptions,
    storeUrl,
    updateUrl,
    cancelUrl,
}: {
    service: AdminService | null;
    categories: Option[];
    serviceOptions: ServiceOption[];
    storeUrl: string;
    updateUrl?: string;
    cancelUrl: string;
}) {
    const form = useForm<ServiceFormData>(
        service ? fromService(service) : blankData(categories),
    );
    const { data, setData } = form;
    const [activeTab, setActiveTab] = useState<TabKey>('overview');

    const errorsRecord = form.errors as Record<string, string | undefined>;
    const errorOf = (key: string): string | undefined => {
        const direct = errorsRecord[key];

        if (direct) {
            return direct;
        }

        // Group-level localized errors (e.g. "title") surface on both language inputs.
        if (key.endsWith('.bn') || key.endsWith('.en')) {
            return errorsRecord[key.slice(0, -3)];
        }

        return undefined;
    };
    const errorKeys = Object.keys(form.errors);
    const err = (...prefixes: string[]): string | undefined => {
        const match = errorKeys.find((key) =>
            prefixes.some((prefix) => key.startsWith(prefix)),
        );

        return match ? errorsRecord[match] : undefined;
    };

    const tabErrorCounts: Record<TabKey, number> = {
        overview: 0,
        inclusions: 0,
        process: 0,
        pricing: 0,
        reviews: 0,
    };

    errorKeys.forEach((key) => {
        tabErrorCounts[tabForError(key)] += 1;
    });

    const totalErrors = errorKeys.length;
    const firstErrorTab = tabs.find((tab) => tabErrorCounts[tab.key] > 0)?.key;

    useEffect(() => {
        if (firstErrorTab) {
            setActiveTab(firstErrorTab);
        }
    }, [firstErrorTab, totalErrors]);

    const handleTabKeyDown = (
        event: KeyboardEvent<HTMLButtonElement>,
        index: number,
    ) => {
        let nextIndex: number | null = null;

        if (event.key === 'ArrowRight') {
            nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
            event.preventDefault();
            const nextKey = tabs[nextIndex].key;
            setActiveTab(nextKey);
            window.requestAnimationFrame(() => {
                document.getElementById(`service-form-tab-${nextKey}`)?.focus();
            });
        }
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (service && updateUrl) {
            form.put(updateUrl);
        } else {
            form.post(storeUrl);
        }
    };

    const updateIncludedItem = (index: number, item: IncludedItem) => {
        setData(
            'includedItems',
            data.includedItems.map((current, i) =>
                i === index ? item : current,
            ),
        );
    };

    const updateProcessStep = (index: number, step: ProcessStep) => {
        setData(
            'processSteps',
            data.processSteps.map((current, i) =>
                i === index ? step : current,
            ),
        );
    };

    const updateFaq = (index: number, faq: FaqItem) => {
        setData(
            'faqs',
            data.faqs.map((current, i) => (i === index ? faq : current)),
        );
    };

    const updatePoint = (index: number, value: Localized) => {
        setData('warrantyPolicy', {
            ...data.warrantyPolicy,
            points: data.warrantyPolicy.points.map((point, i) =>
                i === index ? value : point,
            ),
        });
    };

    const updateReview = (
        index: number,
        review: ServiceFormData['reviews'][number],
    ) => {
        setData(
            'reviews',
            data.reviews.map((current, i) => (i === index ? review : current)),
        );
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            <p className="border border-line bg-white px-3 py-2 text-sm leading-relaxed text-muted">
                Enter Bangla, English, or both for each bilingual group (at
                least one language where required). Missing translations fall
                back automatically; when both exist, the site&apos;s default
                language is shown first.
            </p>
            <div className="sticky top-0 z-30 border border-line bg-white shadow-[0_10px_25px_-24px_rgba(14,16,19,0.45)]">
                <div className="flex flex-col gap-2 px-3 py-2.5 lg:flex-row lg:items-center lg:justify-between">
                    <div
                        role="tablist"
                        aria-label="Service form sections"
                        className="flex min-w-0 items-center gap-1 overflow-x-auto"
                    >
                        {tabs.map((tab, index) => {
                            const active = activeTab === tab.key;
                            const count = tabErrorCounts[tab.key];

                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    id={`service-form-tab-${tab.key}`}
                                    role="tab"
                                    aria-selected={active}
                                    aria-controls={`service-form-panel-${tab.key}`}
                                    tabIndex={active ? 0 : -1}
                                    onClick={() => setActiveTab(tab.key)}
                                    onKeyDown={(event) =>
                                        handleTabKeyDown(event, index)
                                    }
                                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                                        active
                                            ? 'bg-ink text-white'
                                            : 'text-muted hover:bg-mist hover:text-ink'
                                    }`}
                                >
                                    {tab.label}
                                    {count > 0 ? (
                                        <span className="inline-flex h-4 min-w-4 items-center justify-center bg-red-600 px-1 text-xs font-semibold text-white">
                                            {count}
                                        </span>
                                    ) : null}
                                </button>
                            );
                        })}
                    </div>
                    <div className="flex shrink-0 items-center justify-end gap-2">
                        <Link
                            href={cancelUrl}
                            className={`${btnSecondary} h-9 px-3 text-sm`}
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className={`${btnPrimary} h-9 px-3 text-sm`}
                        >
                            {form.processing
                                ? 'Saving…'
                                : service
                                  ? 'Update service'
                                  : 'Create service'}
                        </button>
                    </div>
                </div>
                {totalErrors > 0 ? (
                    <div
                        role="alert"
                        className="border-t border-red-200 bg-red-50 px-4 py-1.5 text-sm font-medium text-red-700"
                    >
                        Please fix {totalErrors} highlighted{' '}
                        {totalErrors === 1 ? 'field' : 'fields'} before saving.
                        Red badges mark tabs with errors.
                    </div>
                ) : null}
            </div>

            <div
                role="tabpanel"
                id={`service-form-panel-${activeTab}`}
                aria-labelledby={`service-form-tab-${activeTab}`}
                className="min-h-[360px]"
            >
                {activeTab === 'overview' ? (
                    <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
                        <div className="space-y-4">
                            <Section
                                title="Identity & placement"
                                error={err(
                                    'slug',
                                    'categoryId',
                                    'icon',
                                    'bannerImage',
                                    'bannerAlt',
                                    'sortOrder',
                                )}
                            >
                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                    <Field
                                        label="Slug"
                                        htmlFor="service-slug"
                                        required
                                        error={errorOf('slug')}
                                    >
                                        <input
                                            id="service-slug"
                                            type="text"
                                            value={data.slug}
                                            onChange={(e) =>
                                                setData('slug', e.target.value)
                                            }
                                            className={compactInputClass}
                                        />
                                    </Field>
                                    <Field
                                        label="Category"
                                        htmlFor="service-category"
                                        required
                                        error={errorOf('categoryId')}
                                    >
                                        <select
                                            id="service-category"
                                            value={data.categoryId}
                                            onChange={(e) =>
                                                setData(
                                                    'categoryId',
                                                    e.target.value,
                                                )
                                            }
                                            className={compactInputClass}
                                        >
                                            <option value="">
                                                Select category
                                            </option>
                                            {categories.map((category) => (
                                                <option
                                                    key={category.id}
                                                    value={category.id}
                                                >
                                                    {category.name.en}
                                                </option>
                                            ))}
                                        </select>
                                    </Field>
                                    <Field
                                        label="Icon"
                                        htmlFor="service-icon"
                                        error={errorOf('icon')}
                                    >
                                        <select
                                            id="service-icon"
                                            value={data.icon}
                                            onChange={(e) =>
                                                setData('icon', e.target.value)
                                            }
                                            className={compactInputClass}
                                        >
                                            {iconOptions.map((icon) => (
                                                <option key={icon} value={icon}>
                                                    {icon}
                                                </option>
                                            ))}
                                        </select>
                                    </Field>
                                    <Field
                                        label="Sort order"
                                        htmlFor="service-sort"
                                        error={errorOf('sortOrder')}
                                    >
                                        <input
                                            id="service-sort"
                                            type="number"
                                            min={0}
                                            value={data.sortOrder}
                                            onChange={(e) =>
                                                setData(
                                                    'sortOrder',
                                                    e.target.value,
                                                )
                                            }
                                            className={compactInputClass}
                                        />
                                    </Field>
                                    <Field
                                        label="Banner image"
                                        htmlFor="service-banner"
                                        error={errorOf('bannerImage')}
                                        className="sm:col-span-2 lg:col-span-4"
                                    >
                                        <div className="flex flex-wrap items-start gap-2">
                                            {data.bannerImage ? (
                                                <img
                                                    src={data.bannerImage}
                                                    alt=""
                                                    className="h-[34px] w-12 shrink-0 border border-line bg-mist object-cover"
                                                />
                                            ) : null}
                                            <input
                                                id="service-banner"
                                                type="text"
                                                value={data.bannerImage}
                                                onChange={(e) =>
                                                    setData(
                                                        'bannerImage',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="/images/service-oil.jpg or upload an image"
                                                className={`${compactInputClass} min-w-[180px] flex-1`}
                                            />
                                            <ImageUploadButton
                                                compact
                                                folder="services"
                                                onUploaded={(url) =>
                                                    setData('bannerImage', url)
                                                }
                                            />
                                        </div>
                                    </Field>
                                    <div className="sm:col-span-2 lg:col-span-4">
                                        <LocalizedPair
                                            compact
                                            label="Banner alt text"
                                            value={data.bannerAlt}
                                            onChange={(value) =>
                                                setData('bannerAlt', value)
                                            }
                                            errors={[
                                                errorOf('bannerAlt.bn'),
                                                errorOf('bannerAlt.en'),
                                            ]}
                                        />
                                    </div>
                                </div>
                            </Section>

                            <Section
                                title="Title & summary"
                                error={err('title', 'shortDescription')}
                            >
                                <div className="space-y-3">
                                    <LocalizedPair
                                        compact
                                        label="Service title"
                                        value={data.title}
                                        onChange={(value) =>
                                            setData('title', value)
                                        }
                                        errors={[
                                            errorOf('title.bn'),
                                            errorOf('title.en'),
                                        ]}
                                    />
                                    <LocalizedPair
                                        compact
                                        multiline
                                        rows={2}
                                        label="Short description"
                                        value={data.shortDescription}
                                        onChange={(value) =>
                                            setData('shortDescription', value)
                                        }
                                        errors={[
                                            errorOf('shortDescription.bn'),
                                            errorOf('shortDescription.en'),
                                        ]}
                                    />
                                </div>
                            </Section>
                        </div>

                        <div className="space-y-4">
                            <Section
                                title="Pricing & visibility"
                                error={err(
                                    'priceFrom',
                                    'ratingAverage',
                                    'ratingCount',
                                )}
                            >
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <Field
                                        label="Starting price (৳)"
                                        htmlFor="service-price"
                                        required
                                        error={errorOf('priceFrom')}
                                    >
                                        <input
                                            id="service-price"
                                            type="number"
                                            min={0}
                                            value={data.priceFrom}
                                            onChange={(e) =>
                                                setData(
                                                    'priceFrom',
                                                    e.target.value,
                                                )
                                            }
                                            className={compactInputClass}
                                        />
                                    </Field>
                                    <div className="flex items-end pb-1.5">
                                        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
                                            <input
                                                type="checkbox"
                                                checked={data.isActive}
                                                onChange={(e) =>
                                                    setData(
                                                        'isActive',
                                                        e.target.checked,
                                                    )
                                                }
                                                className="h-4 w-4 cursor-pointer accent-brand"
                                            />
                                            Active — visible on the website
                                        </label>
                                    </div>
                                    <Field
                                        label="Rating average"
                                        htmlFor="service-rating-avg"
                                        hint="0 – 5"
                                        error={errorOf('ratingAverage')}
                                    >
                                        <input
                                            id="service-rating-avg"
                                            type="number"
                                            step="0.1"
                                            min={0}
                                            max={5}
                                            value={data.ratingAverage}
                                            onChange={(e) =>
                                                setData(
                                                    'ratingAverage',
                                                    e.target.value,
                                                )
                                            }
                                            className={compactInputClass}
                                        />
                                    </Field>
                                    <Field
                                        label="Rating count"
                                        htmlFor="service-rating-count"
                                        error={errorOf('ratingCount')}
                                    >
                                        <input
                                            id="service-rating-count"
                                            type="number"
                                            min={0}
                                            value={data.ratingCount}
                                            onChange={(e) =>
                                                setData(
                                                    'ratingCount',
                                                    e.target.value,
                                                )
                                            }
                                            className={compactInputClass}
                                        />
                                    </Field>
                                </div>
                            </Section>

                            <Section
                                title="Timing & warranty"
                                error={err('estimatedTime', 'warranty')}
                            >
                                <div className="space-y-3">
                                    <LocalizedPair
                                        compact
                                        label="Estimated time"
                                        value={data.estimatedTime}
                                        onChange={(value) =>
                                            setData('estimatedTime', value)
                                        }
                                        errors={[
                                            errorOf('estimatedTime.bn'),
                                            errorOf('estimatedTime.en'),
                                        ]}
                                    />
                                    <LocalizedPair
                                        compact
                                        label="Warranty summary"
                                        value={data.warranty}
                                        onChange={(value) =>
                                            setData('warranty', value)
                                        }
                                        errors={[
                                            errorOf('warranty.bn'),
                                            errorOf('warranty.en'),
                                        ]}
                                    />
                                </div>
                            </Section>
                        </div>
                    </div>
                ) : null}

                {activeTab === 'inclusions' ? (
                    <div className="space-y-4">
                        <Section
                            title="Included items"
                            hint="Shown as the checklist on the service page."
                            error={err('includedItems')}
                            action={
                                <AddButton
                                    onClick={() =>
                                        setData('includedItems', [
                                            ...data.includedItems,
                                            {
                                                title: empty(),
                                                description: empty(),
                                            },
                                        ])
                                    }
                                >
                                    Add item
                                </AddButton>
                            }
                        >
                            <ColumnHeader
                                labels={[
                                    'Title (Bangla)',
                                    'Title (English)',
                                    'Description (Bangla)',
                                    'Description (English)',
                                ]}
                            />
                            <div className="space-y-2">
                                {data.includedItems.map((item, index) => (
                                    <div
                                        key={index}
                                        className="grid gap-2 border border-line bg-mist/20 p-2 lg:grid-cols-[1fr_1fr_1.35fr_1.35fr_2.25rem]"
                                    >
                                        <input
                                            type="text"
                                            placeholder="Title (Bangla)"
                                            value={item.title.bn}
                                            onChange={(e) =>
                                                updateIncludedItem(index, {
                                                    ...item,
                                                    title: {
                                                        ...item.title,
                                                        bn: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Title (English)"
                                            value={item.title.en}
                                            onChange={(e) =>
                                                updateIncludedItem(index, {
                                                    ...item,
                                                    title: {
                                                        ...item.title,
                                                        en: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Description (Bangla)"
                                            value={item.description.bn}
                                            onChange={(e) =>
                                                updateIncludedItem(index, {
                                                    ...item,
                                                    description: {
                                                        ...item.description,
                                                        bn: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Description (English)"
                                            value={item.description.en}
                                            onChange={(e) =>
                                                updateIncludedItem(index, {
                                                    ...item,
                                                    description: {
                                                        ...item.description,
                                                        en: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <RemoveMini
                                            label={`Remove included item ${index + 1}`}
                                            disabled={
                                                data.includedItems.length <= 1
                                            }
                                            onClick={() =>
                                                setData(
                                                    'includedItems',
                                                    data.includedItems.filter(
                                                        (_, i) => i !== index,
                                                    ),
                                                )
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        </Section>

                        <div className="grid gap-4 xl:grid-cols-2">
                            <Section
                                title="Brands used"
                                hint="Comma or newline separated (e.g. Mobil 1, Shell Helix)."
                                error={err('brands')}
                            >
                                <textarea
                                    rows={3}
                                    value={data.brandsText}
                                    onChange={(e) => {
                                        const text = e.target.value;
                                        setData({
                                            ...data,
                                            brandsText: text,
                                            brands: text
                                                .split(/[,\n]/)
                                                .map((item) => item.trim())
                                                .filter(Boolean),
                                        });
                                    }}
                                    className={compactInputClass}
                                />
                            </Section>

                            <Section
                                title="Warranty policy"
                                error={err('warrantyPolicy')}
                                action={
                                    <AddButton
                                        onClick={() =>
                                            setData('warrantyPolicy', {
                                                ...data.warrantyPolicy,
                                                points: [
                                                    ...data.warrantyPolicy
                                                        .points,
                                                    empty(),
                                                ],
                                            })
                                        }
                                    >
                                        Add point
                                    </AddButton>
                                }
                            >
                                <LocalizedPair
                                    compact
                                    label="Title"
                                    value={data.warrantyPolicy.title}
                                    onChange={(value) =>
                                        setData('warrantyPolicy', {
                                            ...data.warrantyPolicy,
                                            title: value,
                                        })
                                    }
                                    errors={[
                                        errorOf('warrantyPolicy.title.bn'),
                                        errorOf('warrantyPolicy.title.en'),
                                    ]}
                                />
                                <div className="mt-3 space-y-2">
                                    {data.warrantyPolicy.points.map(
                                        (point, index) => (
                                            <div
                                                key={index}
                                                className="grid gap-2 sm:grid-cols-[1fr_1fr_2.25rem]"
                                            >
                                                <input
                                                    type="text"
                                                    placeholder="Point (Bangla)"
                                                    value={point.bn}
                                                    onChange={(e) =>
                                                        updatePoint(index, {
                                                            ...point,
                                                            bn: e.target.value,
                                                        })
                                                    }
                                                    className={
                                                        compactInputClass
                                                    }
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Point (English)"
                                                    value={point.en}
                                                    onChange={(e) =>
                                                        updatePoint(index, {
                                                            ...point,
                                                            en: e.target.value,
                                                        })
                                                    }
                                                    className={
                                                        compactInputClass
                                                    }
                                                />
                                                <RemoveMini
                                                    label={`Remove warranty point ${index + 1}`}
                                                    onClick={() =>
                                                        setData(
                                                            'warrantyPolicy',
                                                            {
                                                                ...data.warrantyPolicy,
                                                                points: data.warrantyPolicy.points.filter(
                                                                    (_, i) =>
                                                                        i !==
                                                                        index,
                                                                ),
                                                            },
                                                        )
                                                    }
                                                />
                                            </div>
                                        ),
                                    )}
                                </div>
                            </Section>
                        </div>
                    </div>
                ) : null}

                {activeTab === 'process' ? (
                    <div className="space-y-4">
                        <Section
                            title="Process steps"
                            error={err('processSteps')}
                            action={
                                <AddButton
                                    onClick={() =>
                                        setData('processSteps', [
                                            ...data.processSteps,
                                            {
                                                title: empty(),
                                                text: empty(),
                                            },
                                        ])
                                    }
                                >
                                    Add step
                                </AddButton>
                            }
                        >
                            {data.processSteps.length === 0 ? (
                                <p className="mb-2 text-sm text-muted">
                                    No steps yet.
                                </p>
                            ) : null}
                            <ColumnHeader
                                labels={[
                                    'Step title (Bangla)',
                                    'Step title (English)',
                                    'Step text (Bangla)',
                                    'Step text (English)',
                                ]}
                            />
                            <div className="space-y-2">
                                {data.processSteps.map((step, index) => (
                                    <div
                                        key={index}
                                        className="grid gap-2 border border-line bg-mist/20 p-2 lg:grid-cols-[1fr_1fr_1.35fr_1.35fr_2.25rem]"
                                    >
                                        <input
                                            type="text"
                                            placeholder="Step title (Bangla)"
                                            value={step.title.bn}
                                            onChange={(e) =>
                                                updateProcessStep(index, {
                                                    ...step,
                                                    title: {
                                                        ...step.title,
                                                        bn: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Step title (English)"
                                            value={step.title.en}
                                            onChange={(e) =>
                                                updateProcessStep(index, {
                                                    ...step,
                                                    title: {
                                                        ...step.title,
                                                        en: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Step text (Bangla)"
                                            value={step.text.bn}
                                            onChange={(e) =>
                                                updateProcessStep(index, {
                                                    ...step,
                                                    text: {
                                                        ...step.text,
                                                        bn: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Step text (English)"
                                            value={step.text.en}
                                            onChange={(e) =>
                                                updateProcessStep(index, {
                                                    ...step,
                                                    text: {
                                                        ...step.text,
                                                        en: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <RemoveMini
                                            label={`Remove process step ${index + 1}`}
                                            onClick={() =>
                                                setData(
                                                    'processSteps',
                                                    data.processSteps.filter(
                                                        (_, i) => i !== index,
                                                    ),
                                                )
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        </Section>

                        <Section
                            title="FAQs"
                            error={err('faqs')}
                            action={
                                <AddButton
                                    onClick={() =>
                                        setData('faqs', [
                                            ...data.faqs,
                                            { q: empty(), a: empty() },
                                        ])
                                    }
                                >
                                    Add FAQ
                                </AddButton>
                            }
                        >
                            {data.faqs.length === 0 ? (
                                <p className="mb-2 text-sm text-muted">
                                    No FAQs yet.
                                </p>
                            ) : null}
                            <ColumnHeader
                                labels={[
                                    'Question (Bangla)',
                                    'Question (English)',
                                    'Answer (Bangla)',
                                    'Answer (English)',
                                ]}
                            />
                            <div className="space-y-2">
                                {data.faqs.map((faq, index) => (
                                    <div
                                        key={index}
                                        className="grid gap-2 border border-line bg-mist/20 p-2 lg:grid-cols-[1fr_1fr_1.35fr_1.35fr_2.25rem]"
                                    >
                                        <input
                                            type="text"
                                            placeholder="Question (Bangla)"
                                            value={faq.q.bn}
                                            onChange={(e) =>
                                                updateFaq(index, {
                                                    ...faq,
                                                    q: {
                                                        ...faq.q,
                                                        bn: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Question (English)"
                                            value={faq.q.en}
                                            onChange={(e) =>
                                                updateFaq(index, {
                                                    ...faq,
                                                    q: {
                                                        ...faq.q,
                                                        en: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Answer (Bangla)"
                                            value={faq.a.bn}
                                            onChange={(e) =>
                                                updateFaq(index, {
                                                    ...faq,
                                                    a: {
                                                        ...faq.a,
                                                        bn: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Answer (English)"
                                            value={faq.a.en}
                                            onChange={(e) =>
                                                updateFaq(index, {
                                                    ...faq,
                                                    a: {
                                                        ...faq.a,
                                                        en: e.target.value,
                                                    },
                                                })
                                            }
                                            className={compactInputClass}
                                        />
                                        <RemoveMini
                                            label={`Remove FAQ ${index + 1}`}
                                            onClick={() =>
                                                setData(
                                                    'faqs',
                                                    data.faqs.filter(
                                                        (_, i) => i !== index,
                                                    ),
                                                )
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        </Section>
                    </div>
                ) : null}

                {activeTab === 'pricing' ? (
                    <div className="space-y-4">
                        <Section
                            title="Pricing by vehicle"
                            hint="Add as many vehicle tiers as needed. Leave the key blank to generate it from the English label."
                            error={err('pricingByVehicle')}
                            action={
                                <AddButton
                                    onClick={() =>
                                        setData('pricingByVehicle', [
                                            ...data.pricingByVehicle,
                                            blankVehicleRow(),
                                        ])
                                    }
                                >
                                    Add vehicle type
                                </AddButton>
                            }
                        >
                            <div className="mb-1.5 hidden gap-2 px-2 text-xs font-semibold tracking-[0.06em] text-muted uppercase lg:grid lg:grid-cols-[8rem_1fr_1fr_7rem_2.25rem]">
                                <span>Key / ID</span>
                                <span>Label</span>
                                <span>Example vehicles</span>
                                <span>Price (৳)</span>
                                <span />
                            </div>
                            <div className="space-y-2">
                                {data.pricingByVehicle.map((row, index) => (
                                    <div
                                        key={index}
                                        className="grid items-end gap-2 border border-line bg-mist/20 p-2 lg:grid-cols-[8rem_1fr_1fr_7rem_2.25rem]"
                                    >
                                        <label className="block">
                                            <span className="mb-0.5 block text-xs font-medium text-muted lg:hidden">
                                                Key / ID
                                            </span>
                                            <input
                                                type="text"
                                                aria-label={`Vehicle key ${index + 1}`}
                                                placeholder="Auto (e.g. pickup)"
                                                value={row.id}
                                                onChange={(e) => {
                                                    const next = [
                                                        ...data.pricingByVehicle,
                                                    ];
                                                    next[index] = {
                                                        ...row,
                                                        id: e.target.value,
                                                    };
                                                    setData(
                                                        'pricingByVehicle',
                                                        next,
                                                    );
                                                }}
                                                className={compactInputClass}
                                            />
                                        </label>
                                        <div className="grid grid-cols-2 gap-2">
                                            <label className="block">
                                                <span className="mb-0.5 block text-xs font-medium text-muted">
                                                    বাংলা
                                                </span>
                                                <input
                                                    type="text"
                                                    placeholder="শিরোনাম"
                                                    value={row.label.bn}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...data.pricingByVehicle,
                                                        ];
                                                        next[index] = {
                                                            ...row,
                                                            label: {
                                                                ...row.label,
                                                                bn: e.target
                                                                    .value,
                                                            },
                                                        };
                                                        setData(
                                                            'pricingByVehicle',
                                                            next,
                                                        );
                                                    }}
                                                    className={
                                                        compactInputClass
                                                    }
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-0.5 block text-xs font-medium text-muted">
                                                    English
                                                </span>
                                                <input
                                                    type="text"
                                                    placeholder="Label"
                                                    value={row.label.en}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...data.pricingByVehicle,
                                                        ];
                                                        next[index] = {
                                                            ...row,
                                                            label: {
                                                                ...row.label,
                                                                en: e.target
                                                                    .value,
                                                            },
                                                        };
                                                        setData(
                                                            'pricingByVehicle',
                                                            next,
                                                        );
                                                    }}
                                                    className={
                                                        compactInputClass
                                                    }
                                                />
                                            </label>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <label className="block">
                                                <span className="mb-0.5 block text-xs font-medium text-muted">
                                                    বাংলা
                                                </span>
                                                <input
                                                    type="text"
                                                    placeholder="গাড়ির উদাহরণ"
                                                    value={row.examples.bn}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...data.pricingByVehicle,
                                                        ];
                                                        next[index] = {
                                                            ...row,
                                                            examples: {
                                                                ...row.examples,
                                                                bn: e.target
                                                                    .value,
                                                            },
                                                        };
                                                        setData(
                                                            'pricingByVehicle',
                                                            next,
                                                        );
                                                    }}
                                                    className={
                                                        compactInputClass
                                                    }
                                                />
                                            </label>
                                            <label className="block">
                                                <span className="mb-0.5 block text-xs font-medium text-muted">
                                                    English
                                                </span>
                                                <input
                                                    type="text"
                                                    placeholder="Examples"
                                                    value={row.examples.en}
                                                    onChange={(e) => {
                                                        const next = [
                                                            ...data.pricingByVehicle,
                                                        ];
                                                        next[index] = {
                                                            ...row,
                                                            examples: {
                                                                ...row.examples,
                                                                en: e.target
                                                                    .value,
                                                            },
                                                        };
                                                        setData(
                                                            'pricingByVehicle',
                                                            next,
                                                        );
                                                    }}
                                                    className={
                                                        compactInputClass
                                                    }
                                                />
                                            </label>
                                        </div>
                                        <label className="block">
                                            <span className="mb-0.5 block text-xs font-medium text-muted lg:hidden">
                                                Price (৳)
                                            </span>
                                            <input
                                                type="number"
                                                min={0}
                                                placeholder="Price"
                                                value={row.price}
                                                onChange={(e) => {
                                                    const next = [
                                                        ...data.pricingByVehicle,
                                                    ];
                                                    next[index] = {
                                                        ...row,
                                                        price: e.target.value,
                                                    };
                                                    setData(
                                                        'pricingByVehicle',
                                                        next,
                                                    );
                                                }}
                                                className={compactInputClass}
                                            />
                                        </label>
                                        <RemoveMini
                                            label={`Remove vehicle type ${index + 1}`}
                                            disabled={
                                                data.pricingByVehicle.length <=
                                                1
                                            }
                                            onClick={() =>
                                                setData(
                                                    'pricingByVehicle',
                                                    data.pricingByVehicle.filter(
                                                        (_, i) => i !== index,
                                                    ),
                                                )
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        </Section>

                        <Section
                            title="Related services"
                            hint="Shown at the bottom of the service page."
                            error={err('relatedSlugs')}
                        >
                            <div className="grid gap-1 border border-line p-1.5 sm:grid-cols-2 lg:grid-cols-3">
                                {serviceOptions.map((option) => (
                                    <label
                                        key={option.slug}
                                        className={`flex items-center gap-2 px-2 py-1.5 text-sm ${
                                            option.isCurrent
                                                ? 'cursor-not-allowed text-muted/60'
                                                : 'cursor-pointer text-ink hover:bg-mist'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            disabled={option.isCurrent}
                                            checked={data.relatedSlugs.includes(
                                                option.slug,
                                            )}
                                            onChange={() =>
                                                setData(
                                                    'relatedSlugs',
                                                    data.relatedSlugs.includes(
                                                        option.slug,
                                                    )
                                                        ? data.relatedSlugs.filter(
                                                              (item) =>
                                                                  item !==
                                                                  option.slug,
                                                          )
                                                        : [
                                                              ...data.relatedSlugs,
                                                              option.slug,
                                                          ],
                                                )
                                            }
                                            className="h-4 w-4 accent-brand"
                                        />
                                        <span className="truncate">
                                            {option.title.en}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </Section>
                    </div>
                ) : null}

                {activeTab === 'reviews' ? (
                    <div className="space-y-4">
                        <Section
                            title="Customer reviews"
                            error={err('reviews')}
                            action={
                                <AddButton
                                    onClick={() =>
                                        setData('reviews', [
                                            ...data.reviews,
                                            {
                                                name: empty(),
                                                car: empty(),
                                                rating: '5',
                                                comment: empty(),
                                            },
                                        ])
                                    }
                                >
                                    Add review
                                </AddButton>
                            }
                        >
                            {data.reviews.length === 0 ? (
                                <p className="border border-dashed border-line px-4 py-5 text-center text-sm text-muted">
                                    No reviews yet. Add reviews to show them on
                                    the service page.
                                </p>
                            ) : null}
                            <div className="space-y-2.5">
                                {data.reviews.map((review, index) => (
                                    <div
                                        key={index}
                                        className="space-y-2 border border-line bg-mist/20 p-2.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">
                                                Review {index + 1}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'reviews',
                                                        data.reviews.filter(
                                                            (_, i) =>
                                                                i !== index,
                                                        ),
                                                    )
                                                }
                                                className="cursor-pointer text-sm font-semibold text-red-600 hover:text-red-800"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                        <div className="grid gap-2 lg:grid-cols-[1fr_1fr_1fr_1fr_6rem]">
                                            <input
                                                type="text"
                                                placeholder="Reviewer name (Bangla)"
                                                value={review.name.bn}
                                                onChange={(e) =>
                                                    updateReview(index, {
                                                        ...review,
                                                        name: {
                                                            ...review.name,
                                                            bn: e.target.value,
                                                        },
                                                    })
                                                }
                                                className={compactInputClass}
                                            />
                                            <input
                                                type="text"
                                                placeholder="Reviewer name (English)"
                                                value={review.name.en}
                                                onChange={(e) =>
                                                    updateReview(index, {
                                                        ...review,
                                                        name: {
                                                            ...review.name,
                                                            en: e.target.value,
                                                        },
                                                    })
                                                }
                                                className={compactInputClass}
                                            />
                                            <input
                                                type="text"
                                                placeholder="Car (Bangla)"
                                                value={review.car.bn}
                                                onChange={(e) =>
                                                    updateReview(index, {
                                                        ...review,
                                                        car: {
                                                            ...review.car,
                                                            bn: e.target.value,
                                                        },
                                                    })
                                                }
                                                className={compactInputClass}
                                            />
                                            <input
                                                type="text"
                                                placeholder="Car (English)"
                                                value={review.car.en}
                                                onChange={(e) =>
                                                    updateReview(index, {
                                                        ...review,
                                                        car: {
                                                            ...review.car,
                                                            en: e.target.value,
                                                        },
                                                    })
                                                }
                                                className={compactInputClass}
                                            />
                                            <select
                                                aria-label={`Review ${index + 1} rating`}
                                                value={review.rating}
                                                onChange={(e) =>
                                                    updateReview(index, {
                                                        ...review,
                                                        rating: e.target.value,
                                                    })
                                                }
                                                className={compactInputClass}
                                            >
                                                {[5, 4, 3, 2, 1].map(
                                                    (value) => (
                                                        <option
                                                            key={value}
                                                            value={String(
                                                                value,
                                                            )}
                                                        >
                                                            {value} star
                                                            {value > 1
                                                                ? 's'
                                                                : ''}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </div>
                                        <div className="grid gap-2 lg:grid-cols-2">
                                            <textarea
                                                rows={2}
                                                placeholder="Comment (Bangla)"
                                                value={review.comment.bn}
                                                onChange={(e) =>
                                                    updateReview(index, {
                                                        ...review,
                                                        comment: {
                                                            ...review.comment,
                                                            bn: e.target.value,
                                                        },
                                                    })
                                                }
                                                className={compactInputClass}
                                            />
                                            <textarea
                                                rows={2}
                                                placeholder="Comment (English)"
                                                value={review.comment.en}
                                                onChange={(e) =>
                                                    updateReview(index, {
                                                        ...review,
                                                        comment: {
                                                            ...review.comment,
                                                            en: e.target.value,
                                                        },
                                                    })
                                                }
                                                className={compactInputClass}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Section>

                        <Section
                            title="SEO"
                            error={err('metaTitle', 'metaDescription')}
                        >
                            <div className="grid gap-3 xl:grid-cols-2">
                                <LocalizedPair
                                    compact
                                    label="Meta title"
                                    value={data.metaTitle}
                                    onChange={(value) =>
                                        setData('metaTitle', value)
                                    }
                                    errors={[
                                        errorOf('metaTitle.bn'),
                                        errorOf('metaTitle.en'),
                                    ]}
                                />
                                <LocalizedPair
                                    compact
                                    multiline
                                    rows={2}
                                    label="Meta description"
                                    value={data.metaDescription}
                                    onChange={(value) =>
                                        setData('metaDescription', value)
                                    }
                                    errors={[
                                        errorOf('metaDescription.bn'),
                                        errorOf('metaDescription.en'),
                                    ]}
                                />
                            </div>
                        </Section>
                    </div>
                ) : null}
            </div>
        </form>
    );
}
