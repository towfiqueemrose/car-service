import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import {
    btnPrimary,
    btnSecondary,
    cardClass,
    Field,
    inputClass,
} from '@/components/admin/AdminUi';

export type RoleOption = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
};

export type AdminUserRecord = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    isAdmin: boolean;
    roles: { id: number; name: string; slug: string }[];
    createdAt: string | null;
};

type UserFormData = {
    name: string;
    email: string;
    phone: string;
    password: string;
    password_confirmation: string;
    roles: number[];
};

export function UserForm({
    user,
    currentUserId,
    roles,
    storeUrl,
    updateUrl,
    cancelUrl,
}: {
    user: AdminUserRecord | null;
    currentUserId: number | null;
    roles: RoleOption[];
    storeUrl: string;
    updateUrl?: string;
    cancelUrl: string;
}) {
    const isSelf = user !== null && user.id === currentUserId;
    const form = useForm<UserFormData>({
        name: user?.name ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
        password: '',
        password_confirmation: '',
        roles: user?.roles.map((role) => role.id) ?? [],
    });
    const { data, setData } = form;

    const toggleRole = (roleId: number) => {
        setData(
            'roles',
            data.roles.includes(roleId)
                ? data.roles.filter((id) => id !== roleId)
                : [...data.roles, roleId],
        );
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (user && updateUrl) {
            form.put(updateUrl);
        } else {
            form.post(storeUrl);
        }
    };

    return (
        <form onSubmit={submit} className="max-w-4xl space-y-6">
            <section className={cardClass}>
                <div className="border-b border-line px-5 py-4">
                    <h2 className="headline text-lg text-ink">
                        Account details
                    </h2>
                </div>
                <div className="grid gap-4 p-5 md:grid-cols-2">
                    <Field
                        label="Full name"
                        htmlFor="user-name"
                        required
                        error={form.errors.name}
                    >
                        <input
                            id="user-name"
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Email address"
                        htmlFor="user-email"
                        required
                        error={form.errors.email}
                    >
                        <input
                            id="user-email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Phone number"
                        htmlFor="user-phone"
                        error={form.errors.phone}
                    >
                        <input
                            id="user-phone"
                            type="tel"
                            dir="ltr"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                </div>
            </section>

            <section className={cardClass}>
                <div className="border-b border-line px-5 py-4">
                    <h2 className="headline text-lg text-ink">
                        Roles & access
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                        Roles decide which admin sections this user can open.
                        Leave all unchecked for a customer account with no admin
                        access. Super Admin bypasses every permission.
                    </p>
                </div>
                <div className="p-5">
                    <div className="grid gap-2 sm:grid-cols-2">
                        {roles.map((role) => {
                            const lockedSelf =
                                isSelf && role.slug === 'super-admin';
                            const checked = data.roles.includes(role.id);

                            return (
                                <label
                                    key={role.id}
                                    className={`flex items-start gap-3 border p-3 transition-colors ${
                                        checked
                                            ? 'border-brand/50 bg-brand-soft/40'
                                            : 'border-line bg-white'
                                    } ${
                                        lockedSelf
                                            ? 'cursor-not-allowed opacity-70'
                                            : 'cursor-pointer hover:border-ink/30'
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        disabled={lockedSelf}
                                        onChange={() => toggleRole(role.id)}
                                        className="mt-0.5 h-4 w-4 cursor-pointer accent-brand"
                                    />
                                    <span className="min-w-0">
                                        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                                            {role.name}
                                            <span className="font-mono text-[10px] font-normal text-muted">
                                                {role.slug}
                                            </span>
                                        </span>
                                        {role.description ? (
                                            <span className="mt-1 block text-xs leading-relaxed text-muted">
                                                {role.description}
                                            </span>
                                        ) : null}
                                        {lockedSelf ? (
                                            <span className="mt-1 block text-[11px] font-semibold text-brand">
                                                Your own super admin role cannot
                                                be removed.
                                            </span>
                                        ) : null}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                    {form.errors.roles ? (
                        <p className="mt-2 text-xs text-red-600">
                            {form.errors.roles}
                        </p>
                    ) : null}
                    {data.roles.length === 0 ? (
                        <p className="mt-3 border border-dashed border-line px-3 py-2 text-xs text-muted">
                            No role selected — this account will be saved as a
                            customer and cannot sign in to the admin console.
                        </p>
                    ) : null}
                </div>
            </section>

            <section className={cardClass}>
                <div className="border-b border-line px-5 py-4">
                    <h2 className="headline text-lg text-ink">
                        {user ? 'Change password' : 'Password'}
                    </h2>
                    {user ? (
                        <p className="mt-1 text-xs text-muted">
                            Leave these blank to keep the current password.
                        </p>
                    ) : null}
                </div>
                <div className="grid gap-4 p-5 md:grid-cols-2">
                    <Field
                        label={user ? 'New password' : 'Password'}
                        htmlFor="user-password"
                        required={!user}
                        error={form.errors.password}
                    >
                        <input
                            id="user-password"
                            type="password"
                            autoComplete="new-password"
                            value={data.password}
                            onChange={(e) =>
                                setData('password', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Confirm password"
                        htmlFor="user-password-confirmation"
                        required={!user}
                        error={form.errors.password_confirmation}
                    >
                        <input
                            id="user-password-confirmation"
                            type="password"
                            autoComplete="new-password"
                            value={data.password_confirmation}
                            onChange={(e) =>
                                setData('password_confirmation', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                </div>
            </section>

            <div className="flex flex-wrap items-center justify-end gap-3">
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
                        : user
                          ? 'Update user'
                          : 'Create user'}
                </button>
            </div>
        </form>
    );
}
