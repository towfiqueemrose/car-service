import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PageHero } from '@/components/PageHero';
import { ArrowRightIcon, FileTextIcon } from '@/components/icons';
import { SiteLayout } from '@/layouts/SiteLayout';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import { home, trackService } from '@/routes';

function Login() {
    const { lang } = useLanguage();
    const t = trackServiceCopy[lang].placeholders.login;

    return (
        <div>
            <Head title={t.metaTitle}>
                <meta name="description" content={t.text} />
            </Head>

            <PageHero
                eyebrow={t.eyebrow}
                title={t.title}
                description={t.text}
            />

            <section className="py-12 sm:py-16">
                <div className="shell max-w-2xl">
                    <div className="border border-t-4 border-line border-t-brand bg-white p-6 sm:p-8">
                        <span className="flex h-11 w-11 items-center justify-center bg-brand-soft text-brand">
                            <FileTextIcon
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </span>
                        <h2 className="headline mt-5 text-xl text-ink sm:text-2xl">
                            {t.noteTitle}
                        </h2>
                        <p className="mt-3 text-[15px] leading-relaxed text-muted">
                            {t.noteText}
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <Link
                                href={trackService()}
                                className="btn btn-primary group"
                            >
                                {t.backToTrack}
                                <ArrowRightIcon
                                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                    aria-hidden="true"
                                />
                            </Link>
                            <Link
                                href={home()}
                                className="btn border border-ink/15 bg-white text-ink hover:border-brand hover:text-brand"
                            >
                                {t.backHome}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

Login.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default Login;
