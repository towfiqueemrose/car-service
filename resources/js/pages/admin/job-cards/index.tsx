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
import { humanize, jobTones, type Paginator } from '@/lib/adminTypes';
import {
    create as jobCardsCreate,
    destroy as jobCardsDestroy,
    edit as jobCardsEdit,
    index as jobCardsIndex,
} from '@/routes/admin/job-cards';

type JobCardRow = {
    id: number;
    jobCardId: string;
    customerName: string;
    vehicle: string;
    registration: string;
    status: string;
    eta: string | null;
    estimateId: string | null;
    updatedAt: string | null;
};

type Props = {
    jobCards: Paginator<JobCardRow>;
    filters: { q: string; status: string };
    stages: string[];
};

function JobCardsIndex({ jobCards, filters, stages }: Props) {
    const [values, setValues] = useState(filters);
    const { can } = useAdminPermissions();

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.get(
            jobCardsIndex().url,
            Object.fromEntries(
                Object.entries(values).filter(([, value]) => value !== ''),
            ),
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Job Cards — Admin" />
            <AdminPageHeader
                eyebrow="Workshop"
                title="Job cards"
                description="Live service tracking records shown on /track-service."
                actions={
                    can('job-cards.create') ? (
                        <Link
                            href={jobCardsCreate().url}
                            className={btnPrimary}
                        >
                            + New job card
                        </Link>
                    ) : null
                }
            />

            <form
                onSubmit={applyFilters}
                className={`${cardClass} mb-5 grid gap-3 p-4 sm:grid-cols-[1fr_220px_auto_auto]`}
            >
                <input
                    type="search"
                    placeholder="Search job card, customer, phone, registration…"
                    value={values.q}
                    onChange={(e) =>
                        setValues({ ...values, q: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Search job cards"
                />
                <select
                    value={values.status}
                    onChange={(e) =>
                        setValues({ ...values, status: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Filter by stage"
                >
                    <option value="">All stages</option>
                    {stages.map((stage) => (
                        <option key={stage} value={stage}>
                            {humanize(stage)}
                        </option>
                    ))}
                </select>
                <button type="submit" className={btnPrimary}>
                    Apply
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setValues({ q: '', status: '' });
                        router.get(
                            jobCardsIndex().url,
                            {},
                            { preserveState: true, replace: true },
                        );
                    }}
                    className={btnSecondary}
                >
                    Reset
                </button>
            </form>

            <div className={cardClass}>
                <div className="admin-no-scrollbar hidden overflow-x-auto xl:block">
                    <table className="w-full min-w-[900px] text-left">
                        <thead className="bg-mist/60 text-xs tracking-[0.08em] text-muted uppercase">
                            <tr>
                                <th className="px-4 py-3 font-semibold">
                                    Job card
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Customer
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Vehicle
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Stage
                                </th>
                                <th className="px-4 py-3 font-semibold">ETA</th>
                                <th className="px-4 py-3 text-right font-semibold">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {jobCards.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-12 text-center text-sm text-muted"
                                    >
                                        No job cards match these filters.
                                    </td>
                                </tr>
                            ) : null}
                            {jobCards.data.map((card) => (
                                <tr key={card.id} className="align-middle">
                                    <td className="px-4 py-3">
                                        <p className="font-mono text-sm font-semibold text-ink">
                                            {card.jobCardId}
                                        </p>
                                        {card.estimateId ? (
                                            <p className="mt-0.5 text-sm text-muted">
                                                Estimate {card.estimateId}
                                            </p>
                                        ) : null}
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="text-sm font-semibold text-ink">
                                            {card.customerName}
                                        </p>
                                        <p className="text-sm text-muted">
                                            {card.updatedAt}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-ink">
                                        <p>{card.vehicle}</p>
                                        <p className="text-sm tracking-[0.04em] text-muted">
                                            {card.registration}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            tone={
                                                (jobTones[card.status] ??
                                                    'slate') as never
                                            }
                                        >
                                            {humanize(card.status)}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-muted">
                                        {card.eta ?? '—'}
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-3">
                                            {can('job-cards.update') ? (
                                                <Link
                                                    href={
                                                        jobCardsEdit(card.id)
                                                            .url
                                                    }
                                                    className="text-sm font-semibold text-brand hover:text-ink"
                                                >
                                                    Edit
                                                </Link>
                                            ) : null}
                                            {can('job-cards.delete') ? (
                                                <DeleteButton
                                                    url={
                                                        jobCardsDestroy(card.id)
                                                            .url
                                                    }
                                                    title="Delete this job card?"
                                                    description={`Job card ${card.jobCardId} will be permanently removed, and public tracking for it will stop working.`}
                                                />
                                            ) : null}
                                            {!can('job-cards.update') &&
                                            !can('job-cards.delete') ? (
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
                    {jobCards.data.length === 0 ? (
                        <p className="px-4 py-10 text-center text-sm text-muted">
                            No job cards match these filters.
                        </p>
                    ) : null}
                    {jobCards.data.map((card) => (
                        <div key={card.id} className="p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-mono text-sm font-semibold text-ink">
                                        {card.jobCardId}
                                    </p>
                                    {card.estimateId ? (
                                        <p className="mt-0.5 text-sm text-muted">
                                            Estimate {card.estimateId}
                                        </p>
                                    ) : null}
                                </div>
                                <Badge
                                    tone={
                                        (jobTones[card.status] ??
                                            'slate') as never
                                    }
                                >
                                    {humanize(card.status)}
                                </Badge>
                            </div>
                            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3 text-sm">
                                <div>
                                    <dt className="text-muted">Customer</dt>
                                    <dd className="font-semibold text-ink">
                                        {card.customerName}
                                    </dd>
                                    <dd className="text-muted">
                                        {card.updatedAt}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted">Vehicle</dt>
                                    <dd className="text-ink">{card.vehicle}</dd>
                                    <dd className="tracking-[0.04em] text-muted">
                                        {card.registration}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted">ETA</dt>
                                    <dd className="text-ink">
                                        {card.eta ?? '—'}
                                    </dd>
                                </div>
                            </dl>
                            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-line pt-3">
                                {can('job-cards.update') ? (
                                    <Link
                                        href={jobCardsEdit(card.id).url}
                                        className="text-sm font-semibold text-brand hover:text-ink"
                                    >
                                        Edit
                                    </Link>
                                ) : null}
                                {can('job-cards.delete') ? (
                                    <DeleteButton
                                        url={jobCardsDestroy(card.id).url}
                                        title="Delete this job card?"
                                        description={`Job card ${card.jobCardId} will be permanently removed, and public tracking for it will stop working.`}
                                    />
                                ) : null}
                                {!can('job-cards.update') &&
                                !can('job-cards.delete') ? (
                                    <span className="text-sm text-muted/60">
                                        —
                                    </span>
                                ) : null}
                            </div>
                        </div>
                    ))}
                </div>

                <Pagination paginator={jobCards} />
            </div>
        </>
    );
}

JobCardsIndex.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default JobCardsIndex;
