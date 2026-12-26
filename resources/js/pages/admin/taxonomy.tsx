import { Head, router, useForm } from '@inertiajs/react';
import {
    useState,
    type FormEvent,
    type KeyboardEvent,
    type ReactNode,
} from 'react';
import { AwardIcon, CartIcon, WrenchIcon } from '@/components/icons';
import {
    AdminPageHeader,
    Badge,
    btnPrimary,
    btnSecondary,
    cardClass,
    DeleteButton,
    Field,
    inputClass,
    LocalizedPair,
} from '@/components/admin/AdminUi';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Localized } from '@/lib/adminTypes';
import {
    destroy as brandDestroy,
    store as brandStore,
    update as brandUpdate,
} from '@/routes/admin/brands';
import {
    destroy as categoryDestroy,
    store as categoryStore,
    update as categoryUpdate,
} from '@/routes/admin/categories';

type CategoryRow = {
    id: number;
    type: 'product' | 'service';
    slug: string;
    name: Localized;
    sortOrder: number;
    usageCount: number;
};

type BrandRow = {
    id: number;
    slug: string;
    name: string;
    usageCount: number;
};

type Props = {
    categories: CategoryRow[];
    brands: BrandRow[];
};

type TabKey = 'products' | 'services' | 'brands';

function CategoryPanel({
    type,
    title,
    description,
    icon: Icon,
    categories,
}: {
    type: CategoryRow['type'];
    title: string;
    description: string;
    icon: typeof CartIcon;
    categories: CategoryRow[];
}) {
    const { can } = useAdminPermissions();
    const createForm = useForm({
        type,
        slug: '',
        name: { bn: '', en: '' },
        sortOrder: '0',
    });
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editValues, setEditValues] = useState<{
        type: CategoryRow['type'];
        slug: string;
        name: Localized;
        sortOrder: string;
    } | null>(null);
    const [editErrors, setEditErrors] = useState<Record<string, string>>({});

    const createErrors = createForm.errors as Record<
        string,
        string | undefined
    >;

    const submitCreate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        createForm.post(categoryStore().url, {
            preserveScroll: true,
            onSuccess: () => createForm.reset('slug', 'name'),
        });
    };

    const startEdit = (category: CategoryRow) => {
        setEditingId(category.id);
        setEditErrors({});
        setEditValues({
            type: category.type,
            slug: category.slug,
            name: { ...category.name },
            sortOrder: String(category.sortOrder),
        });
    };

    const submitEdit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (editingId === null || !editValues) {
            return;
        }

        router.put(categoryUpdate(editingId).url, editValues, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingId(null);
                setEditValues(null);
            },
            onError: (errors) =>
                setEditErrors(errors as Record<string, string>),
        });
    };

    return (
        <section className={cardClass}>
            <div className="flex items-start gap-3 border-b border-line px-5 py-4">
                <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center border border-brand/25 bg-brand-soft text-brand"
                    aria-hidden="true"
                >
                    <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="headline text-xl text-ink">{title}</h2>
                        <Badge tone="slate">{categories.length}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted">{description}</p>
                </div>
            </div>

            <div className="grid gap-0 xl:grid-cols-[340px_minmax(0,1fr)]">
                <div className="border-b border-line bg-mist/30 p-5 xl:border-r xl:border-b-0">
                    {can('taxonomy.create') ? (
                        <form onSubmit={submitCreate} className="space-y-4">
                            <p className="text-sm font-semibold tracking-[0.06em] text-muted uppercase">
                                Add {type} category
                            </p>
                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                                <Field label="Slug" error={createErrors.slug}>
                                    <input
                                        type="text"
                                        value={createForm.data.slug}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'slug',
                                                e.target.value,
                                            )
                                        }
                                        placeholder={
                                            type === 'product'
                                                ? 'engine-oil'
                                                : 'oil-change'
                                        }
                                        className={inputClass}
                                    />
                                </Field>
                                <Field
                                    label="Sort order"
                                    error={createErrors.sortOrder}
                                >
                                    <input
                                        type="number"
                                        min={0}
                                        value={createForm.data.sortOrder}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'sortOrder',
                                                e.target.value,
                                            )
                                        }
                                        className={inputClass}
                                    />
                                </Field>
                            </div>
                            <LocalizedPair
                                label="Category name"
                                value={createForm.data.name}
                                onChange={(value) =>
                                    createForm.setData('name', value)
                                }
                                errors={[
                                    createErrors.name ??
                                        createErrors['name.bn'],
                                    createErrors.name ??
                                        createErrors['name.en'],
                                ]}
                            />
                            <button
                                type="submit"
                                disabled={createForm.processing}
                                className={btnPrimary}
                            >
                                {createForm.processing
                                    ? 'Adding…'
                                    : `Add ${type} category`}
                            </button>
                        </form>
                    ) : (
                        <p className="text-sm text-muted">
                            You do not have permission to add categories.
                        </p>
                    )}
                </div>

                <div className="p-5">
                    {categories.length === 0 ? (
                        <p className="border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
                            No {type} categories yet.
                        </p>
                    ) : null}

                    <div className="space-y-2">
                        {categories.map((category) => {
                            if (editingId === category.id && editValues) {
                                return (
                                    <form
                                        key={category.id}
                                        onSubmit={submitEdit}
                                        className="space-y-3 border border-brand/40 bg-brand-soft/30 p-4"
                                    >
                                        <div className="grid gap-3 sm:grid-cols-3">
                                            <Field
                                                label="Type"
                                                error={editErrors.type}
                                            >
                                                <select
                                                    value={editValues.type}
                                                    onChange={(e) =>
                                                        setEditValues({
                                                            ...editValues,
                                                            type: e.target
                                                                .value as CategoryRow['type'],
                                                        })
                                                    }
                                                    className={inputClass}
                                                >
                                                    <option value="product">
                                                        Product
                                                    </option>
                                                    <option value="service">
                                                        Service
                                                    </option>
                                                </select>
                                            </Field>
                                            <Field
                                                label="Slug"
                                                error={editErrors.slug}
                                            >
                                                <input
                                                    type="text"
                                                    value={editValues.slug}
                                                    onChange={(e) =>
                                                        setEditValues({
                                                            ...editValues,
                                                            slug: e.target
                                                                .value,
                                                        })
                                                    }
                                                    className={inputClass}
                                                />
                                            </Field>
                                            <Field
                                                label="Sort order"
                                                error={editErrors.sortOrder}
                                            >
                                                <input
                                                    type="number"
                                                    min={0}
                                                    value={editValues.sortOrder}
                                                    onChange={(e) =>
                                                        setEditValues({
                                                            ...editValues,
                                                            sortOrder:
                                                                e.target.value,
                                                        })
                                                    }
                                                    className={inputClass}
                                                />
                                            </Field>
                                        </div>
                                        <LocalizedPair
                                            label="Category name"
                                            value={editValues.name}
                                            onChange={(value) =>
                                                setEditValues({
                                                    ...editValues,
                                                    name: value,
                                                })
                                            }
                                            errors={[
                                                editErrors.name ??
                                                    editErrors['name.bn'],
                                                editErrors.name ??
                                                    editErrors['name.en'],
                                            ]}
                                        />
                                        <div className="flex gap-2">
                                            <button
                                                type="submit"
                                                className={btnPrimary}
                                            >
                                                Save
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingId(null);
                                                    setEditValues(null);
                                                }}
                                                className={btnSecondary}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                );
                            }

                            const primaryName =
                                category.name.en ||
                                category.name.bn ||
                                category.slug;
                            const showBanglaName =
                                Boolean(category.name.en) &&
                                Boolean(category.name.bn);

                            return (
                                <div
                                    key={category.id}
                                    className="border border-line bg-white px-4 py-3"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-ink">
                                                {primaryName}
                                                <span className="ml-2 font-mono text-sm font-normal text-muted">
                                                    /{category.slug}
                                                </span>
                                            </p>
                                            <p className="mt-1 text-sm text-muted">
                                                {showBanglaName
                                                    ? `${category.name.bn} · `
                                                    : ''}
                                                Sort {category.sortOrder}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Badge
                                                tone={
                                                    category.usageCount > 0
                                                        ? 'blue'
                                                        : 'slate'
                                                }
                                            >
                                                {category.usageCount} used
                                            </Badge>
                                            {can('taxonomy.update') ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        startEdit(category)
                                                    }
                                                    className="cursor-pointer text-sm font-semibold text-brand hover:text-ink"
                                                >
                                                    Edit
                                                </button>
                                            ) : null}
                                            {can('taxonomy.delete') ? (
                                                <DeleteButton
                                                    url={
                                                        categoryDestroy(
                                                            category.id,
                                                        ).url
                                                    }
                                                    title="Delete this category?"
                                                    description={
                                                        category.usageCount > 0
                                                            ? 'This category is currently in use and cannot be deleted.'
                                                            : `“${primaryName}” will be removed.`
                                                    }
                                                />
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}

function BrandsPanel({ brands }: { brands: BrandRow[] }) {
    const { can } = useAdminPermissions();
    const createForm = useForm({ slug: '', name: '' });
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editValues, setEditValues] = useState({ slug: '', name: '' });
    const [editErrors, setEditErrors] = useState<Record<string, string>>({});

    const submitCreate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        createForm.post(brandStore().url, {
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    };

    const submitEdit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (editingId === null) {
            return;
        }

        router.put(brandUpdate(editingId).url, editValues, {
            preserveScroll: true,
            onSuccess: () => setEditingId(null),
            onError: (errors) =>
                setEditErrors(errors as Record<string, string>),
        });
    };

    return (
        <section className={cardClass}>
            <div className="flex items-start gap-3 border-b border-line px-5 py-4">
                <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center border border-brand/25 bg-brand-soft text-brand"
                    aria-hidden="true"
                >
                    <AwardIcon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="headline text-xl text-ink">Brands</h2>
                        <Badge tone="slate">{brands.length}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                        Brands available for shop products.
                    </p>
                </div>
            </div>

            <div className="grid gap-0 xl:grid-cols-[340px_minmax(0,1fr)]">
                <div className="border-b border-line bg-mist/30 p-5 xl:border-r xl:border-b-0">
                    {can('taxonomy.create') ? (
                        <form onSubmit={submitCreate} className="space-y-4">
                            <p className="text-sm font-semibold tracking-[0.06em] text-muted uppercase">
                                Add brand
                            </p>
                            <Field
                                label="Brand name"
                                error={createForm.errors.name}
                            >
                                <input
                                    type="text"
                                    value={createForm.data.name}
                                    onChange={(e) =>
                                        createForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Mobil 1"
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Slug" error={createForm.errors.slug}>
                                <input
                                    type="text"
                                    value={createForm.data.slug}
                                    onChange={(e) =>
                                        createForm.setData(
                                            'slug',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="mobil-1"
                                    className={inputClass}
                                />
                            </Field>
                            <button
                                type="submit"
                                disabled={createForm.processing}
                                className={btnPrimary}
                            >
                                {createForm.processing
                                    ? 'Adding…'
                                    : 'Add brand'}
                            </button>
                        </form>
                    ) : (
                        <p className="text-sm text-muted">
                            You do not have permission to add brands.
                        </p>
                    )}
                </div>

                <div className="p-5">
                    {brands.length === 0 ? (
                        <p className="border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
                            No brands yet.
                        </p>
                    ) : null}

                    <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                        {brands.map((brand) =>
                            editingId === brand.id ? (
                                <form
                                    key={brand.id}
                                    onSubmit={submitEdit}
                                    className="space-y-3 border border-brand/40 bg-brand-soft/30 p-4"
                                >
                                    <Field
                                        label="Brand name"
                                        error={editErrors.name}
                                    >
                                        <input
                                            type="text"
                                            value={editValues.name}
                                            onChange={(e) =>
                                                setEditValues({
                                                    ...editValues,
                                                    name: e.target.value,
                                                })
                                            }
                                            className={inputClass}
                                        />
                                    </Field>
                                    <Field label="Slug" error={editErrors.slug}>
                                        <input
                                            type="text"
                                            value={editValues.slug}
                                            onChange={(e) =>
                                                setEditValues({
                                                    ...editValues,
                                                    slug: e.target.value,
                                                })
                                            }
                                            className={inputClass}
                                        />
                                    </Field>
                                    <div className="flex gap-2">
                                        <button
                                            type="submit"
                                            className={btnPrimary}
                                        >
                                            Save
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setEditingId(null)}
                                            className={btnSecondary}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div
                                    key={brand.id}
                                    className="border border-line bg-white p-4"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-ink">
                                                {brand.name}
                                            </p>
                                            <p className="font-mono text-sm text-muted">
                                                /{brand.slug}
                                            </p>
                                        </div>
                                        <Badge
                                            tone={
                                                brand.usageCount > 0
                                                    ? 'blue'
                                                    : 'slate'
                                            }
                                        >
                                            {brand.usageCount}{' '}
                                            {brand.usageCount === 1
                                                ? 'product'
                                                : 'products'}
                                        </Badge>
                                    </div>
                                    <div className="mt-3 flex items-center gap-3 border-t border-line pt-3">
                                        {can('taxonomy.update') ? (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingId(brand.id);
                                                    setEditErrors({});
                                                    setEditValues({
                                                        slug: brand.slug,
                                                        name: brand.name,
                                                    });
                                                }}
                                                className="cursor-pointer text-sm font-semibold text-brand hover:text-ink"
                                            >
                                                Edit
                                            </button>
                                        ) : null}
                                        {can('taxonomy.delete') ? (
                                            <DeleteButton
                                                url={brandDestroy(brand.id).url}
                                                title="Delete this brand?"
                                                description={
                                                    brand.usageCount > 0
                                                        ? 'This brand is currently in use and cannot be deleted.'
                                                        : `“${brand.name}” will be removed.`
                                                }
                                            />
                                        ) : null}
                                    </div>
                                </div>
                            ),
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

function Taxonomy({ categories, brands }: Props) {
    const productCategories = categories.filter(
        (category) => category.type === 'product',
    );
    const serviceCategories = categories.filter(
        (category) => category.type === 'service',
    );
    const [activeTab, setActiveTab] = useState<TabKey>('products');

    const tabs: {
        key: TabKey;
        label: string;
        icon: typeof CartIcon;
        count: number;
    }[] = [
        {
            key: 'products',
            label: 'Product categories',
            icon: CartIcon,
            count: productCategories.length,
        },
        {
            key: 'services',
            label: 'Service categories',
            icon: WrenchIcon,
            count: serviceCategories.length,
        },
        {
            key: 'brands',
            label: 'Brands',
            icon: AwardIcon,
            count: brands.length,
        },
    ];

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
                document.getElementById(`taxonomy-tab-${nextKey}`)?.focus();
            });
        }
    };

    return (
        <>
            <Head title="Catalog Setup — Admin" />
            <AdminPageHeader
                eyebrow="Catalog"
                title="Catalog setup"
                description="Manage product and service categories plus product brands."
            />

            <div className="space-y-4">
                <div className="sticky top-0 z-30 border border-line bg-white shadow-[0_10px_25px_-24px_rgba(14,16,19,0.45)]">
                    <div
                        role="tablist"
                        aria-label="Catalog setup sections"
                        className="flex min-w-0 items-center gap-1 overflow-x-auto px-3 py-2.5"
                    >
                        {tabs.map((tab, index) => {
                            const active = activeTab === tab.key;
                            const Icon = tab.icon;

                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    id={`taxonomy-tab-${tab.key}`}
                                    role="tab"
                                    aria-selected={active}
                                    aria-controls={`taxonomy-panel-${tab.key}`}
                                    tabIndex={active ? 0 : -1}
                                    onClick={() => setActiveTab(tab.key)}
                                    onKeyDown={(event) =>
                                        handleTabKeyDown(event, index)
                                    }
                                    className={`inline-flex shrink-0 cursor-pointer items-center gap-2 px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                                        active
                                            ? 'bg-ink text-white'
                                            : 'text-muted hover:bg-mist hover:text-ink'
                                    }`}
                                >
                                    <Icon
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    {tab.label}
                                    <span
                                        className={`inline-flex h-4 min-w-4 items-center justify-center px-1 text-xs font-semibold ${
                                            active
                                                ? 'bg-white/15 text-white'
                                                : 'bg-mist text-muted'
                                        }`}
                                    >
                                        {tab.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div
                    role="tabpanel"
                    id={`taxonomy-panel-${activeTab}`}
                    aria-labelledby={`taxonomy-tab-${activeTab}`}
                    className="min-h-[360px]"
                >
                    {activeTab === 'products' ? (
                        <CategoryPanel
                            type="product"
                            title="Product categories"
                            description="Groups used to organize shop products."
                            icon={CartIcon}
                            categories={productCategories}
                        />
                    ) : null}
                    {activeTab === 'services' ? (
                        <CategoryPanel
                            type="service"
                            title="Service categories"
                            description="Groups used across service listings and detail pages."
                            icon={WrenchIcon}
                            categories={serviceCategories}
                        />
                    ) : null}
                    {activeTab === 'brands' ? (
                        <BrandsPanel brands={brands} />
                    ) : null}
                </div>
            </div>
        </>
    );
}

Taxonomy.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default Taxonomy;
