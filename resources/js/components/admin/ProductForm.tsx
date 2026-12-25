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

type ImageItem = { src: string; alt: Localized };
type SpecItem = { label: Localized; value: Localized };
type ReviewItem = {
    name: Localized;
    car: Localized;
    rating: number;
    date: string;
    comment: Localized;
};
type Policy = { title: Localized; points: Localized[] };
type Fulfillment = {
    delivery: { charge: number; eta: Localized; note: Localized };
    fitting: { charge: number; time: Localized; note: Localized };
};

export type AdminProduct = {
    id: number;
    slug: string;
    sku: string;
    categoryId: number;
    brandId: number;
    name: Localized;
    price: number;
    discountPrice: number | null;
    vatNote: Localized;
    stockStatus: string;
    stockCount: number;
    shortDescription: Localized;
    images: ImageItem[];
    highlights: Localized[];
    description: Localized[];
    specs: SpecItem[];
    warranty: Policy;
    returns: Policy;
    fulfillment: Fulfillment;
    ratingAverage: number;
    ratingCount: number;
    reviews: ReviewItem[];
    relatedSlugs: string[];
    frequentlyBought: string[];
    metaTitle: Localized;
    metaDescription: Localized;
    fitmentAvailable: boolean;
    soldCount: number;
    isActive: boolean;
};

type ProductFormData = {
    slug: string;
    sku: string;
    categoryId: string;
    brandId: string;
    name: Localized;
    price: string;
    discountPrice: string;
    vatNote: Localized;
    stockStatus: string;
    stockCount: string;
    shortDescription: Localized;
    images: ImageItem[];
    highlights: Localized[];
    description: Localized[];
    specs: SpecItem[];
    warranty: Policy;
    returns: Policy;
    fulfillment: {
        delivery: { charge: string; eta: Localized; note: Localized };
        fitting: { charge: string; time: Localized; note: Localized };
    };
    ratingAverage: string;
    ratingCount: string;
    reviews: {
        name: Localized;
        car: Localized;
        rating: string;
        date: string;
        comment: Localized;
    }[];
    relatedSlugs: string[];
    frequentlyBought: string[];
    metaTitle: Localized;
    metaDescription: Localized;
    fitmentAvailable: boolean;
    soldCount: string;
    isActive: boolean;
};

type Option = { id: number; name: Localized };
type BrandOption = { id: number; name: string };
type ProductOption = { slug: string; name: Localized; isCurrent: boolean };

const empty = (): Localized => ({ bn: '', en: '' });

function blankData(
    categories: Option[],
    brands: BrandOption[],
): ProductFormData {
    return {
        slug: '',
        sku: '',
        categoryId: categories[0] ? String(categories[0].id) : '',
        brandId: brands[0] ? String(brands[0].id) : '',
        name: empty(),
        price: '',
        discountPrice: '',
        vatNote: {
            bn: 'মূল্য VAT অন্তর্ভুক্ত',
            en: 'Price includes VAT',
        },
        stockStatus: 'in_stock',
        stockCount: '0',
        shortDescription: empty(),
        images: [{ src: '', alt: empty() }],
        highlights: [empty()],
        description: [empty()],
        specs: [{ label: empty(), value: empty() }],
        warranty: { title: empty(), points: [empty()] },
        returns: { title: empty(), points: [empty()] },
        fulfillment: {
            delivery: { charge: '60', eta: empty(), note: empty() },
            fitting: { charge: '0', time: empty(), note: empty() },
        },
        ratingAverage: '0',
        ratingCount: '0',
        reviews: [],
        relatedSlugs: [],
        frequentlyBought: [],
        metaTitle: empty(),
        metaDescription: empty(),
        fitmentAvailable: true,
        soldCount: '0',
        isActive: true,
    };
}

function fromProduct(product: AdminProduct): ProductFormData {
    return {
        slug: product.slug,
        sku: product.sku,
        categoryId: String(product.categoryId),
        brandId: String(product.brandId),
        name: product.name,
        price: String(product.price),
        discountPrice:
            product.discountPrice === null ? '' : String(product.discountPrice),
        vatNote: product.vatNote,
        stockStatus: product.stockStatus,
        stockCount: String(product.stockCount),
        shortDescription: product.shortDescription,
        images: product.images.map((image) => ({
            src: image.src,
            alt: { ...image.alt },
        })),
        highlights: product.highlights.map((item) => ({ ...item })),
        description: product.description.map((item) => ({ ...item })),
        specs: product.specs.map((spec) => ({
            label: { ...spec.label },
            value: { ...spec.value },
        })),
        warranty: {
            title: { ...product.warranty.title },
            points: product.warranty.points.map((point) => ({ ...point })),
        },
        returns: {
            title: { ...product.returns.title },
            points: product.returns.points.map((point) => ({ ...point })),
        },
        fulfillment: {
            delivery: {
                charge: String(product.fulfillment.delivery.charge),
                eta: { ...product.fulfillment.delivery.eta },
                note: { ...product.fulfillment.delivery.note },
            },
            fitting: {
                charge: String(product.fulfillment.fitting.charge),
                time: { ...product.fulfillment.fitting.time },
                note: { ...product.fulfillment.fitting.note },
            },
        },
        ratingAverage: String(product.ratingAverage),
        ratingCount: String(product.ratingCount),
        reviews: product.reviews.map((review) => ({
            name: { ...review.name },
            car: { ...review.car },
            rating: String(review.rating),
            date: review.date,
            comment: { ...review.comment },
        })),
        relatedSlugs: [...product.relatedSlugs],
        frequentlyBought: [...product.frequentlyBought],
        metaTitle: { ...product.metaTitle },
        metaDescription: { ...product.metaDescription },
        fitmentAvailable: product.fitmentAvailable,
        soldCount: String(product.soldCount),
        isActive: product.isActive,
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

export function ProductForm({
    product,
    categories,
    brands,
    productOptions,
    storeUrl,
    updateUrl,
    cancelUrl,
}: {
    product: AdminProduct | null;
    categories: Option[];
    brands: BrandOption[];
    productOptions: ProductOption[];
    storeUrl: string;
    updateUrl?: string;
    cancelUrl: string;
}) {
    const form = useForm<ProductFormData>(
        product ? fromProduct(product) : blankData(categories, brands),
    );
    const { data, setData } = form;
    const errorOf = (key: string): string | undefined =>
        (form.errors as Record<string, string | undefined>)[key];

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (product && updateUrl) {
            form.put(updateUrl);
        } else {
            form.post(storeUrl);
        }
    };

    const toggleInList = (
        key: 'relatedSlugs' | 'frequentlyBought',
        slug: string,
    ) => {
        const current = data[key];
        setData(
            key,
            current.includes(slug)
                ? current.filter((item) => item !== slug)
                : [...current, slug],
        );
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <Section
                title="Basic information"
                description="Identity, pricing and stock settings shown on the shop."
            >
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <Field
                        label="Slug"
                        htmlFor="product-slug"
                        required
                        error={errorOf('slug')}
                    >
                        <input
                            id="product-slug"
                            type="text"
                            value={data.slug}
                            onChange={(e) => setData('slug', e.target.value)}
                            placeholder="mobil-1-5w30-engine-oil-4l"
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="SKU / Part number"
                        htmlFor="product-sku"
                        required
                        error={errorOf('sku')}
                    >
                        <input
                            id="product-sku"
                            type="text"
                            value={data.sku}
                            onChange={(e) => setData('sku', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Stock status"
                        htmlFor="product-stock-status"
                        required
                        error={errorOf('stockStatus')}
                    >
                        <select
                            id="product-stock-status"
                            value={data.stockStatus}
                            onChange={(e) =>
                                setData('stockStatus', e.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="in_stock">In stock</option>
                            <option value="low_stock">Low stock</option>
                            <option value="out_of_stock">Out of stock</option>
                        </select>
                    </Field>
                    <Field
                        label="Category"
                        htmlFor="product-category"
                        required
                        error={errorOf('categoryId')}
                    >
                        <select
                            id="product-category"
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
                    <Field
                        label="Brand"
                        htmlFor="product-brand"
                        required
                        error={errorOf('brandId')}
                    >
                        <select
                            id="product-brand"
                            value={data.brandId}
                            onChange={(e) => setData('brandId', e.target.value)}
                            className={inputClass}
                        >
                            <option value="">Select brand</option>
                            {brands.map((brand) => (
                                <option key={brand.id} value={brand.id}>
                                    {brand.name}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field
                        label="Stock quantity"
                        htmlFor="product-stock-count"
                        required
                        error={errorOf('stockCount')}
                    >
                        <input
                            id="product-stock-count"
                            type="number"
                            min={0}
                            value={data.stockCount}
                            onChange={(e) =>
                                setData('stockCount', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Regular price (৳)"
                        htmlFor="product-price"
                        required
                        error={errorOf('price')}
                    >
                        <input
                            id="product-price"
                            type="number"
                            min={0}
                            value={data.price}
                            onChange={(e) => setData('price', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Discount price (৳)"
                        htmlFor="product-discount"
                        hint="Leave blank for no discount."
                        error={errorOf('discountPrice')}
                    >
                        <input
                            id="product-discount"
                            type="number"
                            min={0}
                            value={data.discountPrice}
                            onChange={(e) =>
                                setData('discountPrice', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Sold count"
                        htmlFor="product-sold"
                        error={errorOf('soldCount')}
                    >
                        <input
                            id="product-sold"
                            type="number"
                            min={0}
                            value={data.soldCount}
                            onChange={(e) =>
                                setData('soldCount', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Rating average"
                        htmlFor="product-rating-avg"
                        hint="0 – 5"
                        error={errorOf('ratingAverage')}
                    >
                        <input
                            id="product-rating-avg"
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
                    <Field
                        label="Rating count"
                        htmlFor="product-rating-count"
                        error={errorOf('ratingCount')}
                    >
                        <input
                            id="product-rating-count"
                            type="number"
                            min={0}
                            value={data.ratingCount}
                            onChange={(e) =>
                                setData('ratingCount', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <div className="flex flex-col justify-center gap-3 pt-1">
                        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
                            <input
                                type="checkbox"
                                checked={data.isActive}
                                onChange={(e) =>
                                    setData('isActive', e.target.checked)
                                }
                                className="h-4 w-4 cursor-pointer accent-brand"
                            />
                            Active — visible in the shop
                        </label>
                        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
                            <input
                                type="checkbox"
                                checked={data.fitmentAvailable}
                                onChange={(e) =>
                                    setData(
                                        'fitmentAvailable',
                                        e.target.checked,
                                    )
                                }
                                className="h-4 w-4 cursor-pointer accent-brand"
                            />
                            Workshop fitment available
                        </label>
                    </div>
                </div>

                <LocalizedPair
                    label="VAT note"
                    value={data.vatNote}
                    onChange={(value) => setData('vatNote', value)}
                    errors={[errorOf('vatNote.bn'), errorOf('vatNote.en')]}
                />
            </Section>

            <Section title="Name & descriptions">
                <LocalizedPair
                    label="Product name"
                    value={data.name}
                    onChange={(value) => setData('name', value)}
                    errors={[errorOf('name.bn'), errorOf('name.en')]}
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
                <LocalizedListField
                    label="Highlights"
                    items={data.highlights}
                    onChange={(items) => setData('highlights', items)}
                    addLabel="Add highlight"
                    error={errorOf('highlights')}
                />
                <LocalizedListField
                    label="Description paragraphs"
                    items={data.description}
                    onChange={(items) => setData('description', items)}
                    addLabel="Add paragraph"
                    multiline
                    error={errorOf('description')}
                />
            </Section>

            <Section
                title="Images"
                description="Use local paths (e.g. /images/products/...) or full URLs."
            >
                <div className="space-y-3">
                    {data.images.map((image, index) => (
                        <div
                            key={index}
                            className="grid gap-3 border border-line bg-mist/30 p-3 lg:grid-cols-[1.2fr_1fr_1fr_auto]"
                        >
                            <Field
                                label={`Image ${index + 1} URL / path`}
                                error={errorOf(`images.${index}.src`)}
                            >
                                <input
                                    type="text"
                                    value={image.src}
                                    onChange={(e) => {
                                        const next = [...data.images];
                                        next[index] = {
                                            ...image,
                                            src: e.target.value,
                                        };
                                        setData('images', next);
                                    }}
                                    className={inputClass}
                                />
                            </Field>
                            <Field
                                label="Alt (Bangla)"
                                error={errorOf(`images.${index}.alt.bn`)}
                            >
                                <input
                                    type="text"
                                    value={image.alt.bn}
                                    onChange={(e) => {
                                        const next = [...data.images];
                                        next[index] = {
                                            ...image,
                                            alt: {
                                                ...image.alt,
                                                bn: e.target.value,
                                            },
                                        };
                                        setData('images', next);
                                    }}
                                    className={inputClass}
                                />
                            </Field>
                            <Field
                                label="Alt (English)"
                                error={errorOf(`images.${index}.alt.en`)}
                            >
                                <input
                                    type="text"
                                    value={image.alt.en}
                                    onChange={(e) => {
                                        const next = [...data.images];
                                        next[index] = {
                                            ...image,
                                            alt: {
                                                ...image.alt,
                                                en: e.target.value,
                                            },
                                        };
                                        setData('images', next);
                                    }}
                                    className={inputClass}
                                />
                            </Field>
                            <div className="flex items-end">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData(
                                            'images',
                                            data.images.filter(
                                                (_, i) => i !== index,
                                            ),
                                        )
                                    }
                                    disabled={data.images.length <= 1}
                                    className="h-10 cursor-pointer border border-line px-3 text-xs font-semibold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() =>
                            setData('images', [
                                ...data.images,
                                { src: '', alt: empty() },
                            ])
                        }
                        className="cursor-pointer text-xs font-semibold text-brand hover:text-ink"
                    >
                        + Add image
                    </button>
                </div>
            </Section>

            <Section title="Specifications">
                <div className="space-y-3">
                    {data.specs.map((spec, index) => (
                        <div
                            key={index}
                            className="grid gap-3 border border-line bg-mist/30 p-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]"
                        >
                            <Field
                                label="Label (Bangla)"
                                error={errorOf(`specs.${index}.label.bn`)}
                            >
                                <input
                                    type="text"
                                    value={spec.label.bn}
                                    onChange={(e) => {
                                        const next = [...data.specs];
                                        next[index] = {
                                            ...spec,
                                            label: {
                                                ...spec.label,
                                                bn: e.target.value,
                                            },
                                        };
                                        setData('specs', next);
                                    }}
                                    className={inputClass}
                                />
                            </Field>
                            <Field
                                label="Label (English)"
                                error={errorOf(`specs.${index}.label.en`)}
                            >
                                <input
                                    type="text"
                                    value={spec.label.en}
                                    onChange={(e) => {
                                        const next = [...data.specs];
                                        next[index] = {
                                            ...spec,
                                            label: {
                                                ...spec.label,
                                                en: e.target.value,
                                            },
                                        };
                                        setData('specs', next);
                                    }}
                                    className={inputClass}
                                />
                            </Field>
                            <Field
                                label="Value (Bangla)"
                                error={errorOf(`specs.${index}.value.bn`)}
                            >
                                <input
                                    type="text"
                                    value={spec.value.bn}
                                    onChange={(e) => {
                                        const next = [...data.specs];
                                        next[index] = {
                                            ...spec,
                                            value: {
                                                ...spec.value,
                                                bn: e.target.value,
                                            },
                                        };
                                        setData('specs', next);
                                    }}
                                    className={inputClass}
                                />
                            </Field>
                            <Field
                                label="Value (English)"
                                error={errorOf(`specs.${index}.value.en`)}
                            >
                                <input
                                    type="text"
                                    value={spec.value.en}
                                    onChange={(e) => {
                                        const next = [...data.specs];
                                        next[index] = {
                                            ...spec,
                                            value: {
                                                ...spec.value,
                                                en: e.target.value,
                                            },
                                        };
                                        setData('specs', next);
                                    }}
                                    className={inputClass}
                                />
                            </Field>
                            <div className="flex items-end">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData(
                                            'specs',
                                            data.specs.filter(
                                                (_, i) => i !== index,
                                            ),
                                        )
                                    }
                                    disabled={data.specs.length <= 1}
                                    className="h-10 cursor-pointer border border-line px-3 text-xs font-semibold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() =>
                            setData('specs', [
                                ...data.specs,
                                { label: empty(), value: empty() },
                            ])
                        }
                        className="cursor-pointer text-xs font-semibold text-brand hover:text-ink"
                    >
                        + Add specification
                    </button>
                </div>
            </Section>

            <div className="grid gap-6 xl:grid-cols-2">
                <Section title="Warranty policy">
                    <LocalizedPair
                        label="Title"
                        value={data.warranty.title}
                        onChange={(value) =>
                            setData('warranty', {
                                ...data.warranty,
                                title: value,
                            })
                        }
                        errors={[
                            errorOf('warranty.title.bn'),
                            errorOf('warranty.title.en'),
                        ]}
                    />
                    <LocalizedListField
                        label="Points"
                        items={data.warranty.points}
                        onChange={(items) =>
                            setData('warranty', {
                                ...data.warranty,
                                points: items,
                            })
                        }
                        addLabel="Add point"
                        error={errorOf('warranty.points')}
                    />
                </Section>
                <Section title="Return policy">
                    <LocalizedPair
                        label="Title"
                        value={data.returns.title}
                        onChange={(value) =>
                            setData('returns', {
                                ...data.returns,
                                title: value,
                            })
                        }
                        errors={[
                            errorOf('returns.title.bn'),
                            errorOf('returns.title.en'),
                        ]}
                    />
                    <LocalizedListField
                        label="Points"
                        items={data.returns.points}
                        onChange={(items) =>
                            setData('returns', {
                                ...data.returns,
                                points: items,
                            })
                        }
                        addLabel="Add point"
                        error={errorOf('returns.points')}
                    />
                </Section>
            </div>

            <Section title="Fulfillment options">
                <div className="grid gap-6 xl:grid-cols-2">
                    {(
                        [
                            {
                                key: 'delivery',
                                title: 'Home delivery',
                                labelKey: 'eta',
                                label: 'ETA',
                            },
                            {
                                key: 'fitting',
                                title: 'Workshop fitting',
                                labelKey: 'time',
                                label: 'Fitting time',
                            },
                        ] as const
                    ).map((option) => {
                        const block = data.fulfillment[option.key];

                        return (
                            <div
                                key={option.key}
                                className="space-y-4 border border-line bg-mist/30 p-4"
                            >
                                <h3 className="text-sm font-semibold text-ink">
                                    {option.title}
                                </h3>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field
                                        label="Charge (৳)"
                                        error={errorOf(
                                            `fulfillment.${option.key}.charge`,
                                        )}
                                    >
                                        <input
                                            type="number"
                                            min={0}
                                            value={block.charge}
                                            onChange={(e) =>
                                                setData('fulfillment', {
                                                    ...data.fulfillment,
                                                    [option.key]: {
                                                        ...block,
                                                        charge: e.target.value,
                                                    },
                                                })
                                            }
                                            className={inputClass}
                                        />
                                    </Field>
                                    <div />
                                    <LocalizedPair
                                        label={option.label}
                                        value={
                                            option.key === 'delivery'
                                                ? data.fulfillment.delivery.eta
                                                : data.fulfillment.fitting.time
                                        }
                                        onChange={(value) =>
                                            setData('fulfillment', {
                                                ...data.fulfillment,
                                                [option.key]: {
                                                    ...block,
                                                    [option.labelKey]: value,
                                                },
                                            })
                                        }
                                        errors={[
                                            errorOf(
                                                `fulfillment.${option.key}.${option.labelKey}.bn`,
                                            ),
                                            errorOf(
                                                `fulfillment.${option.key}.${option.labelKey}.en`,
                                            ),
                                        ]}
                                    />
                                    <LocalizedPair
                                        label="Note"
                                        value={block.note}
                                        onChange={(value) =>
                                            setData('fulfillment', {
                                                ...data.fulfillment,
                                                [option.key]: {
                                                    ...block,
                                                    note: value,
                                                },
                                            })
                                        }
                                        errors={[
                                            errorOf(
                                                `fulfillment.${option.key}.note.bn`,
                                            ),
                                            errorOf(
                                                `fulfillment.${option.key}.note.en`,
                                            ),
                                        ]}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Section>

            <Section title="Customer reviews">
                <div className="space-y-4">
                    {data.reviews.length === 0 ? (
                        <p className="border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
                            No reviews yet. Add reviews to show them on the
                            product page.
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
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData(
                                            'reviews',
                                            data.reviews.filter(
                                                (_, i) => i !== index,
                                            ),
                                        )
                                    }
                                    className="cursor-pointer text-xs font-semibold text-red-600 hover:text-red-800"
                                >
                                    Remove
                                </button>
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
                            <div className="grid gap-4 sm:grid-cols-2">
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
                                        className={inputClass}
                                    >
                                        {[5, 4, 3, 2, 1].map((value) => (
                                            <option
                                                key={value}
                                                value={String(value)}
                                            >
                                                {value} star
                                                {value > 1 ? 's' : ''}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                                <Field
                                    label="Date"
                                    error={errorOf(`reviews.${index}.date`)}
                                >
                                    <input
                                        type="date"
                                        value={review.date}
                                        onChange={(e) => {
                                            const next = [...data.reviews];
                                            next[index] = {
                                                ...review,
                                                date: e.target.value,
                                            };
                                            setData('reviews', next);
                                        }}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>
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
                                    date: '',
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

            <Section title="Related products & bundles">
                <div className="grid gap-6 xl:grid-cols-2">
                    {(
                        [
                            {
                                key: 'relatedSlugs',
                                title: 'Related products',
                                hint: 'Shown under “Related spare parts”.',
                            },
                            {
                                key: 'frequentlyBought',
                                title: 'Frequently bought together',
                                hint: 'Shown in the bundle section.',
                            },
                        ] as const
                    ).map((group) => (
                        <div key={group.key}>
                            <h3 className="text-sm font-semibold text-ink">
                                {group.title}
                            </h3>
                            <p className="mt-0.5 text-xs text-muted">
                                {group.hint}
                            </p>
                            <div className="mt-3 grid max-h-56 gap-1 overflow-y-auto border border-line p-2">
                                {productOptions.length === 0 ? (
                                    <p className="p-2 text-xs text-muted">
                                        No other products.
                                    </p>
                                ) : null}
                                {productOptions.map((option) => (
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
                                            checked={data[group.key].includes(
                                                option.slug,
                                            )}
                                            onChange={() =>
                                                toggleInList(
                                                    group.key,
                                                    option.slug,
                                                )
                                            }
                                            className="h-4 w-4 accent-brand"
                                        />
                                        <span className="truncate">
                                            {option.name.en}
                                        </span>
                                    </label>
                                ))}
                            </div>
                            {errorOf(group.key) ? (
                                <p className="mt-1 text-xs text-red-600">
                                    {errorOf(group.key)}
                                </p>
                            ) : null}
                        </div>
                    ))}
                </div>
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
                        : product
                          ? 'Update product'
                          : 'Create product'}
                </button>
            </div>
        </form>
    );
}
