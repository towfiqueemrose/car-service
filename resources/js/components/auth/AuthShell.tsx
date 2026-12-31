import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Logo } from '@/components/Logo';
import { PhoneIcon, iconMap } from '@/components/icons';
import { useLanguage } from '@/lib/i18n';
import { authCopy } from '@/lib/authCopy';
import { home } from '@/routes';

export type AuthPage =
    | 'login'
    | 'register'
    | 'forgotPassword'
    | 'resetPassword';

type AuthShellProps = {
    current: AuthPage;
    children: ReactNode;
};

export function AuthShell({ current, children }: AuthShellProps) {
    const { lang, copy } = useLanguage();
    const t = authCopy[lang];
    const panel = t.common.panel;
    const breadcrumb = t[current].breadcrumb;

    return (
        <section className="relative overflow-hidden border-b border-line bg-mist/50 py-8 sm:py-12 lg:py-16">
            <div
                className="pointer-events-none absolute -top-28 -right-28 h-80 w-80 rounded-full border-[30px] border-brand/10"
                aria-hidden="true"
            />
            <div className="shell relative">
                <nav aria-label={t.common.breadcrumbAria}>
                    <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-muted">
                        <li>
                            <Link
                                href={home()}
                                className="transition-colors hover:text-brand"
                            >
                                {copy.nav.home}
                            </Link>
                        </li>
                        <li aria-hidden="true" className="text-muted/40">
                            /
                        </li>
                        <li
                            aria-current="page"
                            className="font-medium text-ink"
                        >
                            {breadcrumb}
                        </li>
                    </ol>
                </nav>

                <div className="mt-5 grid overflow-hidden border border-line bg-white shadow-[0_30px_70px_-45px_rgba(14,16,19,0.4)] lg:grid-cols-12">
                    <aside className="relative hidden overflow-hidden bg-ink p-10 text-white lg:col-span-5 lg:flex lg:flex-col xl:p-12">
                        <div
                            className="grid-lines absolute inset-0 opacity-60"
                            aria-hidden="true"
                        />
                        <div
                            className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full border-[30px] border-brand/20"
                            aria-hidden="true"
                        />
                        <div
                            className="pointer-events-none absolute -right-10 -bottom-10 h-44 w-44 rounded-full border-[8px] border-white/5"
                            aria-hidden="true"
                        />

                        <div className="relative flex h-full flex-col">
                            <Link
                                href={home()}
                                className="w-fit"
                                aria-label={`Carvice — ${copy.nav.home}`}
                            >
                                <Logo />
                            </Link>

                            <div className="mt-12 xl:mt-14">
                                <p className="eyebrow">
                                    <span
                                        className="h-2 w-2 bg-brand"
                                        aria-hidden="true"
                                    />
                                    {panel.eyebrow}
                                </p>
                                <p className="headline mt-5 text-3xl text-balance text-white xl:text-[2.4rem]">
                                    {panel.title}{' '}
                                    <span className="text-brand">
                                        {panel.titleAccent}
                                    </span>
                                </p>
                                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/60">
                                    {panel.text}
                                </p>
                            </div>

                            <ul className="mt-10 space-y-5">
                                {panel.points.map((point) => {
                                    const Icon = iconMap[point.icon];

                                    return (
                                        <li
                                            key={point.title}
                                            className="flex items-start gap-3.5"
                                        >
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/10 bg-white/[0.04] text-brand">
                                                <Icon
                                                    className="h-[18px] w-[18px]"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <span>
                                                <span className="block text-sm font-semibold text-white">
                                                    {point.title}
                                                </span>
                                                <span className="mt-1 block text-xs leading-relaxed text-white/50">
                                                    {point.text}
                                                </span>
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>

                            <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-6 text-sm">
                                <span className="text-white/45">
                                    {panel.helpLabel}
                                </span>
                                <a
                                    href={`tel:${copy.topbar.phoneHref}`}
                                    className="inline-flex items-center gap-2 font-semibold text-white transition-colors hover:text-brand"
                                >
                                    <PhoneIcon
                                        className="h-4 w-4 text-brand"
                                        aria-hidden="true"
                                    />
                                    <span dir="ltr">{copy.topbar.phone}</span>
                                </a>
                            </div>
                        </div>
                    </aside>

                    <div className="min-w-0 p-6 sm:p-10 lg:col-span-7 xl:p-12">
                        {children}
                    </div>
                </div>
            </div>
        </section>
    );
}
