import { Head, Link, usePage } from '@inertiajs/react';
import type { ComponentType, ReactNode, SVGProps } from 'react';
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
    GlobeIcon,
    RotateCcwIcon,
    ShieldIcon,
    SparkleIcon,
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

function BentoHeader({
    icon: Icon,
    title,
    badge,
}: {
    icon: ComponentType<SVGProps<SVGSVGElement>>;
    title: string;
    badge?: string | number;
}) {
    return (
        <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="headline text-lg text-ink">{title}</h2>
            </div>
            {badge !== undefined ? (
                <Badge tone="slate">{badge}</Badge>
            ) : null}
        </div>
    );
}

function DetailRow({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="flex items-start justify-between gap-3 border-b border-line pb-2">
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
    const onSale = product.discountPrice !== null;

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

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <section className="relative min-w-0 overflow-hidden border border-line bg-ink p-6 text-white sm:col-span-2 xl:col-span-2">
                    <div
                        className="grid-lines absolute inset-0 opacity-60"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full border-[26px] border-brand/20"
                        aria-hidden="true"
                    />
                    <div className="relative">
                        <p className="eyebrow">
                            <span
                                className="h-2 w-2 bg-brand"
                                aria-hidden="true"
                            />
                            Product details
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2.5">
                            <h1 className="headline text-2xl tracking-[0.02em] text-white sm:text-3xl">
                                {displayName}
                            </h1>
                            <Badge tone={product.isActive ? 'green' : 'slate'}>
                                {product.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                            <Badge tone={stockTone as never}>
                                {humanize(product.stockStatus)}
                            </Badge>
                        </div>
                        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-sm text-white/50">
                            <span>{product.sku}</span>
                            <span aria-hidden="true">·</span>
                            <span>/{product.slug}</span>
                        </p>

                        <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70">
                            {localizedLabel(
                                product.shortDescription,
                                'No short description.',
                            )}
                        </p>

                        {product.highlights.length > 0 ? (
                            <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
                                {product.highlights.map(
                                    (highlight, index) => (
                                        <li
                                            key={index}
                                            className="flex items-start gap-2 text-sm text-white/80"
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
                        ) : null}
                    </div>
                </section>

                <section
                    className={`${cardClass} flex min-w-0 flex-col justify-between p-5`}
                >
                    <div className="flex items-center justify-between gap-2">
                        <span className="flex h-9 w-9 items-center justify-center bg-brand-soft text-brand">
                            <CreditCardIcon
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                        </span>
                        <Badge tone={onSale ? 'green' : 'slate'}>
                            {onSale ? 'On sale' : 'Regular price'}
                        </Badge>
                    </div>

                    <div className="mt-5">
                        <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                            Price
                        </p>
                        <p className="mt-1 text-3xl font-semibold tracking-tight text-ink">
                            {formatPrice(product.price)}
                        </p>
                        {onSale ? (
                            <p className="mt-1 text-sm font-semibold text-emerald-700">
                                Sale {formatPrice(product.discountPrice)}
                            </p>
                        ) : null}
                        <p className="mt-2 text-xs text-muted">
                            {localizedLabel(product.vatNote)}
                        </p>
                    </div>

                    <div className="mt-5 space-y-1 border-t border-line pt-3 text-xs text-muted">
                        <p>
                            <span className="font-semibold text-ink">
                                Category:
                            </span>{' '}
                            {localizedLabel(product.category)}
                        </p>
                        <p>
                            <span className="font-semibold text-ink">
                                Brand:
                            </span>{' '}
                            {product.brand || '—'}
                        </p>
                    </div>
                </section>

                <section
                    className={`${cardClass} flex min-w-0 flex-col justify-between p-5`}
                >
                    <div className="flex items-center justify-between gap-2">
                        <span className="flex h-9 w-9 items-center justify-center bg-brand-soft text-brand">
                            <StarIcon
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                        </span>
                        <Badge tone="amber">Rating</Badge>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <div>
                            <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                Rating
                            </p>
                            <p className="mt-1 text-2xl font-semibold text-ink">
                                {Number(product.ratingAverage).toFixed(1)}
                            </p>
                            <p className="text-xs text-muted">
                                {product.ratingCount} reviews
                            </p>
                        </div>
                        <div>
                            <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                Sold
                            </p>
                            <p className="mt-1 text-2xl font-semibold text-ink">
                                {product.soldCount}
                            </p>
                            <p className="text-xs text-muted">units</p>
                        </div>
                    </div>

                    <p className="mt-5 flex items-start gap-2 border-t border-line pt-3 text-xs font-semibold text-ink">
                        <TruckIcon
                            className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                            aria-hidden="true"
                        />
                        {product.fitmentAvailable
                            ? 'Workshop fitment available'
                            : 'No workshop fitment'}
                    </p>
                </section>

                <section
                    className={`${cardClass} min-w-0 p-5 sm:col-span-2 xl:col-span-2`}
                >
                    <BentoHeader
                        icon={SparkleIcon}
                        title="Gallery"
                        badge={product.images.length}
                    />
                    {product.images.length > 0 ? (
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {product.images.map((image, index) => (
                                <img
                                    key={`${image.src}-${index}`}
                                    src={image.src}
                                    alt={localizedLabel(image.alt, displayName)}
                                    className="aspect-[4/3] w-full border border-line bg-mist object-cover"
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted">
                            No product images uploaded.
                        </p>
                    )}
                </section>

                <section
                    className={`${cardClass} min-w-0 p-5 sm:col-span-2 xl:col-span-2`}
                >
                    <BentoHeader
                        icon={AwardIcon}
                        title="Specifications"
                        badge={product.specs.length}
                    />
                    {product.specs.length > 0 ? (
                        <dl className="divide-y divide-line border border-line">
                            {product.specs.map((spec, index) => (
                                <div
                                    key={index}
                                    className="grid gap-1 px-4 py-2.5 text-sm sm:grid-cols-[180px_1fr]"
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
                    ) : (
                        <p className="text-sm text-muted">
                            No specifications added.
                        </p>
                    )}
                </section>

                <section
                    className={`${cardClass} min-w-0 p-5 sm:col-span-2 xl:col-span-2`}
                >
                    <BentoHeader
                        icon={FileTextIcon}
                        title="Description"
                        badge={product.description.length}
                    />
                    {product.description.length > 0 ? (
                        <div className="space-y-2.5 text-sm leading-relaxed text-ink">
                            {product.description.map((paragraph, index) => (
                                <p key={index}>{localizedLabel(paragraph)}</p>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted">
                            No description provided.
                        </p>
                    )}
                </section>

                <section
                    className={`${cardClass} min-w-0 p-5 sm:col-span-2 xl:col-span-1`}
                >
                    <BentoHeader icon={ShieldIcon} title="Warranty" />
                    <p className="text-sm font-semibold text-ink">
                        {localizedLabel(product.warranty.title, 'Warranty')}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-muted">
                        {product.warranty.points.map((point, index) => (
                            <li key={index}>· {localizedLabel(point)}</li>
                        ))}
                    </ul>
                </section>

                <section
                    className={`${cardClass} min-w-0 p-5 sm:col-span-2 xl:col-span-1`}
                >
                    <BentoHeader icon={RotateCcwIcon} title="Returns" />
                    <p className="text-sm font-semibold text-ink">
                        {localizedLabel(product.returns.title, 'Returns')}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-muted">
                        {product.returns.points.map((point, index) => (
                            <li key={index}>· {localizedLabel(point)}</li>
                        ))}
                    </ul>
                </section>

                <section
                    className={`${cardClass} flex min-w-0 flex-col p-5 xl:col-span-1`}
                >
                    <BentoHeader icon={TruckIcon} title="Delivery" />
                    <p className="text-2xl font-semibold tracking-tight text-ink">
                        {formatPrice(product.fulfillment.delivery.charge)}
                    </p>
                    <p className="mt-2 text-sm text-muted">
                        {localizedLabel(product.fulfillment.delivery.eta)}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                        {localizedLabel(product.fulfillment.delivery.note)}
                    </p>
                </section>

                <section
                    className={`${cardClass} flex min-w-0 flex-col p-5 xl:col-span-1`}
                >
                    <BentoHeader icon={CartIcon} title="Fitting" />
                    <p className="text-2xl font-semibold tracking-tight text-ink">
                        {formatPrice(product.fulfillment.fitting.charge)}
                    </p>
                    <p className="mt-2 text-sm text-muted">
                        {localizedLabel(product.fulfillment.fitting.time)}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                        {localizedLabel(product.fulfillment.fitting.note)}
                    </p>
                </section>

                <section
                    className={`${cardClass} min-w-0 p-5 sm:col-span-2 xl:col-span-2`}
                >
                    <BentoHeader icon={FileTextIcon} title="Product info" />
                    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                        <DetailRow label="Product ID">
                            <span className="font-mono">#{product.id}</span>
                        </DetailRow>
                        <DetailRow label="Slug">
                            <span className="font-mono">/{product.slug}</span>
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
                        <DetailRow label="Created">
                            {formatDateTime(product.createdAt)}
                        </DetailRow>
                        <DetailRow label="Last updated">
                            {formatDateTime(product.updatedAt)}
                        </DetailRow>
                    </dl>
                </section>

                <section
                    className={`${cardClass} min-w-0 p-5 sm:col-span-2 xl:col-span-2`}
                >
                    <BentoHeader
                        icon={StarIcon}
                        title="Reviews"
                        badge={product.reviews.length}
                    />
                    {product.reviews.length === 0 ? (
                        <p className="text-sm text-muted">
                            No reviews added yet.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {product.reviews.map((review, index) => (
                                <div
                                    key={index}
                                    className="border border-line p-4"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="text-sm font-semibold text-ink">
                                            {localizedLabel(review.name)}
                                            <span className="ml-2 font-normal text-muted">
                                                {localizedLabel(review.car, '')}
                                            </span>
                                        </p>
                                        <span className="text-xs font-semibold text-brand">
                                            {review.rating}/5 · {review.date}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm leading-relaxed text-muted">
                                        {localizedLabel(review.comment)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section
                    className={`${cardClass} min-w-0 p-5 xl:col-span-1`}
                >
                    <BentoHeader icon={CartIcon} title="Bundles & related" />
                    <div className="space-y-4">
                        <div>
                            <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                Related products
                            </p>
                            {product.relatedSlugs.length > 0 ? (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {product.relatedSlugs.map((slug) => (
                                        <span
                                            key={slug}
                                            className="border border-line bg-mist px-2 py-1 font-mono text-xs text-ink"
                                        >
                                            {slug}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="mt-1.5 text-sm text-muted">—</p>
                            )}
                        </div>
                        <div>
                            <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                Frequently bought together
                            </p>
                            {product.frequentlyBought.length > 0 ? (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {product.frequentlyBought.map((slug) => (
                                        <span
                                            key={slug}
                                            className="border border-line bg-mist px-2 py-1 font-mono text-xs text-ink"
                                        >
                                            {slug}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="mt-1.5 text-sm text-muted">—</p>
                            )}
                        </div>
                    </div>
                </section>

                <section
                    className={`${cardClass} min-w-0 p-5 xl:col-span-1`}
                >
                    <BentoHeader icon={GlobeIcon} title="SEO metadata" />
                    <dl className="space-y-3 text-sm">
                        <div>
                            <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                Meta title
                            </dt>
                            <dd className="mt-1 font-medium text-ink">
                                {localizedLabel(product.metaTitle)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                Meta description
                            </dt>
                            <dd className="mt-1 leading-relaxed text-muted">
                                {localizedLabel(product.metaDescription)}
                            </dd>
                        </div>
                    </dl>
                </section>
            </div>
        </>
    );
}

ProductShow.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default ProductShow;
