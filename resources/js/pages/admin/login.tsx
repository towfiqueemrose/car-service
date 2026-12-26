import { Head, Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { Logo } from '@/components/Logo';
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    EyeIcon,
    EyeOffIcon,
    LockIcon,
    MailIcon,
    ShieldIcon,
} from '@/components/icons';
import { inputClass } from '@/components/admin/AdminUi';
import { LanguageProvider } from '@/lib/i18n';
import { store as loginStore } from '@/routes/admin/login';
import { home } from '@/routes';

function AdminLogin() {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post(loginStore().url, {
            onFinish: () => reset('password'),
        });
    };

    return (
        <LanguageProvider>
            <Head title="Admin Sign In">
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="admin-no-scrollbar grid h-dvh overflow-y-auto bg-mist lg:grid-cols-12">
                <aside className="relative hidden overflow-hidden bg-ink p-10 text-white lg:col-span-5 lg:flex lg:flex-col xl:p-14">
                    <div
                        className="grid-lines absolute inset-0 opacity-60"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full border-[34px] border-brand/20"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -right-10 -bottom-10 h-48 w-48 rounded-full border-[8px] border-white/5"
                        aria-hidden="true"
                    />

                    <div className="relative flex h-full flex-col">
                        <Link
                            href={home().url}
                            className="w-fit"
                            aria-label="Carvice — Home"
                        >
                            <Logo />
                        </Link>

                        <div className="mt-16">
                            <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">
                                Staff Access
                            </p>
                            <p className="headline mt-5 text-4xl text-balance text-white xl:text-[2.75rem]">
                                Workshop desk,{' '}
                                <span className="text-brand">
                                    all in one place.
                                </span>
                            </p>
                            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/60">
                                Manage the catalog, bookings, customer messages,
                                job cards and team accounts from a single secure
                                console.
                            </p>
                        </div>

                        <ul className="mt-10 space-y-4 text-sm text-white/65">
                            {[
                                'Publish products and services in Bangla & English',
                                'Track bookings, messages and live job cards',
                                'Control stock, pricing and storefront visibility',
                            ].map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-3"
                                >
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-white/10 bg-white/[0.04] text-brand">
                                        <ShieldIcon
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    {item}
                                </li>
                            ))}
                        </ul>

                        <Link
                            href={home().url}
                            className="relative mt-auto inline-flex w-fit items-center gap-2 border-t border-white/10 pt-6 text-sm text-white/50 transition-colors hover:text-brand"
                        >
                            <ArrowUpRightIcon
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                            Back to public website
                        </Link>
                    </div>
                </aside>

                <div className="flex flex-col lg:col-span-7">
                    <div className="flex items-center justify-between border-b border-line bg-white px-5 py-4 lg:hidden">
                        <Link href={home().url} aria-label="Carvice — Home">
                            <Logo />
                        </Link>
                        <span className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
                            Admin
                        </span>
                    </div>

                    <div className="flex flex-1 items-center justify-center px-5 py-12 sm:px-10">
                        <div className="w-full max-w-md">
                            <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
                                Admin Console
                            </p>
                            <h1 className="headline mt-2 text-3xl text-ink">
                                Sign in to admin
                            </h1>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                Use your administrator credentials to manage the
                                Carvice website.
                            </p>

                            <form
                                onSubmit={submit}
                                noValidate
                                className="mt-8 space-y-5"
                            >
                                <div>
                                    <label
                                        htmlFor="admin-email"
                                        className="field-label"
                                    >
                                        Email address
                                    </label>
                                    <div className="relative">
                                        <span
                                            className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-muted"
                                            aria-hidden="true"
                                        >
                                            <MailIcon className="h-[18px] w-[18px]" />
                                        </span>
                                        <input
                                            id="admin-email"
                                            type="email"
                                            name="email"
                                            autoComplete="username"
                                            value={data.email}
                                            onChange={(event) =>
                                                setData(
                                                    'email',
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={Boolean(errors.email)}
                                            aria-describedby={
                                                errors.email
                                                    ? 'admin-email-error'
                                                    : undefined
                                            }
                                            placeholder="admin@gmail.com"
                                            className={`${inputClass} py-3 pl-11`}
                                        />
                                    </div>
                                    {errors.email ? (
                                        <p
                                            id="admin-email-error"
                                            className="mt-1.5 text-sm text-red-600"
                                        >
                                            {errors.email}
                                        </p>
                                    ) : null}
                                </div>

                                <div>
                                    <label
                                        htmlFor="admin-password"
                                        className="field-label"
                                    >
                                        Password
                                    </label>
                                    <div className="relative">
                                        <span
                                            className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-muted"
                                            aria-hidden="true"
                                        >
                                            <LockIcon className="h-[18px] w-[18px]" />
                                        </span>
                                        <input
                                            id="admin-password"
                                            type={
                                                showPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            name="password"
                                            autoComplete="current-password"
                                            value={data.password}
                                            onChange={(event) =>
                                                setData(
                                                    'password',
                                                    event.target.value,
                                                )
                                            }
                                            aria-invalid={Boolean(
                                                errors.password,
                                            )}
                                            aria-describedby={
                                                errors.password
                                                    ? 'admin-password-error'
                                                    : undefined
                                            }
                                            placeholder="Enter your password"
                                            className={`${inputClass} py-3 pr-12 pl-11`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(
                                                    (current) => !current,
                                                )
                                            }
                                            aria-label={
                                                showPassword
                                                    ? 'Hide password'
                                                    : 'Show password'
                                            }
                                            aria-pressed={showPassword}
                                            className="absolute inset-y-0 right-1.5 flex w-9 cursor-pointer items-center justify-center text-muted transition-colors hover:text-brand"
                                        >
                                            {showPassword ? (
                                                <EyeOffIcon className="h-[18px] w-[18px]" />
                                            ) : (
                                                <EyeIcon className="h-[18px] w-[18px]" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password ? (
                                        <p
                                            id="admin-password-error"
                                            className="mt-1.5 text-sm text-red-600"
                                        >
                                            {errors.password}
                                        </p>
                                    ) : null}
                                </div>

                                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink/80">
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(event) =>
                                            setData(
                                                'remember',
                                                event.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 cursor-pointer accent-brand"
                                    />
                                    Keep me signed in on this device
                                </label>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-strong disabled:cursor-wait disabled:opacity-70"
                                >
                                    {processing ? (
                                        <>
                                            <span
                                                className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white motion-reduce:animate-none"
                                                aria-hidden="true"
                                            />
                                            Signing in…
                                        </>
                                    ) : (
                                        <>
                                            Sign in to admin
                                            <ArrowRightIcon
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </>
                                    )}
                                </button>
                            </form>

                            <p className="mt-6 border-t border-line pt-5 text-sm leading-relaxed text-muted">
                                Authorised staff only. Customers can track a
                                service or reach the team from the public
                                website.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </LanguageProvider>
    );
}

export default AdminLogin;
