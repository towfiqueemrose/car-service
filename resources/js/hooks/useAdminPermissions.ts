import { usePage } from '@inertiajs/react';
import type { AdminUser } from '@/lib/adminTypes';

export function useAdminPermissions() {
    const { auth } = usePage<{ auth?: { user?: AdminUser | null } }>().props;
    const user = auth?.user ?? null;
    const permissions = user?.permissions ?? [];

    const can = (permission: string): boolean =>
        user?.is_super_admin === true || permissions.includes(permission);

    return { user, permissions, can };
}
