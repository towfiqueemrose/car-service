import { Link } from '@inertiajs/react';
import { ArrowUpRightIcon } from '@/components/icons';
import { formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { serviceDetailCopy } from '@/lib/serviceDetailCopy';
import type { RelatedService } from '@/lib/serviceTypes';
import { show as serviceShow } from '@/routes/services';
import { DetailHeading } from './DetailHeading';
import { EmptyState } from './EmptyState';

export function RelatedServices({ services }: { services: RelatedService[] }) {
    const { lang } = useLanguage();
    const t = serviceDetailCopy[lang].related;

    return (
        <section aria-labelledby="related-title">
            <DetailHeading
                id="related-title"
                eyebrow={t.eyebrow}
                title={t.title}
                description={t.subtitle}
            />

            {services.length === 0 ? (
                <EmptyState text={t.empty} />
            ) : (
                <div
                    className={`mt-8 grid gap-5 sm:grid-cols-2 ${
                        services.length >= 4
                            ? 'lg:grid-cols-4'
                            : 'lg:grid-cols-3'
                    }`}
                >
                    {services.map((service) => (
                        <Link
                            key={service.slug}
                            href={serviceShow(service.slug)}
                            className="group flex h-full flex-col border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-ink/50"
                        >
                            <div className="relative aspect-[16/10] overflow-hidden bg-mist">
                                <img
                                    src={service.bannerImage}
                                    alt={service.bannerAlt[lang]}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            </div>
                            <div className="flex flex-1 flex-col p-5">
                                <p className="text-brand overline">
                                    {service.category[lang]}
                                </p>
                                <h3 className="headline mt-2 text-lg leading-snug text-ink">
                                    {service.title[lang]}
                                </h3>
                                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                                    {service.shortDescription[lang]}
                                </p>
                                <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                                    <div>
                                        <p className="text-[11px] text-muted">
                                            {t.from}
                                        </p>
                                        <p className="headline text-base text-ink">
                                            {formatTaka(
                                                service.priceFrom,
                                                lang,
                                            )}
                                        </p>
                                    </div>
                                    <span
                                        className="flex h-9 w-9 items-center justify-center border border-line text-ink transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-white"
                                        aria-hidden="true"
                                    >
                                        <ArrowUpRightIcon className="h-4 w-4" />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}
