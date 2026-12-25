import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { CTABand } from '@/components/CTABand';
import { SectionHeading } from '@/components/SectionHeading';
import { StatsRow } from '@/components/StatsRow';
import WheelScene from '@/components/WheelScene';
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    AwardIcon,
    CheckIcon,
    PhoneIcon,
    ShieldIcon,
    StarIcon,
    iconMap,
} from '@/components/icons';
import { useHeroIntro } from '@/hooks/useHeroIntro';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { useLanguage } from '@/lib/i18n';
import type { ServiceListing } from '@/lib/serviceTypes';
import { contact, services } from '@/routes';
import { show as serviceShow } from '@/routes/services';

type HomeProps = {
    services: ServiceListing[];
};

function Home({ services: dbServices }: HomeProps) {
    const { copy, lang } = useLanguage();
    const scopeRef = useReveal<HTMLDivElement>();
    const heroRef = useHeroIntro<HTMLElement>();

    const heroWords = [
        ...copy.hero.titleTop
            .split(' ')
            .map((word) => ({ word, accent: false })),
        ...copy.hero.titleAccent
            .split(' ')
            .map((word) => ({ word, accent: true })),
        ...copy.hero.titleTail
            .split(' ')
            .map((word) => ({ word, accent: false })),
    ].filter((entry) => entry.word.length > 0);

    return (
        <div ref={scopeRef}>
            <Head title={copy.meta.homeTitle}>
                <meta name="description" content={copy.hero.description} />
            </Head>

            {/* Hero */}
            <section
                ref={heroRef}
                className="relative overflow-hidden bg-ink text-white"
            >
                <img
                    src="/images/hero-hood.jpg"
                    alt=""
                    aria-hidden="true"
                    fetchPriority="high"
                    data-hero="bg"
                    className="absolute inset-0 h-full w-full object-cover opacity-25 will-change-transform"
                />
                <div
                    className="absolute inset-0 bg-gradient-to-r from-ink via-ink/92 to-ink/55"
                    aria-hidden="true"
                />
                <div
                    className="grid-lines hero-grid-pan absolute inset-0 opacity-40"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                    aria-hidden="true"
                >
                    <div className="hero-beam absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent opacity-0" />
                </div>
                <div
                    className="pointer-events-none absolute top-1/2 -right-24 h-[620px] w-[620px] -translate-y-1/2"
                    aria-hidden="true"
                >
                    <div
                        data-hero="glow"
                        className="h-full w-full rounded-full bg-brand/15 blur-[120px] will-change-transform"
                    />
                </div>

                <div className="shell relative grid items-center gap-10 pt-14 pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6 lg:pt-16 lg:pb-24">
                    <div>
                        <p className="eyebrow" data-hero="eyebrow">
                            <span
                                className="h-2 w-2 bg-brand"
                                aria-hidden="true"
                            />
                            {copy.hero.eyebrow}
                        </p>
                        <h1 className="headline mt-5 text-[2.3rem] leading-[1.25] text-balance text-white sm:text-5xl sm:leading-[1.22] lg:text-[3.2rem] lg:leading-[1.2] xl:text-[3.65rem]">
                            {heroWords.map((entry, index) => (
                                <span key={`${entry.word}-${index}`}>
                                    <span className="-mt-[0.14em] -mb-[0.16em] inline-block overflow-hidden pt-[0.14em] pb-[0.16em] align-bottom">
                                        <span
                                            data-hero="word"
                                            className={`inline-block will-change-transform ${
                                                entry.accent ? 'text-brand' : ''
                                            }`}
                                        >
                                            {entry.word}
                                        </span>
                                    </span>
                                    {index < heroWords.length - 1 ? ' ' : null}
                                </span>
                            ))}
                        </h1>
                        <p
                            className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/70 sm:text-base"
                            data-hero="desc"
                        >
                            {copy.hero.description}
                        </p>
                        <div
                            className="mt-8 flex flex-wrap gap-3"
                            data-hero="cta"
                        >
                            <Link
                                href={contact()}
                                className="btn btn-primary group"
                            >
                                {copy.hero.primary}
                                <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                            </Link>
                            <Link
                                href={services()}
                                className="btn btn-outline group"
                            >
                                {copy.hero.secondary}
                                <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </Link>
                        </div>
                        <p
                            className="mt-7 inline-flex items-center gap-2.5 text-[13px] text-white/60"
                            data-hero="note"
                        >
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping bg-brand opacity-70 motion-reduce:animate-none" />
                                <span className="relative inline-flex h-2 w-2 bg-brand" />
                            </span>
                            {copy.hero.note}
                        </p>
                    </div>

                    <div
                        className="relative mx-auto w-full max-w-[560px]"
                        data-hero="visual"
                    >
                        <div
                            className="pointer-events-none absolute inset-0 flex items-center justify-center"
                            aria-hidden="true"
                        >
                            <div className="hero-spin-slow relative aspect-square h-[82%] rounded-full border border-white/10">
                                <span className="absolute top-0 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 bg-brand shadow-[0_0_18px_rgba(255,77,20,0.95)]" />
                            </div>
                            <div className="hero-spin-reverse absolute aspect-square h-[62%] rounded-full border border-dashed border-white/15" />
                            <svg
                                className="hero-spin-slow-reverse absolute aspect-square h-[44%] -rotate-90"
                                viewBox="0 0 100 100"
                                fill="none"
                                aria-hidden="true"
                            >
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="46"
                                    stroke="rgba(255, 77, 20, 0.5)"
                                    strokeWidth="1.4"
                                    strokeDasharray="64 225"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </div>

                        <WheelScene className="relative h-[340px] w-full sm:h-[440px] lg:h-[580px]" />

                        <div
                            className="absolute top-2 right-0 hidden sm:block"
                            data-hero="badge"
                        >
                            <div className="hero-float flex items-center gap-3 bg-white px-4 py-3.5 text-ink shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand text-white">
                                    <AwardIcon className="h-5 w-5" />
                                </span>
                                <span>
                                    <span className="block text-sm font-semibold text-ink">
                                        {copy.hero.badge1Title}
                                    </span>
                                    <span className="block text-xs text-muted">
                                        {copy.hero.badge1Text}
                                    </span>
                                </span>
                            </div>
                        </div>

                        <div
                            className="absolute bottom-3 left-0"
                            data-hero="badge"
                        >
                            <div className="hero-float-delayed flex items-center gap-3 border-l-2 border-brand bg-white px-4 py-3.5 text-ink shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-ink text-brand">
                                    <ShieldIcon className="h-5 w-5" />
                                </span>
                                <span>
                                    <span className="block text-sm font-semibold text-ink">
                                        {copy.hero.badge2Title}
                                    </span>
                                    <span className="block text-xs text-muted">
                                        {copy.hero.badge2Text}
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Overlapping info strip */}
            <section className="relative z-10 -mt-8 lg:-mt-10">
                <div className="shell grid gap-4 md:grid-cols-3">
                    {copy.strip.items.map((item, index) => {
                        const Icon = iconMap[item.icon];
                        const highlighted = index === 2;

                        return (
                            <div
                                key={item.title}
                                data-reveal
                                data-reveal-delay={String(index * 0.08)}
                                className={`flex items-start gap-4 p-6 shadow-[0_22px_50px_-30px_rgba(14,16,19,0.45)] sm:p-7 ${
                                    highlighted
                                        ? 'bg-brand text-white'
                                        : 'border border-line bg-white text-ink'
                                }`}
                            >
                                <span
                                    className={`flex h-12 w-12 shrink-0 items-center justify-center ${
                                        highlighted
                                            ? 'bg-white/15 text-white'
                                            : 'bg-brand-soft text-brand'
                                    }`}
                                >
                                    <Icon className="h-6 w-6" />
                                </span>
                                <div>
                                    <h3 className="headline text-lg">
                                        {item.title}
                                    </h3>
                                    <p
                                        className={`mt-1.5 text-sm leading-relaxed ${
                                            highlighted
                                                ? 'text-white/85'
                                                : 'text-muted'
                                        }`}
                                    >
                                        {item.text}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Stats */}
            <section className="shell pt-12 sm:pt-14 lg:pt-16">
                <StatsRow />
            </section>

            {/* Services preview */}
            <section className="pt-16 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
                <div className="shell">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <SectionHeading
                            eyebrow={copy.servicesSection.eyebrow}
                            title={copy.servicesSection.title}
                            description={copy.servicesSection.description}
                        />
                        <Link
                            href={services()}
                            className="group hidden shrink-0 items-center gap-2.5 border-b border-ink pb-1.5 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand lg:inline-flex"
                        >
                            {copy.servicesSection.more}
                            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                    </div>

                    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
                        {dbServices.map((service, index) => {
                            const iconKey = (
                                service.icon in iconMap
                                    ? service.icon
                                    : 'wrench'
                            ) as keyof typeof iconMap;
                            const Icon = iconMap[iconKey];

                            return (
                                <Link
                                    key={service.slug}
                                    href={serviceShow(service.slug)}
                                    data-reveal
                                    data-reveal-delay={String(
                                        (index % 3) * 0.07,
                                    )}
                                    className="group relative flex h-full flex-col border border-line bg-white p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-ink hover:shadow-[0_26px_50px_-28px_rgba(14,16,19,0.45)]"
                                >
                                    <span
                                        className="absolute top-0 left-0 h-[3px] w-0 bg-brand transition-all duration-300 group-hover:w-full"
                                        aria-hidden="true"
                                    />
                                    <div className="flex items-start justify-between">
                                        <span className="flex h-12 w-12 items-center justify-center bg-brand-soft text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                                            <Icon className="h-6 w-6" />
                                        </span>
                                        <span className="font-en text-sm tracking-[0.12em] text-muted/50">
                                            {String(index + 1).padStart(2, '0')}
                                        </span>
                                    </div>
                                    <h3 className="headline mt-6 text-xl text-ink">
                                        {service.title[lang]}
                                    </h3>
                                    <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">
                                        {service.shortDescription[lang]}
                                    </p>
                                    <span className="mt-6 inline-flex items-center gap-2 text-brand">
                                        <span className="overline">
                                            {copy.servicesSection.cardCta}
                                        </span>
                                        <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    </span>
                                </Link>
                            );
                        })}
                    </div>

                    <div className="mt-8 lg:hidden">
                        <Link
                            href={services()}
                            className="btn btn-dark group w-full sm:w-auto"
                        >
                            {copy.servicesSection.more}
                            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Why Carvice */}
            <section className="bg-mist py-20 sm:py-24 lg:py-28">
                <div className="shell grid items-center gap-14 lg:grid-cols-2 lg:gap-16">
                    <div className="relative mb-10 lg:mb-0" data-reveal>
                        <div
                            className="absolute -top-3 -left-3 h-28 w-28 border-t-4 border-l-4 border-brand"
                            aria-hidden="true"
                        />
                        <img
                            src="/images/about-workshop.jpg"
                            alt={copy.why.imageAlt}
                            loading="lazy"
                            className="relative aspect-[4/5] w-full object-cover sm:aspect-[5/4] lg:aspect-[4/5]"
                        />
                        <div className="absolute top-4 right-4 bg-brand px-4 py-3 text-white shadow-lg sm:top-6 sm:right-6">
                            <p className="headline text-2xl">
                                {copy.why.chipTitle}
                            </p>
                            <p className="mt-0.5 text-[11px] text-white/85">
                                {copy.why.chipText}
                            </p>
                        </div>
                        <div className="absolute right-3 -bottom-6 w-[250px] max-w-[80%] bg-ink p-6 text-white shadow-2xl sm:right-6">
                            <ShieldIcon className="h-8 w-8 text-brand" />
                            <p className="headline mt-4 text-2xl text-white">
                                {copy.why.badgeTitle}
                            </p>
                            <p className="mt-1 text-sm text-white/60">
                                {copy.why.badgeText}
                            </p>
                        </div>
                    </div>

                    <div>
                        <SectionHeading
                            eyebrow={copy.why.eyebrow}
                            title={copy.why.title}
                            description={copy.why.description}
                        />

                        <ul className="mt-8 grid gap-3.5 sm:grid-cols-2">
                            {copy.why.points.map((point, index) => (
                                <li
                                    key={point}
                                    className="flex items-start gap-3 text-[15px] font-medium text-ink"
                                    data-reveal
                                    data-reveal-delay={String(index * 0.05)}
                                >
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center bg-brand text-white">
                                        <CheckIcon className="h-3.5 w-3.5" />
                                    </span>
                                    {point}
                                </li>
                            ))}
                        </ul>

                        <div
                            className="mt-9 flex flex-wrap items-center gap-4"
                            data-reveal
                        >
                            <Link
                                href={contact()}
                                className="btn btn-dark group"
                            >
                                {copy.nav.book}
                                <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                            </Link>
                            <a
                                href={`tel:${copy.topbar.phoneHref}`}
                                className="inline-flex items-center gap-3 text-[15px] font-semibold text-ink transition-colors hover:text-brand"
                            >
                                <span className="flex h-11 w-11 items-center justify-center border border-ink/15 text-brand">
                                    <PhoneIcon className="h-4 w-4" />
                                </span>
                                <span dir="ltr">{copy.topbar.phone}</span>
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Process */}
            <section className="relative overflow-hidden bg-ink py-20 text-white sm:py-24 lg:py-28">
                <div
                    className="grid-lines absolute inset-0 opacity-60"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute top-0 -left-32 h-96 w-96 rounded-full bg-brand/10 blur-[110px]"
                    aria-hidden="true"
                />
                <div className="shell relative">
                    <SectionHeading
                        eyebrow={copy.process.eyebrow}
                        title={copy.process.title}
                        description={copy.process.description}
                        align="center"
                        dark
                    />

                    <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
                        {copy.process.steps.map((step, index) => (
                            <li
                                key={step.title}
                                data-reveal
                                data-reveal-delay={String(index * 0.08)}
                                className="group relative border border-white/10 bg-white/[0.03] p-7 transition-colors duration-300 hover:border-brand/60 hover:bg-white/[0.05]"
                            >
                                <span
                                    className="absolute top-0 left-0 h-[3px] w-12 bg-brand transition-all duration-300 group-hover:w-full"
                                    aria-hidden="true"
                                />
                                <div className="flex items-center justify-between">
                                    <span className="font-en text-5xl leading-none text-white/10">
                                        0{index + 1}
                                    </span>
                                    <span
                                        className="h-2 w-2 bg-brand"
                                        aria-hidden="true"
                                    />
                                </div>
                                <h3 className="headline mt-8 text-xl text-white">
                                    {step.title}
                                </h3>
                                <p className="mt-3 text-sm leading-relaxed text-white/60">
                                    {step.text}
                                </p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-20 sm:py-24 lg:py-28">
                <div className="shell">
                    <SectionHeading
                        eyebrow={copy.testimonials.eyebrow}
                        title={copy.testimonials.title}
                        description={copy.testimonials.description}
                        align="center"
                    />

                    <div className="mt-12 grid gap-5 lg:grid-cols-3">
                        {copy.testimonials.items.map((item, index) => (
                            <figure
                                key={item.name}
                                data-reveal
                                data-reveal-delay={String((index % 3) * 0.08)}
                                className="flex h-full flex-col border border-line bg-mist/60 p-7 transition-colors duration-300 hover:border-ink/40 sm:p-8"
                            >
                                <div className="flex items-center justify-between">
                                    <span
                                        className="flex gap-1 text-brand"
                                        aria-label={
                                            copy.testimonials.ratingLabel
                                        }
                                    >
                                        {Array.from({ length: 5 }).map(
                                            (_, starIndex) => (
                                                <StarIcon
                                                    key={starIndex}
                                                    className="h-4 w-4"
                                                />
                                            ),
                                        )}
                                    </span>
                                    <span
                                        className="font-en text-5xl leading-none text-brand/25"
                                        aria-hidden="true"
                                    >
                                        &ldquo;
                                    </span>
                                </div>
                                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink/85">
                                    &ldquo;{item.quote}&rdquo;
                                </blockquote>
                                <figcaption className="mt-7 flex items-center gap-3.5 border-t border-line pt-6">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-ink font-en text-xs tracking-[0.08em] text-white">
                                        {item.initials}
                                    </span>
                                    <span>
                                        <span className="block text-sm font-semibold text-ink">
                                            {item.name}
                                        </span>
                                        <span className="mt-0.5 block text-xs text-muted">
                                            {item.meta}
                                        </span>
                                    </span>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </div>
            </section>

            <CTABand />
        </div>
    );
}

Home.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default Home;
