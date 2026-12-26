import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    AdminPageHeader,
    Badge,
    btnPrimary,
    cardClass,
    DeleteButton,
} from '@/components/admin/AdminUi';
import type { AdminRole } from '@/components/admin/RoleForm';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import {
    create as rolesCreate,
    destroy as rolesDestroy,
    edit as rolesEdit,
} from '@/routes/admin/roles';

type Props = {
    roles: AdminRole[];
};

function RolesIndex({ roles }: Props) {
    const { can } = useAdminPermissions();

    return (
        <>
            <Head title="Roles — Admin" />
            <AdminPageHeader
                eyebrow="Access control"
                title="Roles & permissions"
                description="Define what each team role can view, create, edit and delete across the admin console."
                actions={
                    can('roles.create') ? (
                        <Link href={rolesCreate().url} className={btnPrimary}>
                            + Add role
                        </Link>
                    ) : null
                }
            />

            <div className={cardClass}>
                <div className="admin-no-scrollbar hidden overflow-x-auto xl:block">
                    <table className="w-full min-w-[820px] text-left">
                        <thead className="bg-mist/60 text-xs tracking-[0.08em] text-muted uppercase">
                            <tr>
                                <th className="px-4 py-3 font-semibold">
                                    Role
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Description
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Permissions
                                </th>
                                <th className="px-4 py-3 font-semibold">
                                    Users
                                </th>
                                <th className="px-4 py-3 text-right font-semibold">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {roles.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-12 text-center text-sm text-muted"
                                    >
                                        No roles configured yet.
                                    </td>
                                </tr>
                            ) : null}
                            {roles.map((role) => (
                                <tr key={role.id} className="align-middle">
                                    <td className="px-4 py-3">
                                        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                                            {role.name}
                                            {role.isSystem ? (
                                                <Badge tone="brand">
                                                    System
                                                </Badge>
                                            ) : null}
                                        </p>
                                        <p className="mt-0.5 font-mono text-sm text-muted">
                                            {role.slug}
                                        </p>
                                    </td>
                                    <td className="max-w-[340px] px-4 py-3 text-sm leading-relaxed text-muted">
                                        {role.description || '—'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge
                                            tone={
                                                role.isSystem ? 'brand' : 'blue'
                                            }
                                        >
                                            {role.isSystem
                                                ? 'All permissions'
                                                : role.permissionsCount}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-ink tabular-nums">
                                        {role.usersCount}
                                    </td>
                                    <td className="px-4 py-3 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-3">
                                            {can('roles.update') ? (
                                                <Link
                                                    href={
                                                        rolesEdit(role.id).url
                                                    }
                                                    className="text-sm font-semibold text-brand hover:text-ink"
                                                >
                                                    Edit
                                                </Link>
                                            ) : null}
                                            {can('roles.delete') ? (
                                                role.isSystem ||
                                                role.usersCount > 0 ? (
                                                    <span
                                                        className="text-sm text-muted/50"
                                                        title={
                                                            role.isSystem
                                                                ? 'System roles cannot be deleted.'
                                                                : 'Reassign users before deleting this role.'
                                                        }
                                                    >
                                                        Delete
                                                    </span>
                                                ) : (
                                                    <DeleteButton
                                                        url={
                                                            rolesDestroy(
                                                                role.id,
                                                            ).url
                                                        }
                                                        title="Delete this role?"
                                                        description={`“${role.name}” will be removed. No users are assigned to it.`}
                                                    />
                                                )
                                            ) : null}
                                            {!can('roles.update') &&
                                            !can('roles.delete') ? (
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
                    {roles.length === 0 ? (
                        <p className="px-4 py-10 text-center text-sm text-muted">
                            No roles configured yet.
                        </p>
                    ) : null}
                    {roles.map((role) => (
                        <div key={role.id} className="p-4">
                            <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-semibold text-ink">
                                    {role.name}
                                </p>
                                {role.isSystem ? (
                                    <Badge tone="brand">System</Badge>
                                ) : null}
                            </div>
                            <p className="mt-0.5 font-mono text-sm text-muted">
                                {role.slug}
                            </p>
                            {role.description ? (
                                <p className="mt-2 text-sm leading-relaxed text-muted">
                                    {role.description}
                                </p>
                            ) : null}
                            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                                <Badge tone={role.isSystem ? 'brand' : 'blue'}>
                                    {role.isSystem
                                        ? 'All permissions'
                                        : `${role.permissionsCount} permissions`}
                                </Badge>
                                <Badge tone="slate">
                                    {role.usersCount}{' '}
                                    {role.usersCount === 1 ? 'user' : 'users'}
                                </Badge>
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-line pt-3">
                                {can('roles.update') ? (
                                    <Link
                                        href={rolesEdit(role.id).url}
                                        className="text-sm font-semibold text-brand hover:text-ink"
                                    >
                                        Edit
                                    </Link>
                                ) : null}
                                {can('roles.delete') ? (
                                    role.isSystem || role.usersCount > 0 ? (
                                        <span
                                            className="text-sm text-muted/50"
                                            title={
                                                role.isSystem
                                                    ? 'System roles cannot be deleted.'
                                                    : 'Reassign users before deleting this role.'
                                            }
                                        >
                                            Delete
                                        </span>
                                    ) : (
                                        <DeleteButton
                                            url={rolesDestroy(role.id).url}
                                            title="Delete this role?"
                                            description={`“${role.name}” will be removed. No users are assigned to it.`}
                                        />
                                    )
                                ) : null}
                                {!can('roles.update') &&
                                !can('roles.delete') ? (
                                    <span className="text-sm text-muted/60">
                                        —
                                    </span>
                                ) : null}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

RolesIndex.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default RolesIndex;
