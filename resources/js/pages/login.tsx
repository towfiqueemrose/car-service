import { Head, Link } from '@inertiajs/react';
import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
} from 'react';
import { AuthCheckbox, AuthInput } from '@/components/auth/AuthField';
import { AuthShell } from '@/components/auth/AuthShell';
import { AuthSubmitButton } from '@/components/auth/AuthSubmitButton';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { ArrowRightIcon, CheckIcon, MailIcon } from '@/components/icons';
import { SiteLayout } from '@/layouts/SiteLayout';
import { authCopy } from '@/lib/authCopy';
import { useLanguage } from '@/lib/i18n';
import { isValidEmail } from '@/lib/validation';
import { contact, home, register, trackService } from '@/routes';

type LoginValues = {
    email: string;
    password: string;
    remember: boolean;
};

type LoginErrors = Partial<Record<'email' | 'password', string>>;

function Login() {
    const { lang } = useLanguage();
    const t = authCopy[lang];
    const copy = t.login;

    const [values, setValues] = useState<LoginValues>({
        email: '',
        password: '',
        remember: false,
    });
    const [errors, setErrors] = useState<LoginErrors>({});
    const [submitting, setSubmitting] = useState(false);
    const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    const clearError = (field: keyof LoginErrors) => {
        setErrors((current) =>
            current[field] ? { ...current, [field]: undefined } : current,
        );
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (submitting) {
            return;
        }

        const nextErrors: LoginErrors = {};
        const email = values.email.trim();

        if (!email) {
            nextErrors.email = copy.errors.emailRequired;
        } else if (!isValidEmail(email)) {
            nextErrors.email = copy.errors.emailInvalid;
        }

        if (!values.password) {
            nextErrors.password = copy.errors.passwordRequired;
        }

        setErrors(nextErrors);

        const firstInvalid = nextErrors.email
            ? 'login-email'
            : nextErrors.password
              ? 'login-password'
              : null;

        if (firstInvalid) {
            window.requestAnimationFrame(() => {
                document.getElementById(firstInvalid)?.focus();
            });

            return;
        }

        setSubmitting(true);
        timerRef.current = window.setTimeout(() => {
            setSubmitting(false);
            setSubmittedEmail(email);
        }, 600);
    };

    const handleReset = () => {
        setSubmittedEmail(null);
        setErrors({});
        setValues({ email: '', password: '', remember: false });
        window.requestAnimationFrame(() => {
            document.getElementById('login-email')?.focus();
        });
    };

    return (
        <>
            <Head title={copy.metaTitle}>
                <meta name="description" content={copy.metaDescription} />
                <meta name="robots" content="noindex, follow" />
            </Head>

            <AuthShell current="login">
                {submittedEmail ? (
                    <div role="status" aria-live="polite">
                        <span className="flex h-14 w-14 items-center justify-center bg-brand text-white">
                            <CheckIcon className="h-7 w-7" aria-hidden="true" />
                        </span>
                        <p className="mt-6 text-brand overline">
                            {copy.success.eyebrow}
                        </p>
                        <h1 className="headline mt-2 text-2xl text-ink sm:text-3xl">
                            {copy.success.title}
                        </h1>
                        <p className="mt-3 text-[15px] leading-relaxed text-muted">
                            {copy.success.text.replace(
                                '{email}',
                                submittedEmail,
                            )}
                        </p>

                        <div className="mt-6 border-l-2 border-brand bg-brand-soft/60 px-4 py-3 text-sm leading-relaxed text-ink/80">
                            {copy.success.demoNote}
                        </div>

                        <div className="mt-7 flex flex-wrap gap-3">
                            <Link
                                href={trackService()}
                                className="btn btn-primary group"
                            >
                                {copy.success.trackCta}
                                <ArrowRightIcon
                                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                    aria-hidden="true"
                                />
                            </Link>
                            <Link
                                href={home()}
                                className="btn border border-ink/15 bg-white text-ink hover:border-brand hover:text-brand"
                            >
                                {copy.success.homeCta}
                            </Link>
                        </div>

                        <button
                            type="button"
                            onClick={handleReset}
                            className="mt-6 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-brand underline decoration-brand/40 underline-offset-4 transition-colors hover:text-ink"
                        >
                            {copy.success.reset}
                        </button>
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
                                id="login-email"
                                name="email"
                                label={copy.emailLabel}
                                type="email"
                                value={values.email}
                                onChange={(value) => {
                                    setValues((current) => ({
                                        ...current,
                                        email: value,
                                    }));
                                    clearError('email');
                                }}
                                error={errors.email}
                                placeholder={copy.emailPlaceholder}
                                autoComplete="email"
                                inputMode="email"
                                dir="ltr"
                                icon={
                                    <MailIcon className="h-[18px] w-[18px]" />
                                }
                            />

                            <PasswordInput
                                id="login-password"
                                label={copy.passwordLabel}
                                value={values.password}
                                onChange={(value) => {
                                    setValues((current) => ({
                                        ...current,
                                        password: value,
                                    }));
                                    clearError('password');
                                }}
                                error={errors.password}
                                placeholder={copy.passwordPlaceholder}
                                autoComplete="current-password"
                                showLabel={copy.showPassword}
                                hideLabel={copy.hidePassword}
                            />

                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <AuthCheckbox
                                    id="login-remember"
                                    checked={values.remember}
                                    onChange={(checked) =>
                                        setValues((current) => ({
                                            ...current,
                                            remember: checked,
                                        }))
                                    }
                                >
                                    {copy.remember}
                                </AuthCheckbox>
                                <Link
                                    href={contact()}
                                    className="text-sm font-semibold text-brand transition-colors hover:text-ink"
                                >
                                    {copy.forgot}
                                </Link>
                            </div>

                            <div className="pt-1">
                                <AuthSubmitButton
                                    loading={submitting}
                                    label={copy.submit}
                                    loadingLabel={copy.submitting}
                                />
                                <p className="mt-3 text-center text-xs leading-relaxed text-muted">
                                    {t.common.demoNote}
                                </p>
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
                )}
            </AuthShell>
        </>
    );
}

Login.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default Login;
