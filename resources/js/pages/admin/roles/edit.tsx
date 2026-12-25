import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import {
    RoleForm,
    type AdminRole,
    type PermissionGroup,
} from '@/components/admin/RoleForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import {
    index as rolesIndex,
    update as rolesUpdate,
} from '@/routes/admin/roles';

type Props = {
    role: AdminRole;
    permissionGroups: PermissionGroup[];
    allPermissionIds: number[];
};

function RoleEdit({ role, permissionGroups, allPermissionIds }: Props) {
    return (
        <>
            <Head title={`Edit ${role.name} — Admin`} />
            <AdminPageHeader
                eyebrow="Access control"
                title="Edit role"
                description={`Editing “${role.name}” (${role.slug}) — currently assigned to ${role.usersCount} user${role.usersCount === 1 ? '' : 's'}.`}
            />
            <RoleForm
                role={role}
                permissionGroups={permissionGroups}
                allPermissionIds={allPermissionIds}
                storeUrl={rolesUpdate(role.id).url}
                updateUrl={rolesUpdate(role.id).url}
                cancelUrl={rolesIndex().url}
            />
        </>
    );
}

RoleEdit.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default RoleEdit;
