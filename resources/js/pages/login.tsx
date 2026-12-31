import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { AuthCheckbox, AuthInput } from '@/components/auth/AuthField';
import { AuthShell } from '@/components/auth/AuthShell';
import { AuthSubmitButton } from '@/components/auth/AuthSubmitButton';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { CheckIcon, MailIcon } from '@/components/icons';
import { SiteLayout } from '@/layouts/SiteLayout';
import { authCopy } from '@/lib/authCopy';
import { useLanguage } from '@/lib/i18n';
import { isValidEmail } from '@/lib/validation';
import { login, register, trackService } from '@/routes';
import { request as passwordRequest } from '@/routes/password';

type LoginField = 'email' | 'password';
type LoginErrors = Partial<Record<LoginField, string>>;

function Login() {
    const { lang } = useLanguage();
    const t = authCopy[lang];
    const copy = t.login;
    const { props: pageProps } = usePage<{
        flash?: { status?: string | null };
    }>();
    const passwordWasReset = pageProps.flash?.status === 'password-reset';

    const {
        data,
        setData,
        post,
        processing,
        errors: serverErrors,
        reset,
        clearErrors,
    } = useForm({
        email: '',
        password: '',
        remember: false,
    });
    const [localErrors, setLocalErrors] = useState<LoginErrors>({});

    const emailError =
        localErrors.email ??
        (serverErrors.email ? copy.errors.invalidCredentials : undefined);
    const passwordError = localErrors.password ?? serverErrors.password;

    const clearError = (field: LoginField) => {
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

    const focusInvalid = (fieldErrors: LoginErrors) => {
        const targetId = fieldErrors.email
            ? 'login-email'
            : fieldErrors.password
              ? 'login-password'
              : null;

        if (!targetId) {
            return;
        }

        window.requestAnimationFrame(() => {
            document.getElementById(targetId)?.focus();
        });
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (processing) {
            return;
        }

        const nextErrors: LoginErrors = {};
        const email = data.email.trim();

        if (!email) {
            nextErrors.email = copy.errors.emailRequired;
        } else if (!isValidEmail(email)) {
            nextErrors.email = copy.errors.emailInvalid;
        }

        if (!data.password) {
            nextErrors.password = copy.errors.passwordRequired;
        }

        setLocalErrors(nextErrors);

        if (nextErrors.email || nextErrors.password) {
            focusInvalid(nextErrors);

            return;
        }

        clearErrors();

        post(login().url, {
            preserveScroll: true,
            onError: (errors) => {
                focusInvalid({
                    email: errors.email,
                    password: errors.password,
                });
            },
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title={copy.metaTitle}>
                <meta name="description" content={copy.metaDescription} />
                <meta name="robots" content="noindex, follow" />
            </Head>

            <AuthShell current="login">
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

                    {passwordWasReset ? (
                        <div
                            role="status"
                            className="mt-6 flex items-start gap-2.5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-emerald-800"
                        >
                            <CheckIcon
                                className="mt-0.5 h-4 w-4 shrink-0"
                                aria-hidden="true"
                            />
                            <span>{copy.resetSuccess}</span>
                        </div>
                    ) : null}

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="mt-7 space-y-5"
                    >
                        <AuthInput
                            id="login-email"
                            name="email"
                            label={copy.emailLabel}
                            type="email"
                            value={data.email}
                            onChange={(value) => {
                                setData('email', value);
                                clearError('email');
                            }}
                            error={emailError}
                            placeholder={copy.emailPlaceholder}
                            autoComplete="email"
                            inputMode="email"
                            dir="ltr"
                            icon={<MailIcon className="h-[18px] w-[18px]" />}
                        />

                        <PasswordInput
                            id="login-password"
                            label={copy.passwordLabel}
                            value={data.password}
                            onChange={(value) => {
                                setData('password', value);
                                clearError('password');
                            }}
                            error={passwordError}
                            placeholder={copy.passwordPlaceholder}
                            autoComplete="current-password"
                            showLabel={copy.showPassword}
                            hideLabel={copy.hidePassword}
                        />

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <AuthCheckbox
                                id="login-remember"
                                checked={data.remember}
                                onChange={(checked) =>
                                    setData('remember', checked)
                                }
                            >
                                {copy.remember}
                            </AuthCheckbox>
                            <Link
                                href={passwordRequest()}
                                className="text-sm font-semibold text-brand transition-colors hover:text-ink"
                            >
                                {copy.forgot}
                            </Link>
                        </div>

                        <div className="pt-1">
                            <AuthSubmitButton
                                loading={processing}
                                label={copy.submit}
                                loadingLabel={copy.submitting}
                            />
                        </div>
                    </form>

                    <div className="mt-7 border-t border-line pt-6 text-center text-sm text-muted">
                        {copy.noAccount}{' '}
                        <Link
                            href={register()}
                            className="font-semibold text-brand underline decoration-brand/40 underline-offset-4 transition-colors hover:text-ink"
                        >
                            {copy.registerLink}
                        </Link>
                    </div>

                    <p className="mt-4 text-center text-xs leading-relaxed text-muted">
                        {copy.trackNote}{' '}
                        <Link
                            href={trackService()}
                            className="font-semibold text-ink underline decoration-line underline-offset-4 transition-colors hover:text-brand"
                        >
                            {copy.trackLink}
                        </Link>
                    </p>
                </div>
            </AuthShell>
        </>
    );
}

Login.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default Login;
