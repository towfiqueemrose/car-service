import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import {
    UserForm,
    type AdminUserRecord,
    type RoleOption,
} from '@/components/admin/UserForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import {
    index as usersIndex,
    store as usersStore,
    update as usersUpdate,
} from '@/routes/admin/users';

type Props = {
    user: AdminUserRecord;
    roles: RoleOption[];
    currentUserId: number | null;
};

function UserEdit({ user, roles, currentUserId }: Props) {
    return (
        <>
            <Head title={`Edit ${user.name} — Admin`} />
            <AdminPageHeader
                eyebrow="Access"
                title="Edit user"
                description={`Editing ${user.name} (${user.email}).`}
            />
            <UserForm
                user={user}
                currentUserId={currentUserId}
                roles={roles}
                storeUrl={usersStore().url}
                updateUrl={usersUpdate(user.id).url}
                cancelUrl={usersIndex().url}
            />
        </>
    );
}

UserEdit.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default UserEdit;
