import { Head, Link } from '@inertiajs/react';
import { useEffect, useState, type MouseEvent } from 'react';
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    CheckIcon,
    ChevronDownIcon,
    PhoneIcon,
} from '@/components/icons';
import { PageHero } from '@/components/PageHero';
import { useReveal } from '@/hooks/useReveal';
import { formatDate } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import {
    legalCopy,
    type LegalPageContent,
    type LegalSection,
} from '@/lib/legalCopy';
import { contact, home, privacy, terms } from '@/routes';

type LegalPageKey = 'privacy' | 'terms';

type TocListProps = {
    sections: LegalSection[];
    activeId: string;
    columnsClassName?: string;
    onSelect: (event: MouseEvent<HTMLAnchorElement>, id: string) => void;
};

function TocList({
    sections,
    activeId,
    columnsClassName = '',
    onSelect,
}: TocListProps) {
    return (
        <ol className={`grid gap-x-4 gap-y-1 ${columnsClassName}`}>
            {sections.map((section, index) => {
                const active = activeId === section.id;

                return (
                    <li key={section.id}>
                        <a
                            href={`#${section.id}`}
                            onClick={(event) => onSelect(event, section.id)}
                            aria-current={active ? 'location' : undefined}
                            className={`flex items-start gap-2.5 border-l-2 py-1.5 pl-3 text-[13px] leading-snug transition-colors ${
                                active
                                    ? 'border-brand font-semibold text-ink'
                                    : 'border-transparent text-muted hover:border-line hover:text-ink'
                            }`}
                        >
                            <span
                                className="pt-0.5 font-en text-[10px] tracking-[0.08em] text-brand"
                                aria-hidden="true"
                            >
                                {String(index + 1).padStart(2, '0')}
                            </span>
                            <span>{section.title}</span>
                        </a>
                    </li>
                );
            })}
        </ol>
    );
}

export function LegalPage({ page }: { page: LegalPageKey }) {
    const { lang, copy } = useLanguage();
    const legal = legalCopy[lang];
    const content: LegalPageContent = legal[page];
    const otherKey: LegalPageKey = page === 'privacy' ? 'terms' : 'privacy';
    const other = legal[otherKey];
    const otherHref = otherKey === 'privacy' ? privacy() : terms();
    const scopeRef = useReveal<HTMLDivElement>();
    const withContact = (value: string) =>
        value
            .replaceAll('{phone}', copy.topbar.phone)
            .replaceAll('{address}', copy.contactPage.addressText);

    const [activeId, setActiveId] = useState<string>(
        content.sections[0]?.id ?? '',
    );

    useEffect(() => {
        const ids = content.sections.map((section) => section.id);

        if (ids.length === 0) {
            return;
        }

        let frame = 0;

        const update = () => {
            frame = 0;
            let current = ids[0];

            for (const id of ids) {
                const element = document.getElementById(id);

                if (element && element.getBoundingClientRect().top <= 170) {
                    current = id;
                }
            }

            setActiveId((previous) =>
                previous === current ? previous : current,
            );
        };

        const onScroll = () => {
            if (!frame) {
                frame = window.requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);

        return () => {
            if (frame) {
                window.cancelAnimationFrame(frame);
            }

            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [content.sections]);

    const handleTocClick = (
        event: MouseEvent<HTMLAnchorElement>,
        id: string,
    ) => {
        event.preventDefault();

        const target = document.getElementById(id);

        if (!target) {
            return;
        }

        const details = event.currentTarget.closest('details');
        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        const scrollToTarget = () => {
            target.scrollIntoView({
                behavior: reduceMotion ? 'auto' : 'smooth',
                block: 'start',
            });
            target.focus({ preventScroll: true });
        };

        if (details) {
            details.removeAttribute('open');
            // Let browser scroll anchoring settle after the collapsed menu shifts layout.
            window.setTimeout(scrollToTarget, 100);
        } else {
            scrollToTarget();
        }

        setActiveId(id);
    };

    const updatedDate = formatDate(content.updatedIso, lang);

    return (
        <div ref={scopeRef}>
            <Head title={content.metaTitle}>
                <meta name="description" content={content.metaDescription} />
            </Head>

            <PageHero
                eyebrow={content.eyebrow}
                title={content.title}
                description={content.description}
            />

            <nav
                aria-label={legal.breadcrumbAria}
                className="border-b border-line bg-mist/60"
            >
                <div className="shell py-4">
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
                            {content.title}
                        </li>
                    </ol>
                </div>
            </nav>

            <section className="py-10 sm:py-14 lg:py-16">
                <div className="shell grid gap-8 lg:grid-cols-12 lg:gap-10">
                    <aside className="hidden lg:col-span-3 lg:block">
                        <div className="sticky top-32 border border-line bg-white p-5 xl:p-6">
                            <p className="text-muted overline">
                                {content.tocLabel}
                            </p>
                            <nav aria-label={content.tocLabel} className="mt-4">
                                <TocList
                                    sections={content.sections}
                                    activeId={activeId}
                                    onSelect={handleTocClick}
                                />
                            </nav>

                            <div className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
                                <p className="font-semibold text-ink">
                                    {content.updatedLabel}
                                </p>
                                <p className="mt-1 inline-flex items-center gap-2">
                                    <span
                                        className="h-1.5 w-1.5 rounded-full bg-brand"
                                        aria-hidden="true"
                                    />
                                    <span>{updatedDate}</span>
                                </p>
                                <p className="mt-3">{legal.sideHelpText}</p>
                                <Link
                                    href={contact()}
                                    className="mt-2.5 inline-flex items-center gap-1.5 font-semibold text-brand transition-colors hover:text-ink"
                                >
                                    {legal.sideHelpCta}
                                    <ArrowUpRightIcon
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>
                        </div>
                    </aside>

                    <div className="min-w-0 lg:col-span-9">
                        <details className="group border border-line bg-white lg:hidden">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                                <span className="text-muted overline">
                                    {content.tocLabel}
                                </span>
                                <span className="inline-flex items-center gap-2.5 text-xs text-muted">
                                    {updatedDate}
                                    <ChevronDownIcon
                                        className="h-4 w-4 text-brand transition-transform duration-200 group-open:rotate-180"
                                        aria-hidden="true"
                                    />
                                </span>
                            </summary>
                            <div className="border-t border-line px-5 py-4">
                                <nav aria-label={content.tocLabel}>
                                    <TocList
                                        sections={content.sections}
                                        activeId={activeId}
                                        columnsClassName="sm:grid-cols-2"
                                        onSelect={handleTocClick}
                                    />
                                </nav>
                            </div>
                        </details>

                        <div className="mt-6 border border-l-4 border-line border-l-brand bg-brand-soft/40 p-6 sm:p-7 lg:mt-0">
                            <p className="text-brand overline">
                                {content.summaryTitle}
                            </p>
                            <ul className="mt-4 space-y-3">
                                {content.summaryPoints.map((point) => (
                                    <li
                                        key={point}
                                        className="flex items-start gap-3 text-[15px] leading-relaxed text-ink/85"
                                    >
                                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center bg-brand text-white">
                                            <CheckIcon
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span>{withContact(point)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <article className="mt-10">
                            {content.sections.map((section, index) => (
                                <section
                                    key={section.id}
                                    id={section.id}
                                    tabIndex={-1}
                                    aria-labelledby={`${section.id}-heading`}
                                    className="scroll-mt-20 border-t border-line py-8 outline-none first:border-t-0 first:pt-0 last:pb-0 lg:scroll-mt-32"
                                >
                                    <div className="flex items-start gap-4">
                                        <span
                                            className="mt-1 w-6 shrink-0 font-en text-[11px] tracking-[0.14em] text-brand"
                                            aria-hidden="true"
                                        >
                                            {String(index + 1).padStart(2, '0')}
                                        </span>
                                        <h2
                                            id={`${section.id}-heading`}
                                            className="headline text-xl text-ink sm:text-2xl"
                                        >
                                            {section.title}
                                        </h2>
                                    </div>

                                    <div className="mt-3 space-y-4 sm:pl-10">
                                        {section.paragraphs?.map(
                                            (paragraph) => (
                                                <p
                                                    key={paragraph}
                                                    className="text-[15px] leading-relaxed text-muted"
                                                >
                                                    {withContact(paragraph)}
                                                </p>
                                            ),
                                        )}

                                        {section.bullets ? (
                                            <ul className="space-y-3">
                                                {section.bullets.map((item) => (
                                                    <li
                                                        key={item}
                                                        className="flex items-start gap-3 text-[15px] leading-relaxed text-ink/80"
                                                    >
                                                        <span
                                                            className="mt-[9px] h-1.5 w-1.5 shrink-0 bg-brand"
                                                            aria-hidden="true"
                                                        />
                                                        <span>
                                                            {withContact(item)}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : null}

                                        {section.note ? (
                                            <div className="border border-l-4 border-line border-l-brand bg-mist/60 px-5 py-4">
                                                <p className="text-ink overline">
                                                    {section.note.title}
                                                </p>
                                                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                                                    {withContact(
                                                        section.note.text,
                                                    )}
                                                </p>
                                            </div>
                                        ) : null}
                                    </div>
                                </section>
                            ))}
                        </article>

                        <div className="relative mt-12 overflow-hidden bg-ink p-6 text-white sm:p-8">
                            <div
                                className="grid-lines absolute inset-0 opacity-50"
                                aria-hidden="true"
                            />
                            <div
                                className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full border-[20px] border-brand/20"
                                aria-hidden="true"
                            />
                            <div className="relative">
                                <p className="eyebrow">
                                    <span
                                        className="h-2 w-2 bg-brand"
                                        aria-hidden="true"
                                    />
                                    {content.contactEyebrow}
                                </p>
                                <h2 className="headline mt-4 text-2xl text-white sm:text-3xl">
                                    {content.contactTitle}
                                </h2>
                                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-white/60">
                                    {content.contactText}
                                </p>
                                <div className="mt-6 flex flex-wrap gap-3">
                                    <Link
                                        href={contact()}
                                        className="btn btn-primary group"
                                    >
                                        {content.contactCta}
                                        <ArrowUpRightIcon
                                            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                    <a
                                        href={`tel:${copy.topbar.phoneHref}`}
                                        className="btn btn-outline"
                                    >
                                        <PhoneIcon
                                            className="h-4 w-4 text-brand"
                                            aria-hidden="true"
                                        />
                                        {content.callCta}
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col gap-3 border border-line bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-muted overline">
                                {legal.otherLabel}
                            </p>
                            <Link
                                href={otherHref}
                                className="group inline-flex items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-brand"
                            >
                                {other.title}
                                <ArrowRightIcon
                                    className="h-4 w-4 text-brand transition-transform duration-300 group-hover:translate-x-1"
                                    aria-hidden="true"
                                />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
