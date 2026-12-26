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
import type { Localized, Paginator } from '@/lib/adminTypes';
import {
    create as servicesCreate,
    destroy as servicesDestroy,
    edit as servicesEdit,
    index as servicesIndex,
} from '@/routes/admin/services';

type ServiceRow = {
    id: number;
    slug: string;
    title: Localized;
    category: Localized;
    priceFrom: number;
    estimatedTime: Localized;
    bannerImage: string | null;
    isActive: boolean;
    sortOrder: number;
};

type Props = {
    services: Paginator<ServiceRow>;
    filters: { q: string; category: string; status: string };
    categories: { id: number; name: Localized }[];
};

function ServicesIndex({ services, filters, categories }: Props) {
    const [values, setValues] = useState(filters);
    const { can } = useAdminPermissions();

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.get(
            servicesIndex().url,
            Object.fromEntries(
                Object.entries(values).filter(([, value]) => value !== ''),
            ),
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Services — Admin" />
            <AdminPageHeader
                eyebrow="Catalog"
                title="Services"
                description="Manage service detail pages and the booking service list."
                actions={
                    can('services.create') ? (
                        <Link
                            href={servicesCreate().url}
                            className={btnPrimary}
                        >
                            + Add service
                        </Link>
                    ) : null
                }
            />

            <form
                onSubmit={applyFilters}
                className={`${cardClass} mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4`}
            >
                <input
                    type="search"
                    placeholder="Search title or slug…"
                    value={values.q}
                    onChange={(e) =>
                        setValues({ ...values, q: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Search services"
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
                    value={values.status}
                    onChange={(e) =>
                        setValues({ ...values, status: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Filter by status"
                >
                    <option value="">Any status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
                <div className="flex items-center gap-2">
                    <button type="submit" className={btnPrimary}>
                        Apply
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setValues({ q: '', category: '', status: '' });
                            router.get(
                                servicesIndex().url,
                                {},
                                { preserveState: true, replace: true },
                            );
                        }}
                        className={btnSecondary}
                    >
                        Reset
                    </button>
                </div>
            </form>

            <div className={cardClass}>
                <div className="admin-no-scrollbar hidden overflow-x-auto xl:block">
                    <table className="w-full min-w-[820px] text-left">
                        <thead className="bg-mist/60 text-xs tracking-[0.08em] text-muted uppercase">
                            <tr>
                                <th className="px-4 py-3 font-semibold">
                                    Service
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Category
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    From
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Duration
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Status
                                </th>
                                <th className="px-4 py-3 text-right font-semibold">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {services.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-12 text-center text-sm text-muted"
                                    >
                                        No services match these filters.
                                    </td>
                                </tr>
                            ) : null}
                            {services.data.map((service) => (
                                <tr key={service.id} className="align-middle">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            {service.bannerImage ? (
                                                <img
                                                    src={service.bannerImage}
                                                    alt=""
                                                    className="h-12 w-16 shrink-0 border border-line bg-mist object-cover"
                                                />
                                            ) : null}
                                            <div className="min-w-0">
                                                <p className="max-w-[280px] truncate text-sm font-semibold text-ink">
                                                    {service.title.en}
                                                </p>
                                                <p className="mt-0.5 font-mono text-sm text-muted">
                                                    /{service.slug} · sort{' '}
                                                    {service.sortOrder}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-ink">
                                        {service.category.en}
                                    </td>
                                    <td className="px-4 py-3 text-sm font-semibold whitespace-nowrap text-ink">
                                        ৳{service.priceFrom.toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3 text-sm text-muted">
                                        {service.estimatedTime.en}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            tone={
                                                service.isActive
                                                    ? 'green'
                                                    : 'slate'
                                            }
                                        >
                                            {service.isActive
                                                ? 'Active'
                                                : 'Inactive'}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-3">
                                            {can('services.update') ? (
                                                <Link
                                                    href={
                                                        servicesEdit(service.id)
                                                            .url
                                                    }
                                                    className="text-sm font-semibold text-brand hover:text-ink"
                                                >
                                                    Edit
                                                </Link>
                                            ) : null}
                                            {can('services.delete') ? (
                                                <DeleteButton
                                                    url={
                                                        servicesDestroy(
                                                            service.id,
                                                        ).url
                                                    }
                                                    title="Delete this service?"
                                                    description={`“${service.title.en}” will be removed from the website.`}
                                                />
                                            ) : null}
                                            {!can('services.update') &&
                                            !can('services.delete') ? (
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
                    {services.data.length === 0 ? (
                        <p className="px-4 py-10 text-center text-sm text-muted">
                            No services match these filters.
                        </p>
                    ) : null}
                    {services.data.map((service) => (
                        <div key={service.id} className="p-4">
                            <div className="flex items-start gap-3">
                                {service.bannerImage ? (
                                    <img
                                        src={service.bannerImage}
                                        alt=""
                                        className="h-14 w-20 shrink-0 border border-line bg-mist object-cover"
                                    />
                                ) : null}
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold break-words text-ink">
                                        {service.title.en}
                                    </p>
                                    <p className="mt-0.5 font-mono text-sm break-all text-muted">
                                        /{service.slug} · sort{' '}
                                        {service.sortOrder}
                                    </p>
                                    <div className="mt-2">
                                        <Badge
                                            tone={
                                                service.isActive
                                                    ? 'green'
                                                    : 'slate'
                                            }
                                        >
                                            {service.isActive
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
                                        {service.category.en}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted">
                                        Starting price
                                    </dt>
                                    <dd className="font-semibold text-ink">
                                        ৳{service.priceFrom.toLocaleString()}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted">Duration</dt>
                                    <dd className="text-ink">
                                        {service.estimatedTime.en}
                                    </dd>
                                </div>
                            </dl>
                            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-line pt-3">
                                {can('services.update') ? (
                                    <Link
                                        href={servicesEdit(service.id).url}
                                        className="text-sm font-semibold text-brand hover:text-ink"
                                    >
                                        Edit
                                    </Link>
                                ) : null}
                                {can('services.delete') ? (
                                    <DeleteButton
                                        url={servicesDestroy(service.id).url}
                                        title="Delete this service?"
                                        description={`“${service.title.en}” will be removed from the website.`}
                                    />
                                ) : null}
                                {!can('services.update') &&
                                !can('services.delete') ? (
                                    <span className="text-sm text-muted/60">
                                        —
                                    </span>
                                ) : null}
                            </div>
                        </div>
                    ))}
                </div>

                <Pagination paginator={services} />
            </div>
        </>
    );
}

ServicesIndex.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default ServicesIndex;
