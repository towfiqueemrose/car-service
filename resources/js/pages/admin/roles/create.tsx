import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import { RoleForm, type PermissionGroup } from '@/components/admin/RoleForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import { index as rolesIndex, store as rolesStore } from '@/routes/admin/roles';

type Props = {
    permissionGroups: PermissionGroup[];
    allPermissionIds: number[];
};

function RoleCreate({ permissionGroups, allPermissionIds }: Props) {
    return (
        <>
            <Head title="Add Role — Admin" />
            <AdminPageHeader
                eyebrow="Access control"
                title="Add role"
                description="Create a custom role and choose exactly which admin sections it can use."
            />
            <RoleForm
                role={null}
                permissionGroups={permissionGroups}
                allPermissionIds={allPermissionIds}
                storeUrl={rolesStore().url}
                cancelUrl={rolesIndex().url}
            />
        </>
    );
}

RoleCreate.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default RoleCreate;
