import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    ActionMenu,
    Badge,
    cardClass,
    type ActionMenuItem,
} from '@/components/admin/AdminUi';
import type { AdminProduct } from '@/components/admin/ProductForm';
import {
    ArrowLeftIcon,
    AwardIcon,
    CartIcon,
    CheckIcon,
    CreditCardIcon,
    FileTextIcon,
    RotateCcwIcon,
    ShieldIcon,
    StarIcon,
    TruckIcon,
} from '@/components/icons';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import { humanize, stockTones, type Localized } from '@/lib/adminTypes';
import {
    destroy as productsDestroy,
    edit as productsEdit,
    index as productsIndex,
} from '@/routes/admin/products';
import { show as shopShow } from '@/routes/shop';

type ProductDetails = AdminProduct & {
    category: Localized | null;
    brand: string | null;
    pendingStockNotifications: number;
    createdAt: string | null;
    updatedAt: string | null;
};

type Props = {
    product: ProductDetails;
};

function localizedLabel(
    value: Localized | null | undefined,
    fallback = '—',
): string {
    if (!value) {
        return fallback;
    }

    return value.en?.trim() || value.bn?.trim() || fallback;
}

function formatPrice(value: number | null): string {
    if (value === null || Number.isNaN(value)) {
        return '—';
    }

    return `৳${value.toLocaleString('en-US')}`;
}

function formatDateTime(value: string | null): string {
    if (!value) {
        return '—';
    }

    const parsed = new Date(value.replace(' ', 'T'));

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

function DetailRow({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="flex items-start justify-between gap-3 px-5 py-3">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-medium text-ink">{children}</dd>
        </div>
    );
}

function ProductShow({ product }: Props) {
    const { can } = useAdminPermissions();
    const { props } = usePage<{ productsEnabled?: boolean }>();
    const productsEnabled = props.productsEnabled !== false;
    const displayName = localizedLabel(product.name, product.slug);

    const actionItems: ActionMenuItem[] = [];

    if (can('products.update')) {
        actionItems.push({
            label: 'Edit product',
            href: productsEdit(product.id).url,
        });
    }

    if (productsEnabled && product.isActive) {
        actionItems.push({
            label: 'View in shop',
            href: shopShow(product.slug).url,
        });
    }

    if (can('products.delete')) {
        actionItems.push({
            type: 'delete',
            url: productsDestroy(product.id).url,
            title: 'Delete this product?',
            description: `“${displayName}” will be permanently removed from the shop.`,
        });
    }

    const stockTone = stockTones[product.stockStatus] ?? 'slate';

    return (
        <>
            <Head title={`${displayName} — Admin`} />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href={productsIndex().url}
                    className="inline-flex h-10 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
                >
                    <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                    All products
                </Link>
                <ActionMenu
                    items={actionItems}
                    label={`Actions for ${displayName}`}
                />
            </div>

            <section className="relative overflow-hidden border border-line bg-ink text-white">
                <div
                    className="grid-lines absolute inset-0 opacity-60"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full border-[26px] border-brand/20"
                    aria-hidden="true"
                />
                <div className="relative p-6 sm:p-8">
                    <p className="eyebrow">
                        <span className="h-2 w-2 bg-brand" aria-hidden="true" />
                        Product details
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                        <h1 className="headline text-3xl tracking-[0.02em] text-white sm:text-[2.1rem]">
                            {displayName}
                        </h1>
                        <Badge tone={product.isActive ? 'green' : 'slate'}>
                            {product.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge tone={stockTone as never}>
                            {humanize(product.stockStatus)}
                        </Badge>
                    </div>
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/55">
                        <span className="font-mono">{product.sku}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">/{product.slug}</span>
                    </p>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <CreditCardIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Price
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {formatPrice(product.price)}
                            </p>
                            {product.discountPrice !== null ? (
                                <p className="mt-0.5 text-xs text-emerald-300">
                                    Sale {formatPrice(product.discountPrice)}
                                </p>
                            ) : null}
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <CartIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Category
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {localizedLabel(product.category)}
                            </p>
                            <p className="mt-0.5 text-xs text-white/45">
                                {product.brand || 'No brand'}
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <StarIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Rating
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {Number(product.ratingAverage).toFixed(1)} / 5
                            </p>
                            <p className="mt-0.5 text-xs text-white/45">
                                {product.ratingCount} reviews
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <TruckIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Fulfillment
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {product.fitmentAvailable
                                    ? 'Workshop fitment available'
                                    : 'No workshop fitment'}
                            </p>
                            <p className="mt-0.5 text-xs text-white/45">
                                {product.soldCount} sold
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
                <div className="space-y-6">
                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <FileTextIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">
                                Overview
                            </h2>
                        </div>
                        <div className="space-y-5 p-5">
                            {product.images.length > 0 ? (
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                    {product.images.map((image, index) => (
                                        <img
                                            key={`${image.src}-${index}`}
                                            src={image.src}
                                            alt={localizedLabel(
                                                image.alt,
                                                displayName,
                                            )}
                                            className="aspect-[4/3] w-full border border-line bg-mist object-cover"
                                        />
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted">
                                    No product images uploaded.
                                </p>
                            )}

                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                    Short description
                                </p>
                                <p className="mt-2 text-sm leading-relaxed text-ink">
                                    {localizedLabel(
                                        product.shortDescription,
                                        'No short description.',
                                    )}
                                </p>
                            </div>

                            {product.highlights.length > 0 ? (
                                <div>
                                    <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                        Highlights
                                    </p>
                                    <ul className="mt-2 space-y-1.5">
                                        {product.highlights.map(
                                            (highlight, index) => (
                                                <li
                                                    key={index}
                                                    className="flex items-start gap-2 text-sm text-ink"
                                                >
                                                    <CheckIcon
                                                        className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                                                        aria-hidden="true"
                                                    />
                                                    {localizedLabel(highlight)}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </div>
                            ) : null}
                        </div>
                    </section>

                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <AwardIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">
                                Description & specifications
                            </h2>
                        </div>
                        <div className="space-y-5 p-5">
                            {product.description.length > 0 ? (
                                <div className="space-y-2 text-sm leading-relaxed text-ink">
                                    {product.description.map(
                                        (paragraph, index) => (
                                            <p key={index}>
                                                {localizedLabel(paragraph)}
                                            </p>
                                        ),
                                    )}
                                </div>
                            ) : (
                                <p className="text-sm text-muted">
                                    No description provided.
                                </p>
                            )}

                            {product.specs.length > 0 ? (
                                <div className="border-t border-line pt-4">
                                    <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                        Specifications
                                    </p>
                                    <dl className="mt-2 divide-y divide-line border border-line">
                                        {product.specs.map((spec, index) => (
                                            <div
                                                key={index}
                                                className="grid gap-1 px-4 py-2.5 text-sm sm:grid-cols-[200px_1fr]"
                                            >
                                                <dt className="font-semibold text-ink">
                                                    {localizedLabel(spec.label)}
                                                </dt>
                                                <dd className="text-muted">
                                                    {localizedLabel(spec.value)}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            ) : null}
                        </div>
                    </section>

                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <ShieldIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">
                                Policies & fulfillment
                            </h2>
                        </div>
                        <div className="grid gap-5 p-5 md:grid-cols-2">
                            <div className="border border-line bg-mist/30 p-4">
                                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                                    <ShieldIcon
                                        className="h-4 w-4 text-brand"
                                        aria-hidden="true"
                                    />
                                    {localizedLabel(
                                        product.warranty.title,
                                        'Warranty',
                                    )}
                                </p>
                                <ul className="mt-2 space-y-1 text-sm text-muted">
                                    {product.warranty.points.map(
                                        (point, index) => (
                                            <li key={index}>
                                                · {localizedLabel(point)}
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </div>

                            <div className="border border-line bg-mist/30 p-4">
                                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                                    <RotateCcwIcon
                                        className="h-4 w-4 text-brand"
                                        aria-hidden="true"
                                    />
                                    {localizedLabel(
                                        product.returns.title,
                                        'Returns',
                                    )}
                                </p>
                                <ul className="mt-2 space-y-1 text-sm text-muted">
                                    {product.returns.points.map(
                                        (point, index) => (
                                            <li key={index}>
                                                · {localizedLabel(point)}
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </div>

                            <div className="border border-line p-4">
                                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                                    <TruckIcon
                                        className="h-4 w-4 text-brand"
                                        aria-hidden="true"
                                    />
                                    Delivery —{' '}
                                    {formatPrice(
                                        product.fulfillment.delivery.charge,
                                    )}
                                </p>
                                <p className="mt-2 text-sm text-muted">
                                    {localizedLabel(
                                        product.fulfillment.delivery.eta,
                                    )}{' '}
                                    ·{' '}
                                    {localizedLabel(
                                        product.fulfillment.delivery.note,
                                    )}
                                </p>
                            </div>

                            <div className="border border-line p-4">
                                <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                                    <CartIcon
                                        className="h-4 w-4 text-brand"
                                        aria-hidden="true"
                                    />
                                    Fitting —{' '}
                                    {formatPrice(
                                        product.fulfillment.fitting.charge,
                                    )}
                                </p>
                                <p className="mt-2 text-sm text-muted">
                                    {localizedLabel(
                                        product.fulfillment.fitting.time,
                                    )}{' '}
                                    ·{' '}
                                    {localizedLabel(
                                        product.fulfillment.fitting.note,
                                    )}
                                </p>
                            </div>
                        </div>
                    </section>

                </div>

                <aside className="space-y-6">
                    <section className={cardClass}>
                        <div className="border-b border-line px-5 py-4">
                            <h2 className="headline text-xl text-ink">
                                Product info
                            </h2>
                        </div>
                        <dl className="divide-y divide-line text-sm">
                            <DetailRow label="Product ID">
                                <span className="font-mono">
                                    #{product.id}
                                </span>
                            </DetailRow>
                            <DetailRow label="Slug">
                                <span className="font-mono">
                                    /{product.slug}
                                </span>
                            </DetailRow>
                            <DetailRow label="SKU">
                                <span className="font-mono">{product.sku}</span>
                            </DetailRow>
                            <DetailRow label="Brand">
                                {product.brand || '—'}
                            </DetailRow>
                            <DetailRow label="Category">
                                {localizedLabel(product.category)}
                            </DetailRow>
                            <DetailRow label="VAT note">
                                {localizedLabel(product.vatNote)}
                            </DetailRow>
                            <DetailRow label="Stock status">
                                <Badge tone={stockTone as never}>
                                    {humanize(product.stockStatus)}
                                </Badge>
                            </DetailRow>
                            <DetailRow label="Workshop fitment">
                                {product.fitmentAvailable ? 'Available' : 'No'}
                            </DetailRow>
                            <DetailRow label="Sold count">
                                {product.soldCount}
                            </DetailRow>
                            <DetailRow label="Pending stock alerts">
                                {product.pendingStockNotifications}
                            </DetailRow>
                            <DetailRow label="Related products">
                                <span className="font-mono text-xs">
                                    {product.relatedSlugs.length > 0
                                        ? product.relatedSlugs.join(', ')
                                        : '—'}
                                </span>
                            </DetailRow>
                            <DetailRow label="Frequently bought together">
                                <span className="font-mono text-xs">
                                    {product.frequentlyBought.length > 0
                                        ? product.frequentlyBought.join(', ')
                                        : '—'}
                                </span>
                            </DetailRow>
                            <DetailRow label="Created">
                                {formatDateTime(product.createdAt)}
                            </DetailRow>
                            <DetailRow label="Last updated">
                                {formatDateTime(product.updatedAt)}
                            </DetailRow>
                        </dl>
                    </section>

                    <section className={cardClass}>
                        <div className="border-b border-line px-5 py-4">
                            <h2 className="headline text-xl text-ink">
                                SEO metadata
                            </h2>
                        </div>
                        <dl className="divide-y divide-line text-sm">
                            <DetailRow label="Meta title">
                                {localizedLabel(product.metaTitle)}
                            </DetailRow>
                            <DetailRow label="Meta description">
                                {localizedLabel(product.metaDescription)}
                            </DetailRow>
                        </dl>
                    </section>
                </aside>
            </div>
        </>
    );
}

ProductShow.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default ProductShow;
