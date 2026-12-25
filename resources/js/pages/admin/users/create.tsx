import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import { UserForm, type RoleOption } from '@/components/admin/UserForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import { index as usersIndex, store as usersStore } from '@/routes/admin/users';

type Props = {
    roles: RoleOption[];
    currentUserId?: number | null;
};

function UserCreate({ roles, currentUserId = null }: Props) {
    return (
        <>
            <Head title="Add User — Admin" />
            <AdminPageHeader
                eyebrow="Access"
                title="Add user"
                description="Create a customer record or a staff account with one or more roles."
            />
            <UserForm
                user={null}
                currentUserId={currentUserId}
                roles={roles}
                storeUrl={usersStore().url}
                cancelUrl={usersIndex().url}
            />
        </>
    );
}

UserCreate.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default UserCreate;
