import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PageHero } from '@/components/PageHero';
import { SiteLayout } from '@/layouts/SiteLayout';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import { login, trackService } from '@/routes';

type EstimateProps = {
    estimateId: string;
};

function Estimate({ estimateId }: EstimateProps) {
    const { lang } = useLanguage();
    const t = trackServiceCopy[lang].placeholders.estimate;

    return (
        <div>
            <Head title={t.metaTitle}>
                <meta name="description" content={t.text} />
                <meta name="robots" content="noindex, follow" />
            </Head>

            <PageHero
                eyebrow={t.eyebrow}
                title={t.title}
                description={t.text}
            />

            <section className="py-12 sm:py-16">
                <div className="shell max-w-2xl">
                    <div className="border border-l-4 border-amber-200 border-l-amber-500 bg-amber-50 p-6 sm:p-8">
                        <p className="text-amber-700 overline">{t.refLabel}</p>
                        <p className="mt-2 font-en text-2xl font-semibold tracking-[0.06em] text-amber-950">
                            {estimateId}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-amber-900/80">
                            {t.text}
                        </p>
                        <div className="mt-6 flex flex-wrap gap-3">
                            <Link
                                href={login()}
                                className="btn bg-ink text-white hover:bg-brand"
                            >
                                {t.signIn}
                            </Link>
                            <Link
                                href={trackService()}
                                className="btn border border-amber-300 bg-transparent text-amber-950 hover:border-amber-500"
                            >
                                {t.backToTrack}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

Estimate.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default Estimate;
