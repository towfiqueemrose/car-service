import { Head, Link } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { CTABand } from '@/components/CTABand';
import { PageHero } from '@/components/PageHero';
import { SectionHeading } from '@/components/SectionHeading';
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    CheckIcon,
    ChevronDownIcon,
    iconMap,
} from '@/components/icons';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import type { ServiceListing } from '@/lib/serviceTypes';
import { contact } from '@/routes';
import { show as serviceShow } from '@/routes/services';

type ServicesProps = {
    services: ServiceListing[];
};

function Services({ services }: ServicesProps) {
    const { copy, lang } = useLanguage();
    const scopeRef = useReveal<HTMLDivElement>();
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    return (
        <div ref={scopeRef}>
            <Head title={copy.meta.servicesTitle}>
                <meta name="description" content={copy.servicesPage.heroText} />
            </Head>

            <PageHero
                eyebrow={copy.servicesPage.heroEyebrow}
                title={copy.servicesPage.heroTitle}
                description={copy.servicesPage.heroText}
            />

            {/* Service details */}
            <section className="py-16 sm:py-20 lg:py-24">
                <div className="shell grid gap-6 lg:grid-cols-2">
                    {services.length === 0 ? (
                        <p className="col-span-full border border-dashed border-line px-5 py-10 text-center text-sm text-muted lg:col-span-2">
                            Services are being updated. Please check back soon.
                        </p>
                    ) : null}
                    {services.map((service, index) => {
                        const iconKey = (
                            service.icon in iconMap ? service.icon : 'wrench'
                        ) as keyof typeof iconMap;
                        const Icon = iconMap[iconKey];

                        return (
                            <article
                                key={service.slug}
                                data-reveal
                                data-reveal-delay={String((index % 2) * 0.08)}
                                className="group flex flex-col border border-line bg-white transition-all duration-300 hover:border-ink/60 hover:shadow-[0_28px_60px_-36px_rgba(14,16,19,0.4)]"
                            >
                                <div className="relative h-48 overflow-hidden bg-ink sm:h-52">
                                    {service.bannerImage ? (
                                        <>
                                            <img
                                                src={service.bannerImage}
                                                alt={service.bannerAlt[lang]}
                                                loading="lazy"
                                                className="h-full w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                                            />
                                            <div
                                                className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent"
                                                aria-hidden="true"
                                            />
                                        </>
                                    ) : (
                                        <div
                                            className="grid-lines absolute inset-0 flex items-center justify-center"
                                            aria-hidden="true"
                                        >
                                            <Icon className="h-20 w-20 text-brand/80 transition-transform duration-500 group-hover:scale-110" />
                                        </div>
                                    )}

                                    <span className="absolute top-5 left-5 inline-flex items-center gap-2 bg-ink/85 px-3 py-1.5 text-[11px] font-semibold tracking-[0.06em] text-white backdrop-blur-sm">
                                        <Icon className="h-3.5 w-3.5 text-brand" />
                                        {service.estimatedTime[lang]}
                                    </span>

                                    {!service.bannerImage ? (
                                        <span
                                            className="absolute right-5 bottom-3 font-en text-6xl leading-none text-white/10"
                                            aria-hidden="true"
                                        >
                                            0{index + 1}
                                        </span>
                                    ) : null}
                                </div>

                                <div className="flex flex-1 flex-col p-6 sm:p-7">
                                    <div className="flex items-start justify-between gap-4">
                                        <h2 className="headline text-xl text-ink sm:text-2xl">
                                            {service.title[lang]}
                                        </h2>
                                        <span className="pt-1 font-en text-sm text-muted/50">
                                            0{index + 1}
                                        </span>
                                    </div>

                                    <p className="mt-3 text-[15px] leading-relaxed text-muted">
                                        {service.shortDescription[lang]}
                                    </p>

                                    <p className="mt-6 text-muted overline">
                                        {copy.servicesPage.includesLabel}
                                    </p>
                                    <ul className="mt-3 space-y-2.5">
                                        {service.features.map(
                                            (feature, featureIndex) => (
                                                <li
                                                    key={featureIndex}
                                                    className="flex items-start gap-2.5 text-sm text-ink/85"
                                                >
                                                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                                                    {feature[lang]}
                                                </li>
                                            ),
                                        )}
                                    </ul>

                                    <div className="mt-6 flex flex-1 items-end justify-between gap-4 border-t border-line pt-5">
                                        <span className="headline text-lg text-ink">
                                            {formatTaka(
                                                service.priceFrom,
                                                lang,
                                            )}
                                        </span>
                                        <Link
                                            href={serviceShow(service.slug)}
                                            className="group/link inline-flex items-center gap-2 text-brand transition-colors hover:text-ink"
                                        >
                                            <span className="overline">
                                                {copy.servicesSection.cardCta}
                                            </span>
                                            <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* Packages */}
            <section className="bg-mist py-20 sm:py-24 lg:py-28">
                <div className="shell">
                    <SectionHeading
                        eyebrow={copy.servicesPage.packagesEyebrow}
                        title={copy.servicesPage.packagesTitle}
                        description={copy.servicesPage.packagesText}
                        align="center"
                    />

                    <div className="mt-12 grid gap-5 lg:grid-cols-3">
                        {copy.servicesPage.packages.map((plan, index) => (
                            <div
                                key={plan.name}
                                data-reveal
                                data-reveal-delay={String(index * 0.08)}
                                className={`relative flex h-full flex-col p-7 sm:p-8 ${
                                    plan.featured
                                        ? 'bg-ink text-white shadow-[0_30px_60px_-30px_rgba(14,16,19,0.6)] lg:-translate-y-3'
                                        : 'border border-line bg-white'
                                }`}
                            >
                                {plan.featured ? (
                                    <span className="absolute top-0 right-0 bg-brand px-4 py-1.5 text-white">
                                        <span className="overline">
                                            {copy.servicesPage.popular}
                                        </span>
                                    </span>
                                ) : null}

                                <h3
                                    className={`headline text-2xl ${
                                        plan.featured
                                            ? 'pr-28 text-white'
                                            : 'text-ink'
                                    }`}
                                >
                                    {plan.name}
                                </h3>
                                <p
                                    className={`mt-1.5 text-sm ${
                                        plan.featured
                                            ? 'text-white/55'
                                            : 'text-muted'
                                    }`}
                                >
                                    {plan.tagline}
                                </p>

                                <div className="mt-7 flex items-end gap-1.5">
                                    <span
                                        className={`headline text-[2.1rem] leading-none sm:text-[2.5rem] ${
                                            plan.featured
                                                ? 'text-white'
                                                : 'text-ink'
                                        }`}
                                    >
                                        {plan.price}
                                    </span>
                                    <span
                                        className={`pb-1 text-sm ${
                                            plan.featured
                                                ? 'text-white/55'
                                                : 'text-muted'
                                        }`}
                                    >
                                        {plan.unit}
                                    </span>
                                </div>

                                <div
                                    className={`my-7 h-px w-full ${
                                        plan.featured
                                            ? 'bg-white/10'
                                            : 'bg-line'
                                    }`}
                                    aria-hidden="true"
                                />

                                <ul className="flex-1 space-y-3">
                                    {plan.features.map((feature) => (
                                        <li
                                            key={feature}
                                            className={`flex items-start gap-2.5 text-[15px] ${
                                                plan.featured
                                                    ? 'text-white/80'
                                                    : 'text-ink/85'
                                            }`}
                                        >
                                            <span
                                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center ${
                                                    plan.featured
                                                        ? 'bg-brand text-white'
                                                        : 'bg-brand-soft text-brand'
                                                }`}
                                            >
                                                <CheckIcon className="h-3.5 w-3.5" />
                                            </span>
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href={contact()}
                                    className={`btn group mt-8 w-full ${
                                        plan.featured
                                            ? 'btn-primary'
                                            : 'btn-dark'
                                    }`}
                                >
                                    {plan.cta}
                                    <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-20 sm:py-24">
                <div className="shell">
                    <SectionHeading
                        eyebrow={copy.servicesPage.faqEyebrow}
                        title={copy.servicesPage.faqTitle}
                        description={copy.servicesPage.faqText}
                        align="center"
                    />

                    <div className="mx-auto mt-10 max-w-3xl border-t border-line">
                        {copy.servicesPage.faq.map((faq, index) => {
                            const isOpen = openFaq === index;

                            return (
                                <div
                                    key={faq.q}
                                    className="border-b border-line"
                                    data-reveal
                                    data-reveal-delay={String(index * 0.04)}
                                >
                                    <h3>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setOpenFaq(
                                                    isOpen ? null : index,
                                                )
                                            }
                                            aria-expanded={isOpen}
                                            aria-controls={`faq-panel-${index}`}
                                            className="flex w-full cursor-pointer items-center justify-between gap-5 py-5 text-left"
                                        >
                                            <span className="flex items-baseline gap-3.5">
                                                <span className="font-en text-xs text-brand">
                                                    0{index + 1}
                                                </span>
                                                <span className="text-base font-semibold text-ink sm:text-lg">
                                                    {faq.q}
                                                </span>
                                            </span>
                                            <span
                                                className={`flex h-8 w-8 shrink-0 items-center justify-center border transition-all duration-300 ${
                                                    isOpen
                                                        ? 'rotate-180 border-brand bg-brand text-white'
                                                        : 'border-line text-ink'
                                                }`}
                                                aria-hidden="true"
                                            >
                                                <ChevronDownIcon className="h-4 w-4" />
                                            </span>
                                        </button>
                                    </h3>
                                    <div
                                        id={`faq-panel-${index}`}
                                        className={`grid transition-all duration-300 ease-out ${
                                            isOpen
                                                ? 'grid-rows-[1fr] opacity-100'
                                                : 'grid-rows-[0fr] opacity-0'
                                        }`}
                                    >
                                        <div className="overflow-hidden">
                                            <p className="pr-8 pb-6 text-[15px] leading-relaxed text-muted sm:pl-8">
                                                {faq.a}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            <CTABand />
        </div>
    );
}

Services.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default Services;
