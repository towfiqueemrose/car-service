import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import {
    ActionMenu,
    AdminPageHeader,
    btnPrimary,
    btnSecondary,
    cardClass,
    inputClass,
    Pagination,
    type ActionMenuItem,
} from '@/components/admin/AdminUi';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Paginator } from '@/lib/adminTypes';
import {
    destroy as clientsDestroy,
    edit as clientsEdit,
    index as clientsIndex,
} from '@/routes/admin/clients';

type ClientRow = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    createdAt: string | null;
};

type Props = {
    clients: Paginator<ClientRow>;
    filters: { q: string };
};

function ClientsIndex({ clients, filters }: Props) {
    const [values, setValues] = useState(filters);
    const { can } = useAdminPermissions();

    const actions = (client: ClientRow): ActionMenuItem[] => {
        const items: ActionMenuItem[] = [];

        if (can('users.update')) {
            items.push({ label: 'Edit', href: clientsEdit(client.id).url });
        }

        if (can('users.delete')) {
            items.push({
                type: 'delete',
                url: clientsDestroy(client.id).url,
                title: 'Delete this client?',
                description: `${client.name} (${client.email}) will be permanently removed.`,
            });
        }

        return items;
    };

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.get(
            clientsIndex().url,
            Object.fromEntries(
                Object.entries(values).filter(([, value]) => value !== ''),
            ),
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Clients — Admin" />
            <AdminPageHeader
                eyebrow="Clients"
                title="Clients"
                description="Manage customer/client accounts separately from admin users."
            />

            <form
                onSubmit={applyFilters}
                className={`${cardClass} mb-5 grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto]`}
            >
                <input
                    type="search"
                    placeholder="Search name, email or phone…"
                    value={values.q}
                    onChange={(e) => setValues({ ...values, q: e.target.value })}
                    className={inputClass}
                    aria-label="Search clients"
                />
                <button type="submit" className={btnPrimary}>
                    Apply
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setValues({ q: '' });
                        router.get(clientsIndex().url, {}, { preserveState: true, replace: true });
                    }}
                    className={btnSecondary}
                >
                    Reset
                </button>
            </form>

            <div className={cardClass}>
                <div className="admin-no-scrollbar hidden overflow-x-auto xl:block">
                    <table className="w-full min-w-[720px] text-left">
                        <thead className="bg-mist/60 text-xs tracking-[0.08em] text-muted uppercase">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Client</th>
                                <th className="px-4 py-3 font-semibold">Phone</th>
                                <th className="px-4 py-3 font-semibold">Added</th>
                                <th className="px-4 py-3 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {clients.data.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-4 py-12 text-center text-sm text-muted">
                                        No clients found.
                                    </td>
                                </tr>
                            ) : null}
                            {clients.data.map((client) => {
                                const rowActions = actions(client);
                                return (
                                    <tr key={client.id} className="align-middle">
                                        <td className="px-4 py-3">
                                            <p className="text-sm font-semibold text-ink">{client.name}</p>
                                            <p className="text-sm text-muted">{client.email}</p>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-muted" dir="ltr">
                                            {client.phone ?? '—'}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-muted">{client.createdAt}</td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap">
                                            <div className="inline-flex justify-end">
                                                {rowActions.length > 0 ? (
                                                    <ActionMenu items={rowActions} label={`Actions for ${client.name}`} />
                                                ) : (
                                                    <span className="text-sm text-muted/60">—</span>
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
                    {clients.data.length === 0 ? (
                        <p className="px-4 py-10 text-center text-sm text-muted">No clients found.</p>
                    ) : null}
                    {clients.data.map((client) => {
                        const rowActions = actions(client);
                        return (
                            <div key={client.id} className="space-y-3 p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-semibold text-ink">{client.name}</p>
                                        <p className="text-sm text-muted">{client.email}</p>
                                    </div>
                                    {rowActions.length > 0 ? <ActionMenu items={rowActions} label={`Actions for ${client.name}`} /> : null}
                                </div>
                                <p className="text-sm text-muted" dir="ltr">{client.phone ?? '—'}</p>
                            </div>
                        );
                    })}
                </div>
                <div className="border-t border-line px-4">
                    <Pagination paginator={clients} />
                </div>
            </div>
        </>
    );
}

ClientsIndex.layout = (page: ReactNode) => <AdminLayout title="Clients">{page}</AdminLayout>;

export default ClientsIndex;
