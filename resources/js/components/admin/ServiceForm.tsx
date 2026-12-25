import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import {
    btnPrimary,
    btnSecondary,
    cardClass,
    Field,
    inputClass,
    LocalizedListField,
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

const empty = (): Localized => ({ bn: '', en: '' });
const vehicleIds = ['sedan', 'suv', 'microbus'] as const;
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

function blankVehicleRows(): ServiceFormData['pricingByVehicle'] {
    return vehicleIds.map((id) => ({
        id,
        label: empty(),
        examples: empty(),
        price: '',
    }));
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
        pricingByVehicle: blankVehicleRows(),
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
    const rows = vehicleIds.map((id) => {
        const row = service.pricingByVehicle.find((item) => item.id === id);

        return {
            id,
            label: row ? { ...row.label } : empty(),
            examples: row ? { ...row.examples } : empty(),
            price: row ? String(row.price) : '',
        };
    });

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
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section className={cardClass}>
            <div className="border-b border-line px-5 py-4">
                <h2 className="headline text-lg text-ink">{title}</h2>
                {description ? (
                    <p className="mt-1 text-xs text-muted">{description}</p>
                ) : null}
            </div>
            <div className="space-y-5 p-5">{children}</div>
        </section>
    );
}

function RemoveButton({
    onClick,
    disabled,
}: {
    onClick: () => void;
    disabled?: boolean;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="h-10 cursor-pointer border border-line px-3 text-xs font-semibold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
            Remove
        </button>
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
    const errorOf = (key: string): string | undefined =>
        (form.errors as Record<string, string | undefined>)[key];

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (service && updateUrl) {
            form.put(updateUrl);
        } else {
            form.post(storeUrl);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <Section
                title="Basic information"
                description="Core service details used across listings, booking and the detail page."
            >
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <Field label="Slug" required error={errorOf('slug')}>
                        <input
                            type="text"
                            value={data.slug}
                            onChange={(e) => setData('slug', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Category"
                        required
                        error={errorOf('categoryId')}
                    >
                        <select
                            value={data.categoryId}
                            onChange={(e) =>
                                setData('categoryId', e.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="">Select category</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name.en}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="Icon" error={errorOf('icon')}>
                        <select
                            value={data.icon}
                            onChange={(e) => setData('icon', e.target.value)}
                            className={inputClass}
                        >
                            {iconOptions.map((icon) => (
                                <option key={icon} value={icon}>
                                    {icon}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field
                        label="Starting price (৳)"
                        required
                        error={errorOf('priceFrom')}
                    >
                        <input
                            type="number"
                            min={0}
                            value={data.priceFrom}
                            onChange={(e) =>
                                setData('priceFrom', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field label="Sort order" error={errorOf('sortOrder')}>
                        <input
                            type="number"
                            min={0}
                            value={data.sortOrder}
                            onChange={(e) =>
                                setData('sortOrder', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <div className="flex items-center pt-5">
                        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
                            <input
                                type="checkbox"
                                checked={data.isActive}
                                onChange={(e) =>
                                    setData('isActive', e.target.checked)
                                }
                                className="h-4 w-4 cursor-pointer accent-brand"
                            />
                            Active — visible on the website
                        </label>
                    </div>
                    <Field
                        label="Rating average"
                        hint="0 – 5"
                        error={errorOf('ratingAverage')}
                    >
                        <input
                            type="number"
                            step="0.1"
                            min={0}
                            max={5}
                            value={data.ratingAverage}
                            onChange={(e) =>
                                setData('ratingAverage', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field label="Rating count" error={errorOf('ratingCount')}>
                        <input
                            type="number"
                            min={0}
                            value={data.ratingCount}
                            onChange={(e) =>
                                setData('ratingCount', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Banner image path / URL"
                        error={errorOf('bannerImage')}
                    >
                        <input
                            type="text"
                            value={data.bannerImage}
                            onChange={(e) =>
                                setData('bannerImage', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                </div>
                <div className="grid gap-5 xl:grid-cols-2">
                    <LocalizedPair
                        label="Estimated time"
                        value={data.estimatedTime}
                        onChange={(value) => setData('estimatedTime', value)}
                        errors={[
                            errorOf('estimatedTime.bn'),
                            errorOf('estimatedTime.en'),
                        ]}
                    />
                    <LocalizedPair
                        label="Warranty summary"
                        value={data.warranty}
                        onChange={(value) => setData('warranty', value)}
                        errors={[
                            errorOf('warranty.bn'),
                            errorOf('warranty.en'),
                        ]}
                    />
                    <LocalizedPair
                        label="Banner alt text"
                        value={data.bannerAlt}
                        onChange={(value) => setData('bannerAlt', value)}
                        errors={[
                            errorOf('bannerAlt.bn'),
                            errorOf('bannerAlt.en'),
                        ]}
                    />
                </div>
            </Section>

            <Section title="Title & details">
                <LocalizedPair
                    label="Service title"
                    value={data.title}
                    onChange={(value) => setData('title', value)}
                    errors={[errorOf('title.bn'), errorOf('title.en')]}
                />
                <LocalizedPair
                    label="Short description"
                    value={data.shortDescription}
                    onChange={(value) => setData('shortDescription', value)}
                    errors={[
                        errorOf('shortDescription.bn'),
                        errorOf('shortDescription.en'),
                    ]}
                    multiline
                />
            </Section>

            <Section title="Included items">
                <div className="space-y-4">
                    {data.includedItems.map((item, index) => (
                        <div
                            key={index}
                            className="space-y-3 border border-line bg-mist/30 p-4"
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-ink">
                                    Item {index + 1}
                                </h3>
                                <RemoveButton
                                    disabled={data.includedItems.length <= 1}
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
                            <LocalizedPair
                                label="Title"
                                value={item.title}
                                onChange={(value) => {
                                    const next = [...data.includedItems];
                                    next[index] = { ...item, title: value };
                                    setData('includedItems', next);
                                }}
                                errors={[
                                    errorOf(`includedItems.${index}.title.bn`),
                                    errorOf(`includedItems.${index}.title.en`),
                                ]}
                            />
                            <LocalizedPair
                                label="Description"
                                value={item.description}
                                onChange={(value) => {
                                    const next = [...data.includedItems];
                                    next[index] = {
                                        ...item,
                                        description: value,
                                    };
                                    setData('includedItems', next);
                                }}
                                errors={[
                                    errorOf(
                                        `includedItems.${index}.description.bn`,
                                    ),
                                    errorOf(
                                        `includedItems.${index}.description.en`,
                                    ),
                                ]}
                                multiline
                            />
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() =>
                            setData('includedItems', [
                                ...data.includedItems,
                                { title: empty(), description: empty() },
                            ])
                        }
                        className="cursor-pointer text-xs font-semibold text-brand hover:text-ink"
                    >
                        + Add included item
                    </button>
                </div>
            </Section>

            <Section
                title="Pricing by vehicle type"
                description="Each active service needs sedan, SUV and microbus pricing."
            >
                <div className="space-y-4">
                    {data.pricingByVehicle.map((row, index) => (
                        <div
                            key={row.id}
                            className="space-y-3 border border-line bg-mist/30 p-4"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h3 className="text-sm font-semibold text-ink">
                                    {row.id === 'sedan'
                                        ? 'Sedan / Hatchback'
                                        : row.id === 'suv'
                                          ? 'SUV / Crossover'
                                          : 'Microbus / Commercial'}
                                </h3>
                                <Field
                                    label="Price (৳)"
                                    error={errorOf(
                                        `pricingByVehicle.${index}.price`,
                                    )}
                                >
                                    <input
                                        type="number"
                                        min={0}
                                        value={row.price}
                                        onChange={(e) => {
                                            const next = [
                                                ...data.pricingByVehicle,
                                            ];
                                            next[index] = {
                                                ...row,
                                                price: e.target.value,
                                            };
                                            setData('pricingByVehicle', next);
                                        }}
                                        className={`${inputClass} w-40`}
                                    />
                                </Field>
                            </div>
                            <div className="grid gap-4 xl:grid-cols-2">
                                <LocalizedPair
                                    label="Label"
                                    value={row.label}
                                    onChange={(value) => {
                                        const next = [...data.pricingByVehicle];
                                        next[index] = { ...row, label: value };
                                        setData('pricingByVehicle', next);
                                    }}
                                    errors={[
                                        errorOf(
                                            `pricingByVehicle.${index}.label.bn`,
                                        ),
                                        errorOf(
                                            `pricingByVehicle.${index}.label.en`,
                                        ),
                                    ]}
                                />
                                <LocalizedPair
                                    label="Example vehicles"
                                    value={row.examples}
                                    onChange={(value) => {
                                        const next = [...data.pricingByVehicle];
                                        next[index] = {
                                            ...row,
                                            examples: value,
                                        };
                                        setData('pricingByVehicle', next);
                                    }}
                                    errors={[
                                        errorOf(
                                            `pricingByVehicle.${index}.examples.bn`,
                                        ),
                                        errorOf(
                                            `pricingByVehicle.${index}.examples.en`,
                                        ),
                                    ]}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="Process steps">
                <div className="space-y-4">
                    {data.processSteps.map((step, index) => (
                        <div
                            key={index}
                            className="space-y-3 border border-line bg-mist/30 p-4"
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-ink">
                                    Step {index + 1}
                                </h3>
                                <RemoveButton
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
                            <LocalizedPair
                                label="Title"
                                value={step.title}
                                onChange={(value) => {
                                    const next = [...data.processSteps];
                                    next[index] = { ...step, title: value };
                                    setData('processSteps', next);
                                }}
                                errors={[
                                    errorOf(`processSteps.${index}.title.bn`),
                                    errorOf(`processSteps.${index}.title.en`),
                                ]}
                            />
                            <LocalizedPair
                                label="Text"
                                value={step.text}
                                onChange={(value) => {
                                    const next = [...data.processSteps];
                                    next[index] = { ...step, text: value };
                                    setData('processSteps', next);
                                }}
                                errors={[
                                    errorOf(`processSteps.${index}.text.bn`),
                                    errorOf(`processSteps.${index}.text.en`),
                                ]}
                                multiline
                            />
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() =>
                            setData('processSteps', [
                                ...data.processSteps,
                                { title: empty(), text: empty() },
                            ])
                        }
                        className="cursor-pointer text-xs font-semibold text-brand hover:text-ink"
                    >
                        + Add step
                    </button>
                </div>
            </Section>

            <div className="grid gap-6 xl:grid-cols-2">
                <Section
                    title="Brands used"
                    description="Comma or newline separated (for example: Mobil 1, Shell Helix)."
                >
                    <Field error={errorOf('brands')}>
                        <textarea
                            rows={4}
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
                            className={inputClass}
                        />
                    </Field>
                </Section>

                <Section title="Warranty policy">
                    <LocalizedPair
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
                    <LocalizedListField
                        label="Points"
                        items={data.warrantyPolicy.points}
                        onChange={(items) =>
                            setData('warrantyPolicy', {
                                ...data.warrantyPolicy,
                                points: items,
                            })
                        }
                        addLabel="Add point"
                        error={errorOf('warrantyPolicy.points')}
                    />
                </Section>
            </div>

            <Section title="FAQs">
                <div className="space-y-4">
                    {data.faqs.map((faq, index) => (
                        <div
                            key={index}
                            className="space-y-3 border border-line bg-mist/30 p-4"
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-ink">
                                    FAQ {index + 1}
                                </h3>
                                <RemoveButton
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
                            <LocalizedPair
                                label="Question"
                                value={faq.q}
                                onChange={(value) => {
                                    const next = [...data.faqs];
                                    next[index] = { ...faq, q: value };
                                    setData('faqs', next);
                                }}
                                errors={[
                                    errorOf(`faqs.${index}.q.bn`),
                                    errorOf(`faqs.${index}.q.en`),
                                ]}
                            />
                            <LocalizedPair
                                label="Answer"
                                value={faq.a}
                                onChange={(value) => {
                                    const next = [...data.faqs];
                                    next[index] = { ...faq, a: value };
                                    setData('faqs', next);
                                }}
                                errors={[
                                    errorOf(`faqs.${index}.a.bn`),
                                    errorOf(`faqs.${index}.a.en`),
                                ]}
                                multiline
                            />
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() =>
                            setData('faqs', [
                                ...data.faqs,
                                { q: empty(), a: empty() },
                            ])
                        }
                        className="cursor-pointer text-xs font-semibold text-brand hover:text-ink"
                    >
                        + Add FAQ
                    </button>
                </div>
            </Section>

            <Section title="Customer reviews">
                <div className="space-y-4">
                    {data.reviews.length === 0 ? (
                        <p className="border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
                            No reviews yet.
                        </p>
                    ) : null}
                    {data.reviews.map((review, index) => (
                        <div
                            key={index}
                            className="space-y-4 border border-line bg-mist/30 p-4"
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-ink">
                                    Review {index + 1}
                                </h3>
                                <RemoveButton
                                    onClick={() =>
                                        setData(
                                            'reviews',
                                            data.reviews.filter(
                                                (_, i) => i !== index,
                                            ),
                                        )
                                    }
                                />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <LocalizedPair
                                    label="Reviewer name"
                                    value={review.name}
                                    onChange={(value) => {
                                        const next = [...data.reviews];
                                        next[index] = {
                                            ...review,
                                            name: value,
                                        };
                                        setData('reviews', next);
                                    }}
                                    errors={[
                                        errorOf(`reviews.${index}.name.bn`),
                                        errorOf(`reviews.${index}.name.en`),
                                    ]}
                                />
                                <LocalizedPair
                                    label="Car"
                                    value={review.car}
                                    onChange={(value) => {
                                        const next = [...data.reviews];
                                        next[index] = { ...review, car: value };
                                        setData('reviews', next);
                                    }}
                                    errors={[
                                        errorOf(`reviews.${index}.car.bn`),
                                        errorOf(`reviews.${index}.car.en`),
                                    ]}
                                />
                            </div>
                            <Field
                                label="Rating (1–5)"
                                error={errorOf(`reviews.${index}.rating`)}
                            >
                                <select
                                    value={review.rating}
                                    onChange={(e) => {
                                        const next = [...data.reviews];
                                        next[index] = {
                                            ...review,
                                            rating: e.target.value,
                                        };
                                        setData('reviews', next);
                                    }}
                                    className={`${inputClass} w-40`}
                                >
                                    {[5, 4, 3, 2, 1].map((value) => (
                                        <option
                                            key={value}
                                            value={String(value)}
                                        >
                                            {value} star{value > 1 ? 's' : ''}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <LocalizedPair
                                label="Comment"
                                value={review.comment}
                                onChange={(value) => {
                                    const next = [...data.reviews];
                                    next[index] = { ...review, comment: value };
                                    setData('reviews', next);
                                }}
                                errors={[
                                    errorOf(`reviews.${index}.comment.bn`),
                                    errorOf(`reviews.${index}.comment.en`),
                                ]}
                                multiline
                            />
                        </div>
                    ))}
                    <button
                        type="button"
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
                        className="cursor-pointer text-xs font-semibold text-brand hover:text-ink"
                    >
                        + Add review
                    </button>
                </div>
            </Section>

            <Section title="Related services">
                <div className="grid max-h-60 gap-1 overflow-y-auto border border-line p-2 sm:grid-cols-2">
                    {serviceOptions.map((option) => (
                        <label
                            key={option.slug}
                            className={`flex items-center gap-2.5 px-2 py-1.5 text-sm ${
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
                                        data.relatedSlugs.includes(option.slug)
                                            ? data.relatedSlugs.filter(
                                                  (item) =>
                                                      item !== option.slug,
                                              )
                                            : [
                                                  ...data.relatedSlugs,
                                                  option.slug,
                                              ],
                                    )
                                }
                                className="h-4 w-4 accent-brand"
                            />
                            <span className="truncate">{option.title.en}</span>
                        </label>
                    ))}
                </div>
                {errorOf('relatedSlugs') ? (
                    <p className="mt-1 text-xs text-red-600">
                        {errorOf('relatedSlugs')}
                    </p>
                ) : null}
            </Section>

            <Section title="SEO">
                <div className="grid gap-5 xl:grid-cols-2">
                    <LocalizedPair
                        label="Meta title"
                        value={data.metaTitle}
                        onChange={(value) => setData('metaTitle', value)}
                        errors={[
                            errorOf('metaTitle.bn'),
                            errorOf('metaTitle.en'),
                        ]}
                    />
                    <LocalizedPair
                        label="Meta description"
                        value={data.metaDescription}
                        onChange={(value) => setData('metaDescription', value)}
                        errors={[
                            errorOf('metaDescription.bn'),
                            errorOf('metaDescription.en'),
                        ]}
                        multiline
                    />
                </div>
            </Section>

            <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-end gap-3 border border-line bg-white/95 px-5 py-3 shadow-[0_-10px_30px_-20px_rgba(14,16,19,0.35)] backdrop-blur">
                {form.hasErrors ? (
                    <p className="mr-auto text-xs font-semibold text-red-600">
                        Please fix the highlighted fields before saving.
                    </p>
                ) : null}
                <Link href={cancelUrl} className={btnSecondary}>
                    Cancel
                </Link>
                <button
                    type="submit"
                    disabled={form.processing}
                    className={btnPrimary}
                >
                    {form.processing
                        ? 'Saving…'
                        : service
                          ? 'Update service'
                          : 'Create service'}
                </button>
            </div>
        </form>
    );
}
