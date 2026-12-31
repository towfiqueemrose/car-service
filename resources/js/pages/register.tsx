import { Head, Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { AuthCheckbox, AuthInput } from '@/components/auth/AuthField';
import { AuthShell } from '@/components/auth/AuthShell';
import { AuthSubmitButton } from '@/components/auth/AuthSubmitButton';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { MailIcon, PhoneIcon, UserIcon } from '@/components/icons';
import { SiteLayout } from '@/layouts/SiteLayout';
import { authCopy } from '@/lib/authCopy';
import { useLanguage } from '@/lib/i18n';
import {
    isValidBdMobile,
    isValidEmail,
    MIN_PASSWORD_LENGTH,
    passwordStrength,
    type PasswordStrength,
} from '@/lib/validation';
import { login, privacy, register, terms } from '@/routes';

type RegisterField =
    | 'name'
    | 'phone'
    | 'email'
    | 'password'
    | 'password_confirmation'
    | 'consent';

type RegisterErrors = Partial<Record<RegisterField, string>>;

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
    password_confirmation: 'register-confirm-password',
    consent: 'register-consent',
};

const fieldOrder: RegisterField[] = [
    'name',
    'phone',
    'email',
    'password',
    'password_confirmation',
    'consent',
];

function Register() {
    const { lang } = useLanguage();
    const t = authCopy[lang];
    const copy = t.register;

    const {
        data,
        setData,
        post,
        processing,
        errors: serverErrors,
        reset,
        clearErrors,
    } = useForm({
        name: '',
        phone: '',
        email: '',
        password: '',
        password_confirmation: '',
        consent: false,
    });
    const [localErrors, setLocalErrors] = useState<RegisterErrors>({});

    const errorFor = (field: RegisterField): string | undefined => {
        if (localErrors[field]) {
            return localErrors[field];
        }

        const serverError = serverErrors[field];

        if (!serverError) {
            return undefined;
        }

        return field === 'email' ? copy.errors.emailTaken : serverError;
    };

    const focusFirstInvalid = (fieldErrors: RegisterErrors) => {
        const firstInvalid = fieldOrder.find((field) =>
            Boolean(fieldErrors[field]),
        );

        if (!firstInvalid) {
            return;
        }

        const targetId = fieldIds[firstInvalid];

        window.requestAnimationFrame(() => {
            document.getElementById(targetId)?.focus();
        });
    };

    const clearError = (field: RegisterField) => {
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

        const nextErrors: RegisterErrors = {};
        const name = data.name.trim();
        const email = data.email.trim();

        if (!name) {
            nextErrors.name = copy.errors.nameRequired;
        }

        if (!data.phone.trim()) {
            nextErrors.phone = copy.errors.phoneRequired;
        } else if (!isValidBdMobile(data.phone)) {
            nextErrors.phone = copy.errors.phoneInvalid;
        }

        if (!email) {
            nextErrors.email = copy.errors.emailRequired;
        } else if (!isValidEmail(email)) {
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

        if (!data.consent) {
            nextErrors.consent = copy.errors.consentRequired;
        }

        setLocalErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            focusFirstInvalid(nextErrors);

            return;
        }

        clearErrors();

        post(register().url, {
            preserveScroll: true,
            onSuccess: () => reset('password', 'password_confirmation'),
            onError: (errors) => {
                focusFirstInvalid(errors as RegisterErrors);
            },
        });
    };

    const strength = passwordStrength(data.password);
    const strengthStyle = strengthStyles[strength];

    return (
        <>
            <Head title={copy.metaTitle}>
                <meta name="description" content={copy.metaDescription} />
                <meta name="robots" content="noindex, follow" />
            </Head>

            <AuthShell current="register">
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
                        <div className="grid gap-5 sm:grid-cols-2">
                            <AuthInput
                                id="register-name"
                                name="name"
                                label={copy.nameLabel}
                                type="text"
                                value={data.name}
                                onChange={(value) => {
                                    setData('name', value);
                                    clearError('name');
                                }}
                                error={errorFor('name')}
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
                                value={data.phone}
                                onChange={(value) => {
                                    setData('phone', value);
                                    clearError('phone');
                                }}
                                error={errorFor('phone')}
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

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <PasswordInput
                                    id="register-password"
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
                                    describedBy={
                                        data.password
                                            ? 'register-password-strength'
                                            : undefined
                                    }
                                    showLabel={copy.showPassword}
                                    hideLabel={copy.hidePassword}
                                />

                                {data.password ? (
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
                        </div>

                        <div>
                            <AuthCheckbox
                                id="register-consent"
                                checked={data.consent}
                                onChange={(checked) => {
                                    setData('consent', checked);
                                    clearError('consent');
                                }}
                                error={errorFor('consent')}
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
                                loading={processing}
                                label={copy.submit}
                                loadingLabel={copy.submitting}
                            />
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
            </AuthShell>
        </>
    );
}

Register.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default Register;
