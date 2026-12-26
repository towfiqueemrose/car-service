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
import type { Paginator } from '@/lib/adminTypes';
import {
    create as usersCreate,
    destroy as usersDestroy,
    edit as usersEdit,
    index as usersIndex,
} from '@/routes/admin/users';
import type { RoleOption } from '@/components/admin/UserForm';

type UserRow = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    isAdmin: boolean;
    roles: { id: number; name: string; slug: string }[];
    createdAt: string | null;
};

type Props = {
    users: Paginator<UserRow>;
    filters: { q: string; role: string };
    roles: RoleOption[];
    currentUserId: number | null;
};

function UsersIndex({ users, filters, roles, currentUserId }: Props) {
    const [values, setValues] = useState(filters);
    const { can } = useAdminPermissions();

    const applyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        router.get(
            usersIndex().url,
            Object.fromEntries(
                Object.entries(values).filter(([, value]) => value !== ''),
            ),
            { preserveState: true, replace: true },
        );
    };

    return (
        <>
            <Head title="Users — Admin" />
            <AdminPageHeader
                eyebrow="Access"
                title="Users"
                description="Manage customer records, staff accounts and their roles."
                actions={
                    can('users.create') ? (
                        <Link href={usersCreate().url} className={btnPrimary}>
                            + Add user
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
                    placeholder="Search name, email or phone…"
                    value={values.q}
                    onChange={(e) =>
                        setValues({ ...values, q: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Search users"
                />
                <select
                    value={values.role}
                    onChange={(e) =>
                        setValues({ ...values, role: e.target.value })
                    }
                    className={inputClass}
                    aria-label="Filter by role"
                >
                    <option value="">All roles</option>
                    {roles.map((role) => (
                        <option key={role.id} value={String(role.id)}>
                            {role.name}
                        </option>
                    ))}
                    <option value="none">No role (customer)</option>
                </select>
                <button type="submit" className={btnPrimary}>
                    Apply
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setValues({ q: '', role: '' });
                        router.get(
                            usersIndex().url,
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
                    <table className="w-full min-w-[820px] text-left">
                        <thead className="bg-mist/60 text-xs tracking-[0.08em] text-muted uppercase">
                            <tr>
                                <th className="px-4 py-3 font-semibold">
                                    User
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Phone
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Roles
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Added
                                </th>
                                <th className="px-4 py-3 text-right font-semibold">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {users.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-12 text-center text-sm text-muted"
                                    >
                                        No users match these filters.
                                    </td>
                                </tr>
                            ) : null}
                            {users.data.map((user) => (
                                <tr key={user.id} className="align-middle">
                                    <td className="px-4 py-3">
                                        <p className="text-sm font-semibold text-ink">
                                            {user.name}
                                            {user.id === currentUserId ? (
                                                <span className="ml-2 text-sm font-normal text-muted">
                                                    (you)
                                                </span>
                                            ) : null}
                                        </p>
                                        <p className="text-sm text-muted">
                                            {user.email}
                                        </p>
                                    </td>
                                    <td
                                        className="px-4 py-3 text-sm text-muted"
                                        dir="ltr"
                                    >
                                        {user.phone ?? '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex max-w-[280px] flex-wrap gap-1.5">
                                            {user.roles.map((role) => (
                                                <Badge
                                                    key={role.id}
                                                    tone={
                                                        role.slug ===
                                                        'super-admin'
                                                            ? 'brand'
                                                            : 'blue'
                                                    }
                                                >
                                                    {role.name}
                                                </Badge>
                                            ))}
                                            {user.roles.length === 0 ? (
                                                <Badge tone="slate">
                                                    No role (customer)
                                                </Badge>
                                            ) : null}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-muted">
                                        {user.createdAt}
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-3">
                                            {can('users.update') ? (
                                                <Link
                                                    href={
                                                        usersEdit(user.id).url
                                                    }
                                                    className="text-sm font-semibold text-brand hover:text-ink"
                                                >
                                                    Edit
                                                </Link>
                                            ) : null}
                                            {can('users.delete') ? (
                                                user.id === currentUserId ? (
                                                    <span className="text-sm text-muted/50">
                                                        Delete
                                                    </span>
                                                ) : (
                                                    <DeleteButton
                                                        url={
                                                            usersDestroy(
                                                                user.id,
                                                            ).url
                                                        }
                                                        title="Delete this user?"
                                                        description={`${user.name} (${user.email}) will be permanently removed.`}
                                                    />
                                                )
                                            ) : null}
                                            {!can('users.update') &&
                                            !can('users.delete') ? (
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
                    {users.data.length === 0 ? (
                        <p className="px-4 py-10 text-center text-sm text-muted">
                            No users match these filters.
                        </p>
                    ) : null}
                    {users.data.map((user) => (
                        <div key={user.id} className="p-4">
                            <div className="min-w-0">
                                <p className="text-sm font-semibold break-words text-ink">
                                    {user.name}
                                    {user.id === currentUserId ? (
                                        <span className="ml-2 text-sm font-normal text-muted">
                                            (you)
                                        </span>
                                    ) : null}
                                </p>
                                <p className="text-sm break-all text-muted">
                                    {user.email}
                                </p>
                            </div>
                            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-3 text-sm">
                                <div>
                                    <dt className="text-muted">Phone</dt>
                                    <dd className="text-ink" dir="ltr">
                                        {user.phone ?? '—'}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted">Added</dt>
                                    <dd className="text-ink">
                                        {user.createdAt}
                                    </dd>
                                </div>
                                <div className="col-span-2">
                                    <dt className="text-muted">Roles</dt>
                                    <dd className="mt-1 flex flex-wrap gap-1.5">
                                        {user.roles.map((role) => (
                                            <Badge
                                                key={role.id}
                                                tone={
                                                    role.slug === 'super-admin'
                                                        ? 'brand'
                                                        : 'blue'
                                                }
                                            >
                                                {role.name}
                                            </Badge>
                                        ))}
                                        {user.roles.length === 0 ? (
                                            <Badge tone="slate">
                                                No role (customer)
                                            </Badge>
                                        ) : null}
                                    </dd>
                                </div>
                            </dl>
                            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-line pt-3">
                                {can('users.update') ? (
                                    <Link
                                        href={usersEdit(user.id).url}
                                        className="text-sm font-semibold text-brand hover:text-ink"
                                    >
                                        Edit
                                    </Link>
                                ) : null}
                                {can('users.delete') ? (
                                    user.id === currentUserId ? (
                                        <span className="text-sm text-muted/50">
                                            Delete
                                        </span>
                                    ) : (
                                        <DeleteButton
                                            url={usersDestroy(user.id).url}
                                            title="Delete this user?"
                                            description={`${user.name} (${user.email}) will be permanently removed.`}
                                        />
                                    )
                                ) : null}
                                {!can('users.update') &&
                                !can('users.delete') ? (
                                    <span className="text-sm text-muted/60">
                                        —
                                    </span>
                                ) : null}
                            </div>
                        </div>
                    ))}
                </div>

                <Pagination paginator={users} />
            </div>
        </>
    );
}

UsersIndex.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default UsersIndex;
