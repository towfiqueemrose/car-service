import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    ActionMenu,
    Badge,
    cardClass,
    type ActionMenuItem,
} from '@/components/admin/AdminUi';
import type { AdminService } from '@/components/admin/ServiceForm';
import {
    ArrowLeftIcon,
    AwardIcon,
    CartIcon,
    CheckIcon,
    ClockIcon,
    CreditCardIcon,
    FileTextIcon,
    ShieldIcon,
    StarIcon,
    WrenchIcon,
} from '@/components/icons';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Localized } from '@/lib/adminTypes';
import {
    destroy as servicesDestroy,
    edit as servicesEdit,
    index as servicesIndex,
} from '@/routes/admin/services';
import { show as serviceShow } from '@/routes/services';

type ServiceDetails = AdminService & {
    category: Localized | null;
    createdAt: string | null;
    updatedAt: string | null;
};

type Props = {
    service: ServiceDetails;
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

function ServiceShow({ service }: Props) {
    const { can } = useAdminPermissions();
    const displayName = localizedLabel(service.title, service.slug);

    const actionItems: ActionMenuItem[] = [];

    if (can('services.update')) {
        actionItems.push({
            label: 'Edit service',
            href: servicesEdit(service.id).url,
        });
    }

    if (service.isActive) {
        actionItems.push({
            label: 'View on website',
            href: serviceShow(service.slug).url,
        });
    }

    if (can('services.delete')) {
        actionItems.push({
            type: 'delete',
            url: servicesDestroy(service.id).url,
            title: 'Delete this service?',
            description: `“${displayName}” will be removed from the website.`,
        });
    }

    return (
        <>
            <Head title={`${displayName} — Admin`} />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href={servicesIndex().url}
                    className="inline-flex h-10 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
                >
                    <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                    All services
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
                        Service details
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                        <h1 className="headline text-3xl tracking-[0.02em] text-white sm:text-[2.1rem]">
                            {displayName}
                        </h1>
                        <Badge tone={service.isActive ? 'green' : 'slate'}>
                            {service.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                    </div>
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/55">
                        <span className="font-mono">/{service.slug}</span>
                        <span aria-hidden="true">·</span>
                        <span>Sort order {service.sortOrder}</span>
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
                                Starting price
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {formatPrice(service.priceFrom)}
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <ClockIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Estimated time
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {localizedLabel(service.estimatedTime)}
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <WrenchIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Category
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {localizedLabel(service.category)}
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
                                {Number(service.ratingAverage).toFixed(1)} / 5
                            </p>
                            <p className="mt-0.5 text-xs text-white/45">
                                {service.ratingCount} reviews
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
                            {service.bannerImage ? (
                                <img
                                    src={service.bannerImage}
                                    alt={localizedLabel(
                                        service.bannerAlt,
                                        displayName,
                                    )}
                                    className="aspect-[16/7] w-full border border-line bg-mist object-cover"
                                />
                            ) : null}

                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                    Short description
                                </p>
                                <p className="mt-2 text-sm leading-relaxed text-ink">
                                    {localizedLabel(
                                        service.shortDescription,
                                        'No short description.',
                                    )}
                                </p>
                            </div>

                            {localizedLabel(service.warranty, '') !== '' ? (
                                <div>
                                    <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                        Warranty
                                    </p>
                                    <p className="mt-2 text-sm leading-relaxed text-ink">
                                        {localizedLabel(service.warranty)}
                                    </p>
                                </div>
                            ) : null}

                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                    Included items
                                </p>
                                {service.includedItems.length === 0 ? (
                                    <p className="mt-2 text-sm text-muted">
                                        No included items added.
                                    </p>
                                ) : (
                                    <ul className="mt-2 space-y-2">
                                        {service.includedItems.map(
                                            (item, index) => (
                                                <li
                                                    key={index}
                                                    className="flex items-start gap-2.5 border border-line p-3"
                                                >
                                                    <CheckIcon
                                                        className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                                                        aria-hidden="true"
                                                    />
                                                    <div>
                                                        <p className="text-sm font-semibold text-ink">
                                                            {localizedLabel(
                                                                item.title,
                                                            )}
                                                        </p>
                                                        <p className="mt-0.5 text-sm leading-relaxed text-muted">
                                                            {localizedLabel(
                                                                item.description,
                                                            )}
                                                        </p>
                                                    </div>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </section>

                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <CartIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">
                                Pricing by vehicle
                            </h2>
                        </div>
                        <div className="p-5">
                            {service.pricingByVehicle.length === 0 ? (
                                <p className="text-sm text-muted">
                                    No vehicle pricing added.
                                </p>
                            ) : (
                                <div className="divide-y divide-line border border-line">
                                    {service.pricingByVehicle.map(
                                        (row, index) => (
                                            <div
                                                key={`${row.id}-${index}`}
                                                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-ink">
                                                        {localizedLabel(
                                                            row.label,
                                                        )}
                                                    </p>
                                                    {localizedLabel(
                                                        row.examples,
                                                        '',
                                                    ) !== '' ? (
                                                        <p className="mt-0.5 text-sm text-muted">
                                                            {localizedLabel(
                                                                row.examples,
                                                            )}
                                                        </p>
                                                    ) : null}
                                                </div>
                                                <p className="text-sm font-semibold text-brand">
                                                    {formatPrice(row.price)}
                                                </p>
                                            </div>
                                        ),
                                    )}
                                </div>
                            )}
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
                                Process & warranty policy
                            </h2>
                        </div>
                        <div className="grid gap-5 p-5 md:grid-cols-2">
                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                    Process steps
                                </p>
                                {service.processSteps.length === 0 ? (
                                    <p className="mt-2 text-sm text-muted">
                                        No process steps added.
                                    </p>
                                ) : (
                                    <ol className="mt-2 space-y-3">
                                        {service.processSteps.map(
                                            (step, index) => (
                                                <li
                                                    key={index}
                                                    className="flex gap-3"
                                                >
                                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-line bg-mist text-[11px] font-semibold text-muted">
                                                        {index + 1}
                                                    </span>
                                                    <div>
                                                        <p className="text-sm font-semibold text-ink">
                                                            {localizedLabel(
                                                                step.title,
                                                            )}
                                                        </p>
                                                        <p className="mt-0.5 text-sm leading-relaxed text-muted">
                                                            {localizedLabel(
                                                                step.text,
                                                            )}
                                                        </p>
                                                    </div>
                                                </li>
                                            ),
                                        )}
                                    </ol>
                                )}
                            </div>

                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                    Warranty policy
                                </p>
                                <div className="mt-2 border border-line bg-mist/30 p-4">
                                    <p className="text-sm font-semibold text-ink">
                                        {localizedLabel(
                                            service.warrantyPolicy.title,
                                            'Warranty',
                                        )}
                                    </p>
                                    <ul className="mt-2 space-y-1 text-sm text-muted">
                                        {service.warrantyPolicy.points.map(
                                            (point, index) => (
                                                <li key={index}>
                                                    · {localizedLabel(point)}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </div>

                                {service.brands.length > 0 ? (
                                    <div className="mt-4">
                                        <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                            Brands
                                        </p>
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                            {service.brands.map((brand) => (
                                                <Badge key={brand} tone="slate">
                                                    {brand}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}
                            </div>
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
                                FAQs & reviews
                            </h2>
                        </div>
                        <div className="space-y-5 p-5">
                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                    FAQs
                                </p>
                                {service.faqs.length === 0 ? (
                                    <p className="mt-2 text-sm text-muted">
                                        No FAQs added.
                                    </p>
                                ) : (
                                    <div className="mt-2 space-y-3">
                                        {service.faqs.map((faq, index) => (
                                            <div
                                                key={index}
                                                className="border border-line p-3.5"
                                            >
                                                <p className="text-sm font-semibold text-ink">
                                                    {localizedLabel(faq.q)}
                                                </p>
                                                <p className="mt-1 text-sm leading-relaxed text-muted">
                                                    {localizedLabel(faq.a)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="border-t border-line pt-4">
                                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                    Reviews
                                </p>
                                {service.reviews.length === 0 ? (
                                    <p className="mt-2 text-sm text-muted">
                                        No reviews added yet.
                                    </p>
                                ) : (
                                    <div className="mt-2 space-y-3">
                                        {service.reviews.map(
                                            (review, index) => (
                                                <div
                                                    key={index}
                                                    className="border border-line p-4"
                                                >
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <p className="text-sm font-semibold text-ink">
                                                            {localizedLabel(
                                                                review.name,
                                                            )}
                                                            <span className="ml-2 font-normal text-muted">
                                                                {localizedLabel(
                                                                    review.car,
                                                                    '',
                                                                )}
                                                            </span>
                                                        </p>
                                                        <span className="text-xs font-semibold text-brand">
                                                            {review.rating}/5
                                                        </span>
                                                    </div>
                                                    <p className="mt-2 text-sm leading-relaxed text-muted">
                                                        {localizedLabel(
                                                            review.comment,
                                                        )}
                                                    </p>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}
                            </div>

                            {service.relatedSlugs.length > 0 ? (
                                <div className="border-t border-line pt-4">
                                    <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                                        Related services
                                    </p>
                                    <p className="mt-1.5 font-mono text-sm text-ink">
                                        {service.relatedSlugs.join(', ')}
                                    </p>
                                </div>
                            ) : null}
                        </div>
                    </section>
                </div>

                <aside className="space-y-6">
                    <section className={cardClass}>
                        <div className="border-b border-line px-5 py-4">
                            <h2 className="headline text-xl text-ink">
                                Service info
                            </h2>
                        </div>
                        <dl className="divide-y divide-line text-sm">
                            <DetailRow label="Service ID">
                                <span className="font-mono">
                                    #{service.id}
                                </span>
                            </DetailRow>
                            <DetailRow label="Slug">
                                <span className="font-mono">
                                    /{service.slug}
                                </span>
                            </DetailRow>
                            <DetailRow label="Category">
                                {localizedLabel(service.category)}
                            </DetailRow>
                            <DetailRow label="Sort order">
                                {service.sortOrder}
                            </DetailRow>
                            <DetailRow label="Icon key">
                                {service.icon || '—'}
                            </DetailRow>
                            <DetailRow label="Rating">
                                {Number(service.ratingAverage).toFixed(1)} / 5
                                ({service.ratingCount})
                            </DetailRow>
                            <DetailRow label="Visibility">
                                <Badge
                                    tone={service.isActive ? 'green' : 'slate'}
                                >
                                    {service.isActive ? 'Active' : 'Inactive'}
                                </Badge>
                            </DetailRow>
                            <DetailRow label="Created">
                                {formatDateTime(service.createdAt)}
                            </DetailRow>
                            <DetailRow label="Last updated">
                                {formatDateTime(service.updatedAt)}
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
                                {localizedLabel(service.metaTitle)}
                            </DetailRow>
                            <DetailRow label="Meta description">
                                {localizedLabel(service.metaDescription)}
                            </DetailRow>
                        </dl>
                    </section>
                </aside>
            </div>
        </>
    );
}

ServiceShow.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default ServiceShow;
