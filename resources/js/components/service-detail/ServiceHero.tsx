import { Link } from '@inertiajs/react';
import {
    ArrowRightIcon,
    ClockIcon,
    PhoneIcon,
    ShieldIcon,
} from '@/components/icons';
import { formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { serviceDetailCopy } from '@/lib/serviceDetailCopy';
import type { ServiceDetail } from '@/lib/serviceTypes';

type ServiceHeroProps = {
    service: ServiceDetail;
    bookingHref: string;
};

export function ServiceHero({ service, bookingHref }: ServiceHeroProps) {
    const { lang, copy } = useLanguage();
    const t = serviceDetailCopy[lang].hero;

    return (
        <section aria-labelledby="service-title" className="bg-white">
            <div className="shell grid items-center gap-10 py-10 sm:py-12 lg:grid-cols-12 lg:gap-12 lg:py-16">
                <div className="lg:col-span-7" data-reveal>
                    <p className="eyebrow">
                        <span className="h-2 w-2 bg-brand" aria-hidden="true" />
                        {service.category[lang]}
                    </p>
                    <h1
                        id="service-title"
                        className="headline mt-4 text-[2rem] leading-tight text-balance text-ink sm:text-4xl lg:text-[2.9rem]"
                    >
                        {service.title[lang]}
                    </h1>
                    <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
                        {service.shortDescription[lang]}
                    </p>

                    <ul className="mt-6 flex flex-wrap gap-2.5">
                        <li className="inline-flex items-center gap-2 border border-line bg-mist/70 px-3.5 py-2 text-[13px] text-ink">
                            <span className="text-muted">{t.startsFrom}:</span>
                            <span className="headline text-[15px] text-ink">
                                {formatTaka(service.priceFrom, lang)}
                            </span>
                        </li>
                        <li className="inline-flex items-center gap-2 border border-line bg-mist/70 px-3.5 py-2 text-[13px] text-ink">
                            <ClockIcon
                                className="h-4 w-4 text-brand"
                                aria-hidden="true"
                            />
                            <span className="text-muted">{t.estTime}:</span>
                            {service.estimatedTime[lang]}
                        </li>
                        <li className="inline-flex items-center gap-2 border border-line bg-mist/70 px-3.5 py-2 text-[13px] text-ink">
                            <ShieldIcon
                                className="h-4 w-4 text-brand"
                                aria-hidden="true"
                            />
                            <span className="text-muted">{t.warranty}:</span>
                            {service.warranty[lang]}
                        </li>
                    </ul>

                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            href={bookingHref}
                            className="btn btn-primary group"
                        >
                            {t.book}
                            <ArrowRightIcon
                                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                aria-hidden="true"
                            />
                        </Link>
                        <a
                            href={`tel:${copy.topbar.phoneHref}`}
                            className="btn border border-ink/15 bg-white text-ink hover:border-brand hover:text-brand"
                        >
                            <PhoneIcon className="h-4 w-4" aria-hidden="true" />
                            {t.call}
                        </a>
                    </div>
                </div>

                <div
                    className="lg:col-span-5"
                    data-reveal
                    data-reveal-delay="0.08"
                >
                    <figure className="overflow-hidden rounded-2xl border border-line bg-mist">
                        <img
                            src={service.bannerImage}
                            alt={service.bannerAlt[lang]}
                            width={1200}
                            height={900}
                            fetchPriority="high"
                            className="aspect-[4/3] h-full w-full object-cover"
                        />
                    </figure>
                </div>
            </div>
        </section>
    );
}
