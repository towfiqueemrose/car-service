import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { AuthInput } from '@/components/auth/AuthField';
import { AuthShell } from '@/components/auth/AuthShell';
import { AuthSubmitButton } from '@/components/auth/AuthSubmitButton';
import { ArrowLeftIcon, CheckIcon, MailIcon } from '@/components/icons';
import { SiteLayout } from '@/layouts/SiteLayout';
import { authCopy } from '@/lib/authCopy';
import { useLanguage } from '@/lib/i18n';
import { isValidEmail } from '@/lib/validation';
import { login } from '@/routes';
import { email as passwordEmail } from '@/routes/password';

function ForgotPassword() {
    const { lang } = useLanguage();
    const t = authCopy[lang];
    const copy = t.forgotPassword;
    const { props: pageProps } = usePage<{
        flash?: { status?: string | null };
    }>();
    const [sent, setSent] = useState(
        pageProps.flash?.status === 'password-reset-link-sent',
    );
    const [localError, setLocalError] = useState<string | null>(null);
    const {
        data,
        setData,
        post,
        processing,
        errors: serverErrors,
        clearErrors,
    } = useForm({ email: '' });

    const emailError = localError ?? serverErrors.email;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (processing) {
            return;
        }

        const email = data.email.trim();

        if (!email) {
            setLocalError(copy.errors.emailRequired);
            document.getElementById('forgot-email')?.focus();

            return;
        }

        if (!isValidEmail(email)) {
            setLocalError(copy.errors.emailInvalid);
            document.getElementById('forgot-email')?.focus();

            return;
        }

        setLocalError(null);
        clearErrors();

        post(passwordEmail().url, {
            preserveScroll: true,
            onSuccess: () => setSent(true),
        });
    };

    return (
        <>
            <Head title={copy.metaTitle}>
                <meta name="description" content={copy.subtitle} />
                <meta name="robots" content="noindex, follow" />
            </Head>

            <AuthShell current="forgotPassword">
                {sent ? (
                    <div role="status" aria-live="polite">
                        <span className="flex h-14 w-14 items-center justify-center bg-brand text-white">
                            <CheckIcon className="h-7 w-7" aria-hidden="true" />
                        </span>
                        <p className="mt-6 text-brand overline">
                            {copy.eyebrow}
                        </p>
                        <h1 className="headline mt-2 text-2xl text-ink sm:text-3xl">
                            {copy.sentTitle}
                        </h1>
                        <p className="mt-3 text-[15px] leading-relaxed text-muted">
                            {copy.sentText}
                        </p>

                        <div className="mt-7 flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setSent(false);
                                    setData('email', '');
                                    setLocalError(null);
                                    clearErrors();
                                    window.requestAnimationFrame(() => {
                                        document
                                            .getElementById('forgot-email')
                                            ?.focus();
                                    });
                                }}
                                className="btn btn-primary"
                            >
                                {copy.sentAgain}
                            </button>
                            <Link
                                href={login()}
                                className="btn border border-ink/15 bg-white text-ink hover:border-brand hover:text-brand"
                            >
                                {copy.backToLogin}
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div>
                        <p className="eyebrow">
                            <span
                                className="h-2 w-2 bg-brand"
                                aria-hidden="true"
                            />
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
                                id="forgot-email"
                                name="email"
                                label={copy.emailLabel}
                                type="email"
                                value={data.email}
                                onChange={(value) => {
                                    setData('email', value);
                                    setLocalError(null);
                                    clearErrors('email');
                                }}
                                error={emailError}
                                placeholder={copy.emailPlaceholder}
                                autoComplete="email"
                                inputMode="email"
                                dir="ltr"
                                icon={
                                    <MailIcon className="h-[18px] w-[18px]" />
                                }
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
                )}
            </AuthShell>
        </>
    );
}

ForgotPassword.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default ForgotPassword;
