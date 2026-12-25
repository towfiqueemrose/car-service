import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ArrowRightIcon, ArrowUpRightIcon } from '@/components/icons';
import { SiteLayout } from '@/layouts/SiteLayout';
import { useLanguage } from '@/lib/i18n';
import { notFoundCopy } from '@/lib/serviceDetailCopy';
import { home, services } from '@/routes';

function NotFound() {
    const { lang } = useLanguage();
    const t = notFoundCopy[lang];

    return (
        <div className="relative overflow-hidden bg-ink text-white">
            <Head title={t.metaTitle}>
                <meta name="description" content={t.text} />
            </Head>

            <div
                className="grid-lines absolute inset-0 opacity-60"
                aria-hidden="true"
            />
            <div
                className="absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full border-[36px] border-brand/15"
                aria-hidden="true"
            />

            <div className="shell relative flex min-h-[70vh] flex-col justify-center py-20 sm:py-24 lg:py-28">
                <p
                    className="font-en text-7xl leading-none text-brand sm:text-8xl lg:text-[9rem]"
                    aria-hidden="true"
                >
                    404
                </p>
                <p className="mt-6 text-brand overline">{t.eyebrow}</p>
                <h1 className="headline mt-3 max-w-2xl text-3xl text-balance text-white sm:text-4xl lg:text-5xl">
                    {t.title}
                </h1>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/65 sm:text-base">
                    {t.text}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                    <Link href={home()} className="btn btn-primary group">
                        {t.home}
                        <ArrowRightIcon
                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                            aria-hidden="true"
                        />
                    </Link>
                    <Link href={services()} className="btn btn-outline group">
                        {t.services}
                        <ArrowUpRightIcon
                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                        />
                    </Link>
                </div>
            </div>

            <div className="hazard h-1.5 w-full" aria-hidden="true" />
        </div>
    );
}

NotFound.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default NotFound;
