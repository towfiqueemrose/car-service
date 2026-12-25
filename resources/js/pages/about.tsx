import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { CTABand } from '@/components/CTABand';
import { PageHero } from '@/components/PageHero';
import { SectionHeading } from '@/components/SectionHeading';
import { StatsRow } from '@/components/StatsRow';
import {
    ArrowRightIcon,
    CheckIcon,
    PinIcon,
    iconMap,
} from '@/components/icons';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { useLanguage } from '@/lib/i18n';
import { contact } from '@/routes';

function About() {
    const { copy } = useLanguage();
    const scopeRef = useReveal<HTMLDivElement>();

    return (
        <div ref={scopeRef}>
            <Head title={copy.meta.aboutTitle}>
                <meta name="description" content={copy.aboutPage.heroText} />
            </Head>

            <PageHero
                eyebrow={copy.aboutPage.heroEyebrow}
                title={copy.aboutPage.heroTitle}
                description={copy.aboutPage.heroText}
            />

            {/* Story */}
            <section className="py-16 sm:py-20 lg:py-24">
                <div className="shell grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
                    <div className="relative lg:col-span-5" data-reveal>
                        <div
                            className="absolute -bottom-3 -left-3 h-32 w-32 border-b-4 border-l-4 border-brand"
                            aria-hidden="true"
                        />
                        <img
                            src="/images/about-story.jpg"
                            alt={copy.aboutPage.storyAlt}
                            loading="lazy"
                            className="relative aspect-[4/5] w-full object-cover"
                        />
                        <div className="absolute right-2 bottom-5 flex items-center gap-3 border-l-4 border-brand bg-white px-4 py-3.5 shadow-[0_20px_50px_rgba(14,16,19,0.25)] sm:right-6">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-soft text-brand">
                                <PinIcon className="h-5 w-5" />
                            </span>
                            <span>
                                <span className="headline block text-base text-ink sm:text-lg">
                                    {copy.aboutPage.sinceTitle}
                                </span>
                                <span className="block text-xs text-muted">
                                    {copy.aboutPage.sinceText}
                                </span>
                            </span>
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        <SectionHeading
                            eyebrow={copy.aboutPage.storyEyebrow}
                            title={copy.aboutPage.storyTitle}
                        />

                        <div className="mt-5 space-y-4">
                            {copy.aboutPage.story.map((paragraph, index) => (
                                <p
                                    key={paragraph}
                                    className="text-[15px] leading-relaxed text-muted sm:text-base"
                                    data-reveal
                                    data-reveal-delay={String(index * 0.06)}
                                >
                                    {paragraph}
                                </p>
                            ))}
                        </div>

                        <div className="mt-8" data-reveal>
                            <Link
                                href={contact()}
                                className="btn btn-dark group"
                            >
                                {copy.aboutPage.storyCta}
                                <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Numbers + workshop */}
            <section className="relative overflow-hidden bg-ink py-16 text-white sm:py-20">
                <div
                    className="grid-lines absolute inset-0 opacity-60"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute top-0 -right-32 h-96 w-96 rounded-full bg-brand/10 blur-[110px]"
                    aria-hidden="true"
                />
                <div className="shell relative">
                    <StatsRow dark />

                    <div className="mt-12 border-t border-white/10 pt-8">
                        <p className="text-brand overline" data-reveal>
                            {copy.aboutPage.workshopTitle}
                        </p>
                        <ul className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                            {copy.aboutPage.workshopItems.map((item, index) => (
                                <li
                                    key={item}
                                    data-reveal
                                    data-reveal-delay={String(index * 0.06)}
                                    className="flex items-start gap-3 text-[15px] text-white/80"
                                >
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center bg-brand text-white">
                                        <CheckIcon className="h-3.5 w-3.5" />
                                    </span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="py-20 sm:py-24 lg:py-28">
                <div className="shell">
                    <SectionHeading
                        eyebrow={copy.aboutPage.valuesEyebrow}
                        title={copy.aboutPage.valuesTitle}
                        align="center"
                    />

                    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {copy.aboutPage.values.map((value, index) => {
                            const Icon = iconMap[value.icon];

                            return (
                                <div
                                    key={value.title}
                                    data-reveal
                                    data-reveal-delay={String(index * 0.07)}
                                    className="group border border-line bg-white p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-ink hover:shadow-[0_26px_50px_-28px_rgba(14,16,19,0.45)]"
                                >
                                    <div className="flex items-start justify-between">
                                        <span className="flex h-12 w-12 items-center justify-center bg-brand-soft text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                                            <Icon className="h-6 w-6" />
                                        </span>
                                        <span className="font-en text-sm tracking-[0.12em] text-muted/50">
                                            0{index + 1}
                                        </span>
                                    </div>
                                    <h3 className="headline mt-6 text-xl text-ink">
                                        {value.title}
                                    </h3>
                                    <p className="mt-3 text-[15px] leading-relaxed text-muted">
                                        {value.text}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Team */}
            <section className="bg-mist py-20 sm:py-24 lg:py-28">
                <div className="shell">
                    <SectionHeading
                        eyebrow={copy.aboutPage.teamEyebrow}
                        title={copy.aboutPage.teamTitle}
                        description={copy.aboutPage.teamText}
                    />

                    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {copy.aboutPage.team.map((member, index) => (
                            <article
                                key={member.name}
                                data-reveal
                                data-reveal-delay={String((index % 4) * 0.07)}
                                className="group border border-line bg-white transition-colors duration-300 hover:border-ink/50"
                            >
                                <div className="relative overflow-hidden">
                                    <img
                                        src={member.image}
                                        alt={member.name}
                                        loading="lazy"
                                        className="aspect-[4/5] w-full object-cover grayscale-[35%] transition-all duration-500 group-hover:scale-[1.04] group-hover:grayscale-0"
                                    />
                                    <span
                                        className="absolute bottom-0 left-0 h-1 w-0 bg-brand transition-all duration-300 group-hover:w-full"
                                        aria-hidden="true"
                                    />
                                </div>
                                <div className="p-5">
                                    <h3 className="headline text-lg text-ink">
                                        {member.name}
                                    </h3>
                                    <p className="mt-1 text-sm text-brand">
                                        {member.role}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <CTABand />
        </div>
    );
}

About.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default About;
