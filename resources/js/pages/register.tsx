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
import {
    ArrowRightIcon,
    CheckIcon,
    MailIcon,
    PhoneIcon,
    UserIcon,
} from '@/components/icons';
import { SiteLayout } from '@/layouts/SiteLayout';
import { authCopy } from '@/lib/authCopy';
import { useLanguage } from '@/lib/i18n';
import {
    isValidBdMobile,
    isValidEmail,
    MIN_PASSWORD_LENGTH,
    normalisePhone,
    passwordStrength,
    type PasswordStrength,
} from '@/lib/validation';
import { login, privacy, terms, trackService } from '@/routes';

type RegisterValues = {
    name: string;
    phone: string;
    email: string;
    password: string;
    confirmPassword: string;
    consent: boolean;
};

type RegisterField = keyof RegisterValues;
type RegisterErrors = Partial<Record<RegisterField, string>>;

type SubmittedRegistration = {
    name: string;
    email: string;
};

const strengthStyles: Record<
    PasswordStrength,
    { key: 'weak' | 'medium' | 'strong'; text: string; bar: string }
> = {
    0: { key: 'weak', text: 'text-red-600', bar: 'bg-red-500' },
    1: { key: 'weak', text: 'text-red-600', bar: 'bg-red-500' },
    2: { key: 'medium', text: 'text-amber-600', bar: 'bg-amber-500' },
    3: { key: 'strong', text: 'text-emerald-700', bar: 'bg-emerald-500' },
};

const fieldIds: Record<RegisterField, string> = {
    name: 'register-name',
    phone: 'register-phone',
    email: 'register-email',
    password: 'register-password',
    confirmPassword: 'register-confirm-password',
    consent: 'register-consent',
};

const fieldOrder: RegisterField[] = [
    'name',
    'phone',
    'email',
    'password',
    'confirmPassword',
    'consent',
];

function Register() {
    const { lang } = useLanguage();
    const t = authCopy[lang];
    const copy = t.register;

    const [values, setValues] = useState<RegisterValues>({
        name: '',
        phone: '',
        email: '',
        password: '',
        confirmPassword: '',
        consent: false,
    });
    const [errors, setErrors] = useState<RegisterErrors>({});
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState<SubmittedRegistration | null>(
        null,
    );
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    const clearError = (field: RegisterField) => {
        setErrors((current) =>
            current[field] ? { ...current, [field]: undefined } : current,
        );
    };

    const updateValue = <K extends RegisterField>(
        field: K,
        value: RegisterValues[K],
    ) => {
        setValues((current) => ({ ...current, [field]: value }));
        clearError(field);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (submitting) {
            return;
        }

        const nextErrors: RegisterErrors = {};
        const name = values.name.trim();
        const phoneDigits = normalisePhone(values.phone);
        const email = values.email.trim();

        if (!name) {
            nextErrors.name = copy.errors.nameRequired;
        }

        if (!phoneDigits) {
            nextErrors.phone = copy.errors.phoneRequired;
        } else if (!isValidBdMobile(values.phone)) {
            nextErrors.phone = copy.errors.phoneInvalid;
        }

        if (!email) {
            nextErrors.email = copy.errors.emailRequired;
        } else if (!isValidEmail(email)) {
            nextErrors.email = copy.errors.emailInvalid;
        }

        if (!values.password) {
            nextErrors.password = copy.errors.passwordRequired;
        } else if (values.password.length < MIN_PASSWORD_LENGTH) {
            nextErrors.password = copy.errors.passwordMin;
        }

        if (!values.confirmPassword) {
            nextErrors.confirmPassword = copy.errors.confirmRequired;
        } else if (values.confirmPassword !== values.password) {
            nextErrors.confirmPassword = copy.errors.confirmMismatch;
        }

        if (!values.consent) {
            nextErrors.consent = copy.errors.consentRequired;
        }

        setErrors(nextErrors);

        const firstInvalid = fieldOrder.find(
            (field) => nextErrors[field] !== undefined,
        );

        if (firstInvalid) {
            const targetId = fieldIds[firstInvalid];

            window.requestAnimationFrame(() => {
                document.getElementById(targetId)?.focus();
            });

            return;
        }

        setSubmitting(true);
        timerRef.current = window.setTimeout(() => {
            setSubmitting(false);
            setSubmitted({ name, email });
        }, 700);
    };

    const handleReset = () => {
        setSubmitted(null);
        setErrors({});
        setValues({
            name: '',
            phone: '',
            email: '',
            password: '',
            confirmPassword: '',
            consent: false,
        });
        window.requestAnimationFrame(() => {
            document.getElementById('register-name')?.focus();
        });
    };

    const strength = passwordStrength(values.password);
    const strengthStyle = strengthStyles[strength];

    return (
        <>
            <Head title={copy.metaTitle}>
                <meta name="description" content={copy.metaDescription} />
                <meta name="robots" content="noindex, follow" />
            </Head>

            <AuthShell current="register">
                {submitted ? (
                    <div role="status" aria-live="polite">
                        <span className="flex h-14 w-14 items-center justify-center bg-brand text-white">
                            <CheckIcon className="h-7 w-7" aria-hidden="true" />
                        </span>
                        <p className="mt-6 text-brand overline">
                            {copy.success.eyebrow}
                        </p>
                        <h1 className="headline mt-2 text-2xl text-ink sm:text-3xl">
                            {copy.success.title.replace(
                                '{name}',
                                submitted.name,
                            )}
                        </h1>
                        <p className="mt-3 text-[15px] leading-relaxed text-muted">
                            {copy.success.text.replace(
                                '{email}',
                                submitted.email,
                            )}
                        </p>

                        <div className="mt-6 border-l-2 border-brand bg-brand-soft/60 px-4 py-3 text-sm leading-relaxed text-ink/80">
                            {copy.success.demoNote}
                        </div>

                        <div className="mt-7 flex flex-wrap gap-3">
                            <Link
                                href={login()}
                                className="btn btn-primary group"
                            >
                                {copy.success.loginCta}
                                <ArrowRightIcon
                                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                    aria-hidden="true"
                                />
                            </Link>
                            <Link
                                href={trackService()}
                                className="btn border border-ink/15 bg-white text-ink hover:border-brand hover:text-brand"
                            >
                                {copy.success.trackCta}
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
                            <div className="grid gap-5 sm:grid-cols-2">
                                <AuthInput
                                    id="register-name"
                                    name="name"
                                    label={copy.nameLabel}
                                    type="text"
                                    value={values.name}
                                    onChange={(value) =>
                                        updateValue('name', value)
                                    }
                                    error={errors.name}
                                    placeholder={copy.namePlaceholder}
                                    autoComplete="name"
                                    icon={
                                        <UserIcon className="h-[18px] w-[18px]" />
                                    }
                                />
                                <AuthInput
                                    id="register-phone"
                                    name="phone"
                                    label={copy.phoneLabel}
                                    type="tel"
                                    value={values.phone}
                                    onChange={(value) =>
                                        updateValue('phone', value)
                                    }
                                    error={errors.phone}
                                    placeholder={copy.phonePlaceholder}
                                    autoComplete="tel"
                                    inputMode="tel"
                                    dir="ltr"
                                    icon={
                                        <PhoneIcon className="h-[18px] w-[18px]" />
                                    }
                                />
                            </div>

                            <AuthInput
                                id="register-email"
                                name="email"
                                label={copy.emailLabel}
                                type="email"
                                value={values.email}
                                onChange={(value) =>
                                    updateValue('email', value)
                                }
                                error={errors.email}
                                placeholder={copy.emailPlaceholder}
                                autoComplete="email"
                                inputMode="email"
                                dir="ltr"
                                icon={
                                    <MailIcon className="h-[18px] w-[18px]" />
                                }
                            />

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <PasswordInput
                                        id="register-password"
                                        label={copy.passwordLabel}
                                        value={values.password}
                                        onChange={(value) => {
                                            updateValue('password', value);
                                            clearError('confirmPassword');
                                        }}
                                        error={errors.password}
                                        hint={copy.passwordHint}
                                        placeholder={copy.passwordPlaceholder}
                                        autoComplete="new-password"
                                        describedBy={
                                            values.password
                                                ? 'register-password-strength'
                                                : undefined
                                        }
                                        showLabel={copy.showPassword}
                                        hideLabel={copy.hidePassword}
                                    />

                                    {values.password ? (
                                        <div
                                            id="register-password-strength"
                                            aria-live="polite"
                                            className="mt-2.5"
                                        >
                                            <div className="flex items-center justify-between gap-3 text-xs">
                                                <span className="text-muted">
                                                    {copy.strengthLabel}
                                                </span>
                                                <span
                                                    className={`font-semibold ${strengthStyle.text}`}
                                                >
                                                    {
                                                        copy.strength[
                                                            strengthStyle.key
                                                        ]
                                                    }
                                                </span>
                                            </div>
                                            <div
                                                className="mt-1.5 grid grid-cols-3 gap-1.5"
                                                aria-hidden="true"
                                            >
                                                {[1, 2, 3].map((step) => (
                                                    <span
                                                        key={step}
                                                        className={`h-1 transition-colors ${
                                                            strength >= step
                                                                ? strengthStyle.bar
                                                                : 'bg-line'
                                                        }`}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    ) : null}
                                </div>

                                <PasswordInput
                                    id="register-confirm-password"
                                    label={copy.confirmLabel}
                                    value={values.confirmPassword}
                                    onChange={(value) =>
                                        updateValue('confirmPassword', value)
                                    }
                                    error={errors.confirmPassword}
                                    placeholder={copy.confirmPlaceholder}
                                    autoComplete="new-password"
                                    showLabel={copy.showPassword}
                                    hideLabel={copy.hidePassword}
                                />
                            </div>

                            <div>
                                <AuthCheckbox
                                    id="register-consent"
                                    checked={values.consent}
                                    onChange={(checked) =>
                                        updateValue('consent', checked)
                                    }
                                    error={errors.consent}
                                >
                                    {copy.consent}
                                </AuthCheckbox>
                                <p className="mt-2 text-xs leading-relaxed text-muted">
                                    {copy.legalNote.prefix}
                                    <Link
                                        href={terms()}
                                        className="font-semibold text-ink underline decoration-line underline-offset-2 transition-colors hover:text-brand"
                                    >
                                        {copy.legalNote.terms}
                                    </Link>
                                    {copy.legalNote.conjunction}
                                    <Link
                                        href={privacy()}
                                        className="font-semibold text-ink underline decoration-line underline-offset-2 transition-colors hover:text-brand"
                                    >
                                        {copy.legalNote.privacy}
                                    </Link>
                                    {copy.legalNote.suffix}
                                </p>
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
                            {copy.haveAccount}{' '}
                            <Link
                                href={login()}
                                className="font-semibold text-brand underline decoration-brand/40 underline-offset-4 transition-colors hover:text-ink"
                            >
                                {copy.loginLink}
                            </Link>
                        </div>
                    </div>
                )}
            </AuthShell>
        </>
    );
}

Register.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default Register;
