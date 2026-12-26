import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import {
    AdminPageHeader,
    Badge,
    btnPrimary,
    btnSecondary,
    cardClass,
    DeleteButton,
    inputClass,
    Pagination,
} from '@/components/admin/AdminUi';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import {
    humanize,
    stockTones,
    type Localized,
    type Paginator,
} from '@/lib/adminTypes';
import {
    create as productsCreate,
    destroy as productsDestroy,
    edit as productsEdit,
    index as productsIndex,
} from '@/routes/admin/products';

type ProductRow = {
    id: number;
    slug: string;
    sku: string;
    name: Localized;
    brand: string;
    category: Localized;
    price: number;
    discountPrice: number | null;
    stockStatus: string;
    fitmentAvailable: boolean;
    isActive: boolean;
    soldCount: number;
    image: string;
};

type Props = {
    products: Paginator<ProductRow>;
    filters: {
        q: string;
        category: string;
        brand: string;
        stock: string;
        status: string;
    };
    categories: { id: number; name: Localized }[];
    brands: { id: number; name: string }[];
};

function ProductsIndex({ products, filters, categories, brands }: Props) {
    const [values, setValues] = useState(filters);
    const { can } = useAdminPermissions();

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.get(
            productsIndex().url,
            Object.fromEntries(
                Object.entries(values).filter(([, value]) => value !== ''),
            ),
            { preserveState: true, replace: true },
        );
    };

    const resetFilters = () => {
        setValues({ q: '', category: '', brand: '', stock: '', status: '' });
        router.get(
            productsIndex().url,
            {},
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Products — Admin" />
            <AdminPageHeader
                eyebrow="Catalog"
                title="Products"
                description="Manage spare parts and accessories shown in the shop."
                actions={
                    can('products.create') ? (
                        <Link
                            href={productsCreate().url}
                            className={btnPrimary}
                        >
                            + Add product
                        </Link>
                    ) : null
                }
            />

            <form
                onSubmit={applyFilters}
                className={`${cardClass} mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6`}
            >
                <input
                    type="search"
                    placeholder="Search name, SKU or slug…"
                    value={values.q}
                    onChange={(e) =>
                        setValues({ ...values, q: e.target.value })
                    }
                    className={`${inputClass} lg:col-span-2`}
                    aria-label="Search products"
                />
                <select
                    value={values.category}
                    onChange={(e) =>
                        setValues({ ...values, category: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Filter by category"
                >
                    <option value="">All categories</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name.en}
                        </option>
                    ))}
                </select>
                <select
                    value={values.brand}
                    onChange={(e) =>
                        setValues({ ...values, brand: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Filter by brand"
                >
                    <option value="">All brands</option>
                    {brands.map((brand) => (
                        <option key={brand.id} value={brand.id}>
                            {brand.name}
                        </option>
                    ))}
                </select>
                <select
                    value={values.stock}
                    onChange={(e) =>
                        setValues({ ...values, stock: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Filter by stock"
                >
                    <option value="">Any stock</option>
                    <option value="in_stock">In stock</option>
                    <option value="low_stock">Low stock</option>
                    <option value="out_of_stock">Out of stock</option>
                </select>
                <select
                    value={values.status}
                    onChange={(e) =>
                        setValues({ ...values, status: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Filter by visibility"
                >
                    <option value="">Any status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
                <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-6">
                    <button type="submit" className={btnPrimary}>
                        Apply filters
                    </button>
                    <button
                        type="button"
                        onClick={resetFilters}
                        className={btnSecondary}
                    >
                        Reset
                    </button>
                    <span className="ml-auto text-sm text-muted">
                        {products.total} product
                        {products.total === 1 ? '' : 's'}
                    </span>
                </div>
            </form>

            <div className={cardClass}>
                <div className="admin-no-scrollbar hidden overflow-x-auto xl:block">
                    <table className="w-full min-w-[860px] text-left">
                        <thead className="bg-mist/60 text-xs tracking-[0.08em] text-muted uppercase">
                            <tr>
                                <th className="px-4 py-3 font-semibold">
                                    Product
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Category / Brand
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Price
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Stock
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Visibility
                                </th>
                                <th className="px-4 py-3 text-right font-semibold">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {products.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-12 text-center text-sm text-muted"
                                    >
                                        No products match these filters.
                                    </td>
                                </tr>
                            ) : null}
                            {products.data.map((product) => (
                                <tr key={product.id} className="align-middle">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            {product.image ? (
                                                <img
                                                    src={product.image}
                                                    alt=""
                                                    className="h-12 w-12 shrink-0 border border-line bg-mist object-cover"
                                                />
                                            ) : (
                                                <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-line bg-mist text-sm text-muted">
                                                    No img
                                                </span>
                                            )}
                                            <div className="min-w-0">
                                                <p className="max-w-[260px] truncate text-sm font-semibold text-ink">
                                                    {product.name.en}
                                                </p>
                                                <p className="mt-0.5 font-mono text-sm text-muted">
                                                    {product.sku} · /
                                                    {product.slug}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                        <p className="text-ink">
                                            {product.category.en}
                                        </p>
                                        <p className="text-sm text-muted">
                                            {product.brand}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 text-sm whitespace-nowrap">
                                        <p className="font-semibold text-ink">
                                            ৳{product.price.toLocaleString()}
                                        </p>
                                        {product.discountPrice !== null ? (
                                            <p className="text-sm text-emerald-700">
                                                Sale ৳
                                                {product.discountPrice.toLocaleString()}
                                            </p>
                                        ) : null}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            tone={
                                                (stockTones[
                                                    product.stockStatus
                                                ] ?? 'slate') as never
                                            }
                                        >
                                            {humanize(product.stockStatus)}
                                        </Badge>
                                        <p className="mt-1 text-sm text-muted">
                                            {product.fitmentAvailable
                                                ? 'Workshop fitment available'
                                                : 'No workshop fitment'}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            tone={
                                                product.isActive
                                                    ? 'green'
                                                    : 'slate'
                                            }
                                        >
                                            {product.isActive
                                                ? 'Active'
                                                : 'Inactive'}
                                        </Badge>
                                        <p className="mt-1 text-sm text-muted">
                                            {product.soldCount} sold
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-3">
                                            {can('products.update') ? (
                                                <Link
                                                    href={
                                                        productsEdit(product.id)
                                                            .url
                                                    }
                                                    className="text-sm font-semibold text-brand hover:text-ink"
                                                >
                                                    Edit
                                                </Link>
                                            ) : null}
                                            {can('products.delete') ? (
                                                <DeleteButton
                                                    url={
                                                        productsDestroy(
                                                            product.id,
                                                        ).url
                                                    }
                                                    title="Delete this product?"
                                                    description={`“${product.name.en}” will be permanently removed from the shop.`}
                                                />
                                            ) : null}
                                            {!can('products.update') &&
                                            !can('products.delete') ? (
                                                <span className="text-sm text-muted/60">
                                                    —
                                                </span>
                                            ) : null}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="divide-y divide-line xl:hidden">
                    {products.data.length === 0 ? (
                        <p className="px-4 py-10 text-center text-sm text-muted">
                            No products match these filters.
                        </p>
                    ) : null}
                    {products.data.map((product) => (
                        <div key={product.id} className="p-4">
                            <div className="flex items-start gap-3">
                                {product.image ? (
                                    <img
                                        src={product.image}
                                        alt=""
                                        className="h-12 w-12 shrink-0 border border-line bg-mist object-cover"
                                    />
                                ) : (
                                    <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-line bg-mist text-sm text-muted">
                                        No img
                                    </span>
                                )}
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold break-words text-ink">
                                        {product.name.en}
                                    </p>
                                    <p className="mt-0.5 font-mono text-sm break-all text-muted">
                                        {product.sku} · /{product.slug}
                                    </p>
                                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                        <Badge
                                            tone={
                                                (stockTones[
                                                    product.stockStatus
                                                ] ?? 'slate') as never
                                            }
                                        >
                                            {humanize(product.stockStatus)}
                                        </Badge>
                                        <Badge
                                            tone={
                                                product.isActive
                                                    ? 'green'
                                                    : 'slate'
                                            }
                                        >
                                            {product.isActive
                                                ? 'Active'
                                                : 'Inactive'}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3 text-sm">
                                <div>
                                    <dt className="text-muted">Category</dt>
                                    <dd className="text-ink">
                                        {product.category.en}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted">Brand</dt>
                                    <dd className="text-ink">
                                        {product.brand}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted">Price</dt>
                                    <dd className="font-semibold text-ink">
                                        ৳{product.price.toLocaleString()}
                                        {product.discountPrice !== null ? (
                                            <span className="block text-sm text-emerald-700">
                                                Sale ৳
                                                {product.discountPrice.toLocaleString()}
                                            </span>
                                        ) : null}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted">
                                        Workshop fitment
                                    </dt>
                                    <dd className="text-ink">
                                        {product.fitmentAvailable
                                            ? 'Available'
                                            : 'Not available'}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted">Sold</dt>
                                    <dd className="text-ink">
                                        {product.soldCount}
                                    </dd>
                                </div>
                            </dl>
                            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-line pt-3">
                                {can('products.update') ? (
                                    <Link
                                        href={productsEdit(product.id).url}
                                        className="text-sm font-semibold text-brand hover:text-ink"
                                    >
                                        Edit
                                    </Link>
                                ) : null}
                                {can('products.delete') ? (
                                    <DeleteButton
                                        url={productsDestroy(product.id).url}
                                        title="Delete this product?"
                                        description={`“${product.name.en}” will be permanently removed from the shop.`}
                                    />
                                ) : null}
                                {!can('products.update') &&
                                !can('products.delete') ? (
                                    <span className="text-sm text-muted/60">
                                        —
                                    </span>
                                ) : null}
                            </div>
                        </div>
                    ))}
                </div>

                <Pagination paginator={products} />
            </div>
        </>
    );
}

ProductsIndex.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default ProductsIndex;
