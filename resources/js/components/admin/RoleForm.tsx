import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import {
    Badge,
    btnPrimary,
    btnSecondary,
    cardClass,
    Field,
    inputClass,
} from '@/components/admin/AdminUi';

export type PermissionItem = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
};

export type PermissionGroup = {
    module: string;
    permissions: PermissionItem[];
};

export type AdminRole = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    isSystem: boolean;
    permissionsCount: number;
    usersCount: number;
    permissionIds: number[];
};

type RoleFormData = {
    name: string;
    slug: string;
    description: string;
    permissions: number[];
};

export function RoleForm({
    role,
    permissionGroups,
    allPermissionIds,
    storeUrl,
    updateUrl,
    cancelUrl,
}: {
    role: AdminRole | null;
    permissionGroups: PermissionGroup[];
    allPermissionIds: number[];
    storeUrl: string;
    updateUrl?: string;
    cancelUrl: string;
}) {
    const isSystem = role?.isSystem === true;
    const form = useForm<RoleFormData>({
        name: role?.name ?? '',
        slug: role?.slug ?? '',
        description: role?.description ?? '',
        permissions: role
            ? isSystem
                ? allPermissionIds
                : role.permissionIds
            : [],
    });
    const { data, setData } = form;

    const togglePermission = (permissionId: number) => {
        if (isSystem) {
            return;
        }

        setData(
            'permissions',
            data.permissions.includes(permissionId)
                ? data.permissions.filter((id) => id !== permissionId)
                : [...data.permissions, permissionId],
        );
    };

    const toggleModule = (group: PermissionGroup) => {
        if (isSystem) {
            return;
        }

        const ids = group.permissions.map((permission) => permission.id);
        const allSelected = ids.every((id) => data.permissions.includes(id));

        setData(
            'permissions',
            allSelected
                ? data.permissions.filter((id) => !ids.includes(id))
                : Array.from(new Set([...data.permissions, ...ids])),
        );
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (role && updateUrl) {
            form.put(updateUrl);
        } else {
            form.post(storeUrl);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <section className={cardClass}>
                <div className="border-b border-line px-5 py-4">
                    <h2 className="headline text-lg text-ink">Role details</h2>
                </div>
                <div className="grid gap-4 p-5 md:grid-cols-2">
                    <Field
                        label="Role name"
                        htmlFor="role-name"
                        required
                        error={form.errors.name}
                    >
                        <input
                            id="role-name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="e.g. Inventory Coordinator"
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Slug"
                        htmlFor="role-slug"
                        required={!isSystem}
                        hint={
                            isSystem
                                ? 'System role slugs are fixed.'
                                : 'Lowercase identifier, e.g. inventory-coordinator'
                        }
                        error={form.errors.slug}
                    >
                        <input
                            id="role-slug"
                            type="text"
                            value={data.slug}
                            disabled={isSystem}
                            onChange={(e) => setData('slug', e.target.value)}
                            className={`${inputClass} disabled:bg-mist/60 disabled:text-muted`}
                        />
                    </Field>
                    <Field
                        label="Description"
                        htmlFor="role-description"
                        error={form.errors.description}
                        className="md:col-span-2"
                    >
                        <textarea
                            id="role-description"
                            rows={2}
                            value={data.description}
                            onChange={(e) =>
                                setData('description', e.target.value)
                            }
                            placeholder="Short summary of what this role is responsible for."
                            className={inputClass}
                        />
                    </Field>
                </div>
            </section>

            <section className={cardClass}>
                <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="headline text-lg text-ink">
                            Permissions
                        </h2>
                        <p className="mt-1 text-xs text-muted">
                            {isSystem
                                ? 'Super Admin always has every permission and cannot be restricted.'
                                : `${data.permissions.length} of ${allPermissionIds.length} permissions selected.`}
                        </p>
                    </div>
                    {isSystem ? <Badge tone="brand">Full access</Badge> : null}
                </div>

                <div className="grid gap-4 p-5 lg:grid-cols-2">
                    {permissionGroups.map((group) => {
                        const ids = group.permissions.map((p) => p.id);
                        const allSelected = ids.every((id) =>
                            data.permissions.includes(id),
                        );

                        return (
                            <fieldset
                                key={group.module}
                                className="border border-line"
                            >
                                <legend className="sr-only">
                                    {group.module}
                                </legend>
                                <label className="flex cursor-pointer items-center justify-between gap-3 border-b border-line bg-mist/50 px-4 py-2.5">
                                    <span className="text-xs font-semibold tracking-[0.08em] text-ink uppercase">
                                        {group.module}
                                    </span>
                                    <span className="flex items-center gap-2 text-[11px] text-muted">
                                        {allSelected
                                            ? 'All selected'
                                            : 'Select all'}
                                        <input
                                            type="checkbox"
                                            checked={allSelected}
                                            disabled={isSystem}
                                            onChange={() => toggleModule(group)}
                                            className="h-4 w-4 accent-brand"
                                        />
                                    </span>
                                </label>
                                <div className="divide-y divide-line">
                                    {group.permissions.map((permission) => (
                                        <label
                                            key={permission.id}
                                            className={`flex items-start gap-3 px-4 py-3 ${
                                                isSystem
                                                    ? 'cursor-not-allowed'
                                                    : 'cursor-pointer hover:bg-mist/30'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={
                                                    isSystem ||
                                                    data.permissions.includes(
                                                        permission.id,
                                                    )
                                                }
                                                disabled={isSystem}
                                                onChange={() =>
                                                    togglePermission(
                                                        permission.id,
                                                    )
                                                }
                                                className="mt-0.5 h-4 w-4 cursor-pointer accent-brand"
                                            />
                                            <span className="min-w-0">
                                                <span className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-ink">
                                                    {permission.name}
                                                    <code className="text-[10px] text-muted">
                                                        {permission.slug}
                                                    </code>
                                                </span>
                                                {permission.description ? (
                                                    <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                                                        {permission.description}
                                                    </span>
                                                ) : null}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
                        );
                    })}
                </div>

                {form.errors.permissions ? (
                    <p className="px-5 pb-4 text-xs text-red-600">
                        {form.errors.permissions}
                    </p>
                ) : null}
            </section>

            <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-end gap-3 border border-line bg-white/95 px-5 py-3 backdrop-blur">
                {form.hasErrors ? (
                    <p className="mr-auto text-xs font-semibold text-red-600">
                        Please fix the highlighted fields before saving.
                    </p>
                ) : null}
                <Link href={cancelUrl} className={btnSecondary}>
                    Cancel
                </Link>
                <button
                    type="submit"
                    disabled={form.processing}
                    className={btnPrimary}
                >
                    {form.processing
                        ? 'Saving…'
                        : role
                          ? 'Update role'
                          : 'Create role'}
                </button>
            </div>
        </form>
    );
}
