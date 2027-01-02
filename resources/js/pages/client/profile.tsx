import { Head, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { AuthInput } from '@/components/auth/AuthField';
import { AuthSubmitButton } from '@/components/auth/AuthSubmitButton';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { ClientCard } from '@/components/client/ClientUi';
import { CheckIcon, MailIcon, PhoneIcon, UserIcon } from '@/components/icons';
import { ClientLayout } from '@/layouts/ClientLayout';
import { clientCopy } from '@/lib/clientCopy';
import { formatDate } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import {
    isValidBdMobile,
    isValidEmail,
    MIN_PASSWORD_LENGTH,
} from '@/lib/validation';
import {
    destroy as profileDestroy,
    password as profilePassword,
    update as profileUpdate,
} from '@/routes/client/profile';

type Props = {
    profile: {
        name: string;
        email: string;
        phone: string;
    };
    joinedAt: string | null;
};

type DetailsField = 'name' | 'email' | 'phone';
type DetailsErrors = Partial<Record<DetailsField, string>>;

type PasswordField = 'current_password' | 'password' | 'password_confirmation';
type PasswordErrors = Partial<Record<PasswordField, string>>;

type DeleteErrors = Partial<Record<'password' | 'confirm', string>>;

function Profile({ profile, joinedAt }: Props) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang];
    const t = copy.profile;
    const { props: pageProps } = usePage<{
        flash?: { status?: string | null };
    }>();
    const status = pageProps.flash?.status ?? null;

    const [detailErrors, setDetailErrors] = useState<DetailsErrors>({});
    const {
        data: details,
        setData: setDetails,
        put: putDetails,
        processing: savingDetails,
        errors: detailServerErrors,
        clearErrors: clearDetailServerErrors,
    } = useForm({
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
    });

    const [passwordErrors, setPasswordErrors] = useState<PasswordErrors>({});
    const {
        data: passwordData,
        setData: setPasswordData,
        put: putPassword,
        processing: savingPassword,
        errors: passwordServerErrors,
        reset: resetPassword,
        clearErrors: clearPasswordServerErrors,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const [deleteErrors, setDeleteErrors] = useState<DeleteErrors>({});
    const [deleteConfirmed, setDeleteConfirmed] = useState(false);
    const {
        data: deleteData,
        setData: setDeleteData,
        delete: destroyAccount,
        processing: deletingAccount,
        errors: deleteServerErrors,
        reset: resetDelete,
        clearErrors: clearDeleteServerErrors,
    } = useForm({
        password: '',
    });

    const detailError = (field: DetailsField): string | undefined => {
        if (detailErrors[field]) {
            return detailErrors[field];
        }

        const serverError = detailServerErrors[field];

        if (!serverError) {
            return undefined;
        }

        return field === 'email' ? t.details.errors.emailTaken : serverError;
    };
    const passwordError = (field: PasswordField): string | undefined =>
        passwordErrors[field] ?? passwordServerErrors[field];

    const deleteError = (field: 'password' | 'confirm'): string | undefined => {
        if (deleteErrors[field]) {
            return deleteErrors[field];
        }
        if (field === 'password') {
            return deleteServerErrors.password;
        }
        return undefined;
    };

    const clearDetailError = (field: DetailsField) => {
        setDetailErrors((current) => {
            if (!current[field]) {
                return current;
            }

            const next = { ...current };
            delete next[field];

            return next;
        });
        clearDetailServerErrors(field);
    };

    const clearPasswordError = (field: PasswordField) => {
        setPasswordErrors((current) => {
            if (!current[field]) {
                return current;
            }

            const next = { ...current };
            delete next[field];

            return next;
        });
        clearPasswordServerErrors(field);
    };

    const clearDeleteError = (field: 'password' | 'confirm') => {
        setDeleteErrors((current) => {
            if (!current[field]) {
                return current;
            }

            const next = { ...current };
            delete next[field];

            return next;
        });
        if (field === 'password') {
            clearDeleteServerErrors('password');
        }
    };

    const submitDetails = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (savingDetails) {
            return;
        }

        const nextErrors: DetailsErrors = {};
        const name = details.name.trim();
        const email = details.email.trim();

        if (!name) {
            nextErrors.name = t.details.errors.name;
        }

        if (!email) {
            nextErrors.email = t.details.errors.email;
        } else if (!isValidEmail(email)) {
            nextErrors.email = t.details.errors.email;
        }

        if (!details.phone.trim()) {
            nextErrors.phone = t.details.errors.phone;
        } else if (!isValidBdMobile(details.phone)) {
            nextErrors.phone = t.details.errors.phone;
        }

        setDetailErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        clearDetailServerErrors();

        putDetails(profileUpdate().url, {
            preserveScroll: true,
        });
    };

    const submitPassword = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (savingPassword) {
            return;
        }

        const nextErrors: PasswordErrors = {};

        if (!passwordData.current_password) {
            nextErrors.current_password = t.security.errors.current;
        }

        if (!passwordData.password) {
            nextErrors.password = t.security.errors.new;
        } else if (passwordData.password.length < MIN_PASSWORD_LENGTH) {
            nextErrors.password = t.security.errors.min;
        }

        if (!passwordData.password_confirmation) {
            nextErrors.password_confirmation = t.security.errors.confirm;
        } else if (
            passwordData.password_confirmation !== passwordData.password
        ) {
            nextErrors.password_confirmation = t.security.errors.mismatch;
        }

        setPasswordErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        clearPasswordServerErrors();

        putPassword(profilePassword().url, {
            preserveScroll: true,
            onSuccess: () => {
                resetPassword();
                setPasswordErrors({});
            },
        });
    };

    const submitDeleteAccount = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (deletingAccount) {
            return;
        }

        const nextErrors: DeleteErrors = {};

        if (!deleteData.password) {
            nextErrors.password = t.delete.errors.password;
        }

        if (!deleteConfirmed) {
            nextErrors.confirm = t.delete.errors.confirm;
        }

        setDeleteErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        clearDeleteServerErrors();
        destroyAccount(profileDestroy().url, {
            preserveScroll: true,
            onError: () => {
                // server-side password validation errors are shown via deleteServerErrors
            },
            onFinish: () => {
                resetDelete('password');
            },
        });
    };

    return (
        <>
            <Head title={t.metaTitle}>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                    <ClientCard className="p-5 sm:p-6">
                        <p className="text-brand overline">
                            {t.details.eyebrow}
                        </p>
                        <h2 className="headline mt-1.5 text-xl text-ink sm:text-2xl">
                            {t.details.title}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                            {t.details.text}
                        </p>

                        {status === 'profile-updated' ? (
                            <div
                                role="status"
                                className="mt-5 flex items-start gap-2.5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-emerald-800"
                            >
                                <CheckIcon
                                    className="mt-0.5 h-4 w-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <span>{t.details.updated}</span>
                            </div>
                        ) : null}

                        <form
                            onSubmit={submitDetails}
                            noValidate
                            className="mt-6 space-y-5"
                        >
                            <AuthInput
                                id="profile-name"
                                name="name"
                                label={t.details.name}
                                type="text"
                                value={details.name}
                                onChange={(value) => {
                                    setDetails('name', value);
                                    clearDetailError('name');
                                }}
                                error={detailError('name')}
                                placeholder={t.details.namePlaceholder}
                                autoComplete="name"
                                icon={
                                    <UserIcon className="h-[18px] w-[18px]" />
                                }
                            />

                            <div className="grid gap-5 sm:grid-cols-2">
                                <AuthInput
                                    id="profile-email"
                                    name="email"
                                    label={t.details.email}
                                    type="email"
                                    value={details.email}
                                    onChange={(value) => {
                                        setDetails('email', value);
                                        clearDetailError('email');
                                    }}
                                    error={detailError('email')}
                                    placeholder={t.details.emailPlaceholder}
                                    autoComplete="email"
                                    inputMode="email"
                                    dir="ltr"
                                    icon={
                                        <MailIcon className="h-[18px] w-[18px]" />
                                    }
                                />
                                <AuthInput
                                    id="profile-phone"
                                    name="phone"
                                    label={t.details.phone}
                                    type="tel"
                                    value={details.phone}
                                    onChange={(value) => {
                                        setDetails('phone', value);
                                        clearDetailError('phone');
                                    }}
                                    error={detailError('phone')}
                                    placeholder={t.details.phonePlaceholder}
                                    autoComplete="tel"
                                    inputMode="tel"
                                    dir="ltr"
                                    icon={
                                        <PhoneIcon className="h-[18px] w-[18px]" />
                                    }
                                />
                            </div>

                            <div className="max-w-xs pt-1">
                                <AuthSubmitButton
                                    loading={savingDetails}
                                    label={t.details.save}
                                    loadingLabel={t.details.saving}
                                />
                            </div>
                        </form>
                    </ClientCard>

                    <ClientCard className="p-5 sm:p-6">
                        <p className="text-brand overline">
                            {t.security.eyebrow}
                        </p>
                        <h2 className="headline mt-1.5 text-xl text-ink sm:text-2xl">
                            {t.security.title}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                            {t.security.text}
                        </p>

                        {status === 'password-updated' ? (
                            <div
                                role="status"
                                className="mt-5 flex items-start gap-2.5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-emerald-800"
                            >
                                <CheckIcon
                                    className="mt-0.5 h-4 w-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <span>{t.security.updated}</span>
                            </div>
                        ) : null}

                        <form
                            onSubmit={submitPassword}
                            noValidate
                            className="mt-6 space-y-5"
                        >
                            <input
                                type="email"
                                name="email"
                                autoComplete="username"
                                value={profile.email}
                                readOnly
                                hidden
                            />
                            <PasswordInput
                                id="profile-current-password"
                                label={t.security.current}
                                value={passwordData.current_password}
                                onChange={(value) => {
                                    setPasswordData('current_password', value);
                                    clearPasswordError('current_password');
                                }}
                                error={passwordError('current_password')}
                                placeholder={t.security.currentPlaceholder}
                                autoComplete="current-password"
                                showLabel={t.security.show}
                                hideLabel={t.security.hide}
                            />

                            <div className="grid gap-5 sm:grid-cols-2">
                                <PasswordInput
                                    id="profile-new-password"
                                    label={t.security.new}
                                    value={passwordData.password}
                                    onChange={(value) => {
                                        setPasswordData('password', value);
                                        clearPasswordError('password');
                                        clearPasswordError(
                                            'password_confirmation',
                                        );
                                    }}
                                    error={passwordError('password')}
                                    placeholder={t.security.newPlaceholder}
                                    autoComplete="new-password"
                                    showLabel={t.security.show}
                                    hideLabel={t.security.hide}
                                />
                                <PasswordInput
                                    id="profile-confirm-password"
                                    label={t.security.confirm}
                                    value={passwordData.password_confirmation}
                                    onChange={(value) => {
                                        setPasswordData(
                                            'password_confirmation',
                                            value,
                                        );
                                        clearPasswordError(
                                            'password_confirmation',
                                        );
                                    }}
                                    error={passwordError(
                                        'password_confirmation',
                                    )}
                                    placeholder={t.security.confirmPlaceholder}
                                    autoComplete="new-password"
                                    showLabel={t.security.show}
                                    hideLabel={t.security.hide}
                                />
                            </div>

                            <div className="max-w-xs pt-1">
                                <AuthSubmitButton
                                    loading={savingPassword}
                                    label={t.security.save}
                                    loadingLabel={t.security.saving}
                                />
                            </div>
                        </form>
                    </ClientCard>

                    <ClientCard className="border-red-200 p-5 sm:p-6">
                        <p className="text-xs font-semibold tracking-[0.12em] text-red-600 uppercase">
                            {t.delete.eyebrow}
                        </p>
                        <h2 className="headline mt-1.5 text-xl text-ink sm:text-2xl">
                            {t.delete.title}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                            {t.delete.text}
                        </p>

                        <form
                            onSubmit={submitDeleteAccount}
                            noValidate
                            className="mt-6 space-y-5"
                        >
                            <input
                                type="email"
                                name="email"
                                autoComplete="username"
                                value={profile.email}
                                readOnly
                                hidden
                            />
                            <PasswordInput
                                id="profile-delete-password"
                                label={t.delete.password}
                                value={deleteData.password}
                                onChange={(value) => {
                                    setDeleteData('password', value);
                                    clearDeleteError('password');
                                }}
                                error={deleteError('password')}
                                placeholder={t.delete.passwordPlaceholder}
                                autoComplete="current-password"
                                showLabel={t.delete.show}
                                hideLabel={t.delete.hide}
                            />

                            <div>
                                <label className="flex items-start gap-3 text-sm leading-relaxed text-ink">
                                    <input
                                        type="checkbox"
                                        checked={deleteConfirmed}
                                        onChange={(event) => {
                                            setDeleteConfirmed(event.target.checked);
                                            clearDeleteError('confirm');
                                        }}
                                        className="mt-0.5 h-4 w-4 rounded border-line text-red-600 focus:ring-red-500"
                                    />
                                    <span>{t.delete.confirmLabel}</span>
                                </label>
                                {deleteError('confirm') ? (
                                    <p className="mt-1.5 text-xs text-red-600">
                                        {deleteError('confirm')}
                                    </p>
                                ) : null}
                            </div>

                            <div className="max-w-xs pt-1">
                                <button
                                    type="submit"
                                    disabled={deletingAccount}
                                    className="btn w-full justify-center border-red-600 bg-red-600 text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
                                >
                                    {deletingAccount ? t.delete.submitting : t.delete.submit}
                                </button>
                            </div>
                        </form>
                    </ClientCard>
                </div>

                <aside className="lg:col-span-4">
                    <ClientCard className="p-5 sm:p-6 lg:sticky lg:top-24">
                        <p className="text-brand overline">
                            {t.account.eyebrow}
                        </p>
                        <h2 className="headline mt-1.5 text-xl text-ink sm:text-2xl">
                            {t.account.title}
                        </h2>

                        <dl className="mt-5 divide-y divide-line border-y border-line">
                            <div className="py-3.5">
                                <dt className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                    {t.account.signedInAs}
                                </dt>
                                <dd
                                    className="mt-1 text-sm font-medium break-all text-ink"
                                    dir="ltr"
                                >
                                    {profile.email}
                                </dd>
                            </div>
                            <div className="py-3.5">
                                <dt className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                    {copy.common.nav.profile}
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-ink">
                                    {profile.name}
                                </dd>
                                <dd
                                    className="mt-1 text-sm text-muted"
                                    dir="ltr"
                                >
                                    {profile.phone || copy.common.notProvided}
                                </dd>
                            </div>
                            <div className="py-3.5">
                                <dt className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                    {t.account.joined}
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-ink">
                                    {joinedAt
                                        ? formatDate(joinedAt, lang)
                                        : '—'}
                                </dd>
                            </div>
                        </dl>
                    </ClientCard>
                </aside>
            </div>
        </>
    );
}

Profile.layout = (page: ReactNode) => (
    <ClientLayout active="profile">{page}</ClientLayout>
);

export default Profile;
