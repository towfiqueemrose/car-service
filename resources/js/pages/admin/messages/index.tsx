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
import { humanize, messageTones, type Paginator } from '@/lib/adminTypes';
import {
    destroy as messagesDestroy,
    edit as messagesEdit,
    index as messagesIndex,
} from '@/routes/admin/messages';

type MessageRow = {
    id: number;
    reference: string;
    name: string;
    phone: string;
    email: string | null;
    car: string;
    service: string;
    preferredDate: string | null;
    slot: string | null;
    message: string | null;
    status: string;
    createdAt: string | null;
};

type Props = {
    messages: Paginator<MessageRow>;
    filters: { q: string; status: string };
    statuses: string[];
};

function MessagesIndex({ messages, filters, statuses }: Props) {
    const [values, setValues] = useState(filters);
    const { can } = useAdminPermissions();

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.get(
            messagesIndex().url,
            Object.fromEntries(
                Object.entries(values).filter(([, value]) => value !== ''),
            ),
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Messages — Admin" />
            <AdminPageHeader
                eyebrow="Inbox"
                title="Contact messages"
                description="Inquiries submitted from the public contact form."
            />

            <form
                onSubmit={applyFilters}
                className={`${cardClass} mb-5 grid gap-3 p-4 sm:grid-cols-[1fr_200px_auto_auto]`}
            >
                <input
                    type="search"
                    placeholder="Search reference, name, phone or message…"
                    value={values.q}
                    onChange={(e) =>
                        setValues({ ...values, q: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Search messages"
                />
                <select
                    value={values.status}
                    onChange={(e) =>
                        setValues({ ...values, status: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Filter by status"
                >
                    <option value="">All statuses</option>
                    {statuses.map((status) => (
                        <option key={status} value={status}>
                            {humanize(status)}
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
                            messagesIndex().url,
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
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left">
                        <thead className="bg-mist/60 text-[11px] tracking-[0.08em] text-muted uppercase">
                            <tr>
                                <th className="px-4 py-3 font-semibold">
                                    Reference
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    From
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Request
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Message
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
                            {messages.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-12 text-center text-sm text-muted"
                                    >
                                        No messages match these filters.
                                    </td>
                                </tr>
                            ) : null}
                            {messages.data.map((message) => (
                                <tr key={message.id} className="align-middle">
                                    <td className="px-4 py-3">
                                        <p className="font-mono text-xs font-semibold text-ink">
                                            {message.reference}
                                        </p>
                                        <p className="mt-1 text-[11px] text-muted">
                                            {message.createdAt}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="text-sm font-semibold text-ink">
                                            {message.name}
                                        </p>
                                        <p
                                            className="text-xs text-muted"
                                            dir="ltr"
                                        >
                                            {message.phone}
                                        </p>
                                        <p className="text-xs text-muted">
                                            {message.car}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-muted">
                                        <p className="text-ink">
                                            {message.service}
                                        </p>
                                        {message.preferredDate ? (
                                            <p className="mt-0.5">
                                                {message.preferredDate} ·{' '}
                                                {message.slot}
                                            </p>
                                        ) : null}
                                    </td>
                                    <td className="max-w-[240px] px-4 py-3 text-xs leading-relaxed text-muted">
                                        <p className="line-clamp-2">
                                            {message.message || '—'}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            tone={
                                                (messageTones[message.status] ??
                                                    'slate') as never
                                            }
                                        >
                                            {humanize(message.status)}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-3">
                                            {can('messages.update') ? (
                                                <Link
                                                    href={
                                                        messagesEdit(message.id)
                                                            .url
                                                    }
                                                    className="text-xs font-semibold text-brand hover:text-ink"
                                                >
                                                    Open
                                                </Link>
                                            ) : null}
                                            {can('messages.delete') ? (
                                                <DeleteButton
                                                    url={
                                                        messagesDestroy(
                                                            message.id,
                                                        ).url
                                                    }
                                                    title="Delete this message?"
                                                    description={`Message ${message.reference} from ${message.name} will be permanently removed.`}
                                                />
                                            ) : null}
                                            {!can('messages.update') &&
                                            !can('messages.delete') ? (
                                                <span className="text-xs text-muted/60">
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
                <Pagination paginator={messages} />
            </div>
        </>
    );
}

MessagesIndex.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default MessagesIndex;
