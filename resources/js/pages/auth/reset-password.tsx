import { Head, Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { AuthInput } from '@/components/auth/AuthField';
import { AuthShell } from '@/components/auth/AuthShell';
import { AuthSubmitButton } from '@/components/auth/AuthSubmitButton';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { ArrowLeftIcon, MailIcon } from '@/components/icons';
import { SiteLayout } from '@/layouts/SiteLayout';
import { authCopy } from '@/lib/authCopy';
import { useLanguage } from '@/lib/i18n';
import { isValidEmail, MIN_PASSWORD_LENGTH } from '@/lib/validation';
import { login } from '@/routes';
import { store as passwordStore } from '@/routes/password';

type ResetField = 'email' | 'password' | 'password_confirmation';
type ResetErrors = Partial<Record<ResetField, string>>;

type Props = {
    token: string;
    email: string;
};

function ResetPassword({ token, email }: Props) {
    const { lang } = useLanguage();
    const t = authCopy[lang];
    const copy = t.resetPassword;
    const [localErrors, setLocalErrors] = useState<ResetErrors>({});
    const {
        data,
        setData,
        post,
        processing,
        errors: serverErrors,
        reset,
        clearErrors,
    } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const errorFor = (field: ResetField): string | undefined =>
        localErrors[field] ?? serverErrors[field];

    const focusInvalid = (fieldErrors: ResetErrors) => {
        const targetId = fieldErrors.email
            ? 'reset-email'
            : fieldErrors.password
              ? 'reset-password'
              : fieldErrors.password_confirmation
                ? 'reset-password-confirmation'
                : null;

        if (!targetId) {
            return;
        }

        window.requestAnimationFrame(() => {
            document.getElementById(targetId)?.focus();
        });
    };

    const clearError = (field: ResetField) => {
        setLocalErrors((current) => {
            if (!current[field]) {
                return current;
            }

            const next = { ...current };
            delete next[field];

            return next;
        });
        clearErrors(field);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (processing) {
            return;
        }

        const nextErrors: ResetErrors = {};

        if (!data.email.trim()) {
            nextErrors.email = copy.errors.emailRequired;
        } else if (!isValidEmail(data.email)) {
            nextErrors.email = copy.errors.emailInvalid;
        }

        if (!data.password) {
            nextErrors.password = copy.errors.passwordRequired;
        } else if (data.password.length < MIN_PASSWORD_LENGTH) {
            nextErrors.password = copy.errors.passwordMin;
        }

        if (!data.password_confirmation) {
            nextErrors.password_confirmation = copy.errors.confirmRequired;
        } else if (data.password_confirmation !== data.password) {
            nextErrors.password_confirmation = copy.errors.confirmMismatch;
        }

        setLocalErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            focusInvalid(nextErrors);

            return;
        }

        clearErrors();

        post(passwordStore().url, {
            preserveScroll: true,
            onError: (errors) => {
                focusInvalid(errors as ResetErrors);
            },
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title={copy.metaTitle}>
                <meta name="description" content={copy.subtitle} />
                <meta name="robots" content="noindex, follow" />
            </Head>

            <AuthShell current="resetPassword">
                <div>
                    <p className="eyebrow">
                        <span className="h-2 w-2 bg-brand" aria-hidden="true" />
                        {copy.eyebrow}
                    </p>
                    <h1 className="headline mt-3 text-2xl text-ink sm:text-3xl">
                        {copy.title}
                    </h1>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
                        {copy.subtitle}
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="mt-7 space-y-5"
                    >
                        <AuthInput
                            id="reset-email"
                            name="email"
                            label={copy.emailLabel}
                            type="email"
                            value={data.email}
                            onChange={(value) => {
                                setData('email', value);
                                clearError('email');
                            }}
                            error={errorFor('email')}
                            placeholder={copy.emailPlaceholder}
                            autoComplete="email"
                            inputMode="email"
                            dir="ltr"
                            icon={<MailIcon className="h-[18px] w-[18px]" />}
                        />

                        <PasswordInput
                            id="reset-password"
                            label={copy.passwordLabel}
                            value={data.password}
                            onChange={(value) => {
                                setData('password', value);
                                clearError('password');
                                clearError('password_confirmation');
                            }}
                            error={errorFor('password')}
                            hint={copy.passwordHint}
                            placeholder={copy.passwordPlaceholder}
                            autoComplete="new-password"
                            showLabel={copy.showPassword}
                            hideLabel={copy.hidePassword}
                        />

                        <PasswordInput
                            id="reset-password-confirmation"
                            label={copy.confirmLabel}
                            value={data.password_confirmation}
                            onChange={(value) => {
                                setData('password_confirmation', value);
                                clearError('password_confirmation');
                            }}
                            error={errorFor('password_confirmation')}
                            placeholder={copy.confirmPlaceholder}
                            autoComplete="new-password"
                            showLabel={copy.showPassword}
                            hideLabel={copy.hidePassword}
                        />

                        <div className="pt-1">
                            <AuthSubmitButton
                                loading={processing}
                                label={copy.submit}
                                loadingLabel={copy.submitting}
                            />
                        </div>
                    </form>

                    <div className="mt-7 border-t border-line pt-6">
                        <Link
                            href={login()}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-ink"
                        >
                            <ArrowLeftIcon
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                            {copy.backToLogin}
                        </Link>
                    </div>
                </div>
            </AuthShell>
        </>
    );
}

ResetPassword.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default ResetPassword;
