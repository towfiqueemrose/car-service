import { Head, router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import {
    ActionMenu,
    Badge,
    btnPrimary,
    btnSecondary,
    cardClass,
    inputClass,
    Pagination,
    type ActionMenuItem,
} from '@/components/admin/AdminUi';
import { ChatIcon } from '@/components/icons';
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
    car: string | null;
    service: string | null;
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
    stats: Record<string, number>;
};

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

function initialsOf(name: string): string {
    return (
        name
            .split(/\s+/)
            .filter(Boolean)
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase() || '?'
    );
}

function MessagesIndex({ messages, filters, statuses, stats }: Props) {
    const [values, setValues] = useState(filters);
    const { can } = useAdminPermissions();
    const hasFilters = values.q.trim() !== '' || values.status !== '';

    const messageActions = (message: MessageRow): ActionMenuItem[] => {
        const items: ActionMenuItem[] = [];

        if (can('messages.update')) {
            items.push({
                label: 'Open message',
                href: messagesEdit(message.id).url,
            });
        }

        if (can('messages.delete')) {
            items.push({
                type: 'delete',
                url: messagesDestroy(message.id).url,
                title: 'Delete this message?',
                description: `Message ${message.reference} from ${message.name} will be permanently removed.`,
            });
        }

        return items;
    };

    const resetFilters = () => {
        setValues({ q: '', status: '' });
        router.get(
            messagesIndex().url,
            {},
            { preserveState: true, replace: true },
        );
    };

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

    const statCards = [
        { label: 'Total messages', value: stats.total ?? 0, accent: false },
        { label: 'New', value: stats.new ?? 0, accent: true },
        { label: 'Read', value: stats.read ?? 0, accent: false },
        { label: 'Replied', value: stats.replied ?? 0, accent: false },
        { label: 'Archived', value: stats.archived ?? 0, accent: false },
    ];

    return (
        <>
            <Head title="Messages — Admin" />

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
                        Contact inbox
                    </p>
                    <h1 className="headline mt-3 text-3xl text-white sm:text-[2.1rem]">
                        Contact messages
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/55">
                        Inquiries submitted from the public contact form.
                    </p>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                        {statCards.map((card) => (
                            <div
                                key={card.label}
                                className={`border p-4 ${
                                    card.accent
                                        ? 'border-brand/40 bg-brand/10'
                                        : 'border-white/10 bg-white/[0.04]'
                                }`}
                            >
                                <p className="text-[10px] font-semibold tracking-[0.16em] text-white/45 uppercase">
                                    {card.label}
                                </p>
                                <p
                                    className={`headline mt-2 text-2xl tabular-nums ${
                                        card.accent
                                            ? 'text-brand'
                                            : 'text-white'
                                    }`}
                                >
                                    {card.value}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <form onSubmit={applyFilters} className={`${cardClass} mt-6 p-4`}>
                <div className="grid gap-3 sm:grid-cols-[1fr_200px_auto_auto]">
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
                        onClick={resetFilters}
                        className={btnSecondary}
                    >
                        Reset
                    </button>
                </div>
            </form>

            <div className={`${cardClass} mt-5`}>
                {messages.data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                        <span className="flex h-14 w-14 items-center justify-center bg-brand-soft text-brand">
                            <ChatIcon className="h-6 w-6" aria-hidden="true" />
                        </span>
                        <h2 className="headline mt-4 text-xl text-ink">
                            No messages found
                        </h2>
                        <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
                            {hasFilters
                                ? 'Try a different search term or clear the status filter.'
                                : 'Contact form submissions will appear here.'}
                        </p>
                        {hasFilters ? (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className={`${btnSecondary} mt-5`}
                            >
                                Clear filters
                            </button>
                        ) : null}
                    </div>
                ) : (
                    <>
                        <div className="admin-no-scrollbar hidden overflow-x-auto xl:block">
                            <table className="w-full min-w-[960px] text-left">
                                <thead className="bg-mist/60 text-xs tracking-[0.08em] text-muted uppercase">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">
                                            Message
                                        </th>
                                        <th className="px-4 py-3 font-semibold">
                                            From
                                        </th>
                                        <th className="px-4 py-3 font-semibold">
                                            Vehicle & request
                                        </th>
                                        <th className="px-4 py-3 font-semibold">
                                            Preview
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
                                    {messages.data.map((message) => {
                                        const actions = messageActions(message);

                                        return (
                                            <tr
                                                key={message.id}
                                                className={`transition-colors hover:bg-mist/40 ${
                                                    message.status === 'new'
                                                        ? 'bg-brand-soft/20'
                                                        : ''
                                                }`}
                                            >
                                                <td className="px-4 py-4">
                                                    <p className="font-mono text-sm font-semibold text-ink">
                                                        {message.reference}
                                                    </p>
                                                    <p className="mt-1 text-xs text-muted">
                                                        {formatDateTime(
                                                            message.createdAt,
                                                        )}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <div className="flex items-start gap-3">
                                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-ink text-xs font-semibold text-white">
                                                            {initialsOf(
                                                                message.name,
                                                            )}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-semibold text-ink">
                                                                {message.name}
                                                            </p>
                                                            <p
                                                                className="mt-0.5 text-sm text-muted"
                                                                dir="ltr"
                                                            >
                                                                {message.phone}
                                                            </p>
                                                            {message.email ? (
                                                                <p className="text-sm break-all text-muted">
                                                                    {
                                                                        message.email
                                                                    }
                                                                </p>
                                                            ) : null}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 text-sm">
                                                    <p className="font-medium text-ink">
                                                        {message.car ||
                                                            'No vehicle given'}
                                                    </p>
                                                    <p className="mt-0.5 text-muted">
                                                        {message.service ||
                                                            'General inquiry'}
                                                    </p>
                                                    {message.preferredDate ? (
                                                        <p className="mt-0.5 text-xs text-muted">
                                                            {
                                                                message.preferredDate
                                                            }{' '}
                                                            · {message.slot}
                                                        </p>
                                                    ) : null}
                                                </td>
                                                <td className="max-w-[260px] px-4 py-4 text-sm leading-relaxed text-muted">
                                                    <p className="line-clamp-2">
                                                        {message.message ||
                                                            'No message text.'}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <Badge
                                                        tone={
                                                            (messageTones[
                                                                message.status
                                                            ] ??
                                                                'slate') as never
                                                        }
                                                    >
                                                        {humanize(
                                                            message.status,
                                                        )}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-4 text-right whitespace-nowrap">
                                                    <div className="inline-flex justify-end">
                                                        {actions.length > 0 ? (
                                                            <ActionMenu
                                                                items={actions}
                                                                label={`Actions for ${message.reference}`}
                                                            />
                                                        ) : (
                                                            <span className="text-sm text-muted/60">
                                                                —
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="divide-y divide-line xl:hidden">
                            {messages.data.map((message) => {
                                const actions = messageActions(message);

                                return (
                                    <div key={message.id} className="p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="font-mono text-sm font-semibold text-ink">
                                                    {message.reference}
                                                </p>
                                                <p className="mt-0.5 text-xs text-muted">
                                                    {formatDateTime(
                                                        message.createdAt,
                                                    )}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-2">
                                                <Badge
                                                    tone={
                                                        (messageTones[
                                                            message.status
                                                        ] ?? 'slate') as never
                                                    }
                                                >
                                                    {humanize(message.status)}
                                                </Badge>
                                                {actions.length > 0 ? (
                                                    <ActionMenu
                                                        items={actions}
                                                        label={`Actions for ${message.reference}`}
                                                    />
                                                ) : null}
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-start gap-3">
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-ink text-xs font-semibold text-white">
                                                {initialsOf(message.name)}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-ink">
                                                    {message.name}
                                                </p>
                                                <p
                                                    className="text-sm text-muted"
                                                    dir="ltr"
                                                >
                                                    {message.phone}
                                                </p>
                                                {message.email ? (
                                                    <p className="text-sm break-all text-muted">
                                                        {message.email}
                                                    </p>
                                                ) : null}
                                            </div>
                                        </div>

                                        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3 text-sm">
                                            <div>
                                                <dt className="text-muted">
                                                    Vehicle
                                                </dt>
                                                <dd className="text-ink">
                                                    {message.car ||
                                                        'No vehicle given'}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="text-muted">
                                                    Request
                                                </dt>
                                                <dd className="text-ink">
                                                    {message.service ||
                                                        'General inquiry'}
                                                </dd>
                                                {message.preferredDate ? (
                                                    <dd className="text-muted">
                                                        {message.preferredDate}{' '}
                                                        · {message.slot}
                                                    </dd>
                                                ) : null}
                                            </div>
                                        </dl>

                                        {message.message ? (
                                            <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-muted">
                                                {message.message}
                                            </p>
                                        ) : null}
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}

                <Pagination paginator={messages} />
            </div>
        </>
    );
}

MessagesIndex.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default MessagesIndex;
