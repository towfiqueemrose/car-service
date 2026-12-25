import { Head, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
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

function CategoriesPanel({ categories }: { categories: CategoryRow[] }) {
    const createForm = useForm({
        type: 'product' as 'product' | 'service',
        slug: '',
        name: { bn: '', en: '' },
        sortOrder: '0',
    });
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editValues, setEditValues] = useState<{
        type: 'product' | 'service';
        slug: string;
        name: Localized;
        sortOrder: string;
    } | null>(null);
    const [editErrors, setEditErrors] = useState<Record<string, string>>({});
    const { can } = useAdminPermissions();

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

    const groups: { type: 'product' | 'service'; label: string }[] = [
        { type: 'product', label: 'Product categories' },
        { type: 'service', label: 'Service categories' },
    ];

    return (
        <section className={cardClass}>
            <div className="border-b border-line px-5 py-4">
                <h2 className="headline text-lg text-ink">Categories</h2>
                <p className="mt-1 text-xs text-muted">
                    Used to group shop products and services.
                </p>
            </div>

            {can('taxonomy.create') ? (
                <form
                    onSubmit={submitCreate}
                    className="space-y-4 border-b border-line bg-mist/30 p-5"
                >
                    <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                        Add category
                    </p>
                    <div className="grid gap-4 lg:grid-cols-4">
                        <Field label="Type" error={createForm.errors.type}>
                            <select
                                value={createForm.data.type}
                                onChange={(e) =>
                                    createForm.setData(
                                        'type',
                                        e.target.value as 'product' | 'service',
                                    )
                                }
                                className={inputClass}
                            >
                                <option value="product">Product</option>
                                <option value="service">Service</option>
                            </select>
                        </Field>
                        <Field label="Slug" error={createForm.errors.slug}>
                            <input
                                type="text"
                                value={createForm.data.slug}
                                onChange={(e) =>
                                    createForm.setData('slug', e.target.value)
                                }
                                placeholder="engine-oil"
                                className={inputClass}
                            />
                        </Field>
                        <Field
                            label="Sort order"
                            error={createForm.errors.sortOrder}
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
                        onChange={(value) => createForm.setData('name', value)}
                        errors={[
                            (
                                createForm.errors as Record<
                                    string,
                                    string | undefined
                                >
                            )['name.bn'],
                            (
                                createForm.errors as Record<
                                    string,
                                    string | undefined
                                >
                            )['name.en'],
                        ]}
                    />
                    <button
                        type="submit"
                        disabled={createForm.processing}
                        className={btnPrimary}
                    >
                        {createForm.processing ? 'Adding…' : 'Add category'}
                    </button>
                </form>
            ) : null}

            <div className="divide-y divide-line">
                {groups.map((group) => (
                    <div key={group.type} className="p-5">
                        <h3 className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                            {group.label} (
                            {
                                categories.filter((c) => c.type === group.type)
                                    .length
                            }
                            )
                        </h3>
                        <div className="mt-3 space-y-2">
                            {categories
                                .filter(
                                    (category) => category.type === group.type,
                                )
                                .map((category) =>
                                    editingId === category.id && editValues ? (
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
                                                                    .value as
                                                                    | 'product'
                                                                    | 'service',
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
                                                        value={
                                                            editValues.sortOrder
                                                        }
                                                        onChange={(e) =>
                                                            setEditValues({
                                                                ...editValues,
                                                                sortOrder:
                                                                    e.target
                                                                        .value,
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
                                                    editErrors['name.bn'],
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
                                    ) : (
                                        <div
                                            key={category.id}
                                            className="flex flex-wrap items-center justify-between gap-3 border border-line px-4 py-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-ink">
                                                    {category.name.en}
                                                    <span className="ml-2 font-mono text-[11px] font-normal text-muted">
                                                        /{category.slug}
                                                    </span>
                                                </p>
                                                <p className="text-xs text-muted">
                                                    {category.name.bn} · sort{' '}
                                                    {category.sortOrder}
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
                                                        className="cursor-pointer text-xs font-semibold text-brand hover:text-ink"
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
                                                            category.usageCount >
                                                            0
                                                                ? 'This category is currently in use and cannot be deleted.'
                                                                : `“${category.name.en}” will be removed.`
                                                        }
                                                    />
                                                ) : null}
                                            </div>
                                        </div>
                                    ),
                                )}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

function BrandsPanel({ brands }: { brands: BrandRow[] }) {
    const createForm = useForm({ slug: '', name: '' });
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editValues, setEditValues] = useState({ slug: '', name: '' });
    const [editErrors, setEditErrors] = useState<Record<string, string>>({});
    const { can } = useAdminPermissions();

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
            <div className="border-b border-line px-5 py-4">
                <h2 className="headline text-lg text-ink">Brands</h2>
                <p className="mt-1 text-xs text-muted">
                    Brands available for shop products.
                </p>
            </div>

            {can('taxonomy.create') ? (
                <form
                    onSubmit={submitCreate}
                    className="space-y-4 border-b border-line bg-mist/30 p-5"
                >
                    <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                        Add brand
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            label="Brand name"
                            error={createForm.errors.name}
                        >
                            <input
                                type="text"
                                value={createForm.data.name}
                                onChange={(e) =>
                                    createForm.setData('name', e.target.value)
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
                                    createForm.setData('slug', e.target.value)
                                }
                                placeholder="mobil-1"
                                className={inputClass}
                            />
                        </Field>
                    </div>
                    <button
                        type="submit"
                        disabled={createForm.processing}
                        className={btnPrimary}
                    >
                        {createForm.processing ? 'Adding…' : 'Add brand'}
                    </button>
                </form>
            ) : null}

            <div className="space-y-2 p-5">
                {brands.length === 0 ? (
                    <p className="text-sm text-muted">No brands yet.</p>
                ) : null}
                {brands.map((brand) =>
                    editingId === brand.id ? (
                        <form
                            key={brand.id}
                            onSubmit={submitEdit}
                            className="space-y-3 border border-brand/40 bg-brand-soft/30 p-4"
                        >
                            <div className="grid gap-3 sm:grid-cols-2">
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
                            </div>
                            <div className="flex gap-2">
                                <button type="submit" className={btnPrimary}>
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
                            className="flex flex-wrap items-center justify-between gap-3 border border-line px-4 py-3"
                        >
                            <div>
                                <p className="text-sm font-semibold text-ink">
                                    {brand.name}
                                </p>
                                <p className="font-mono text-[11px] text-muted">
                                    /{brand.slug}
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Badge
                                    tone={
                                        brand.usageCount > 0 ? 'blue' : 'slate'
                                    }
                                >
                                    {brand.usageCount} products
                                </Badge>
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
                                        className="cursor-pointer text-xs font-semibold text-brand hover:text-ink"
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
        </section>
    );
}

function Taxonomy({ categories, brands }: Props) {
    return (
        <>
            <Head title="Catalog Setup — Admin" />
            <AdminPageHeader
                eyebrow="Catalog"
                title="Catalog setup"
                description="Manage product and service categories plus product brands."
            />
            <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
                <CategoriesPanel categories={categories} />
                <BrandsPanel brands={brands} />
            </div>
        </>
    );
}

Taxonomy.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default Taxonomy;
