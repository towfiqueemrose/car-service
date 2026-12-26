import { CheckIcon, StarIcon } from '@/components/icons';
import { formatNumber } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { serviceDetailCopy } from '@/lib/serviceDetailCopy';
import { localizedText } from '@/lib/servicePageSettings';
import type { RatingSummary, ReviewItem } from '@/lib/serviceTypes';
import { DetailHeading } from './DetailHeading';
import { EmptyState } from './EmptyState';
import { useServicePageSettings } from './ServicePageContent';

type ReviewsSectionProps = {
    reviews: ReviewItem[];
    rating: RatingSummary;
};

function initialsOf(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export function ReviewsSection({ reviews, rating }: ReviewsSectionProps) {
    const { lang } = useLanguage();
    const settings = useServicePageSettings();
    const t = serviceDetailCopy[lang].reviews;
    const verifiedLabel = localizedText(
        settings.reviews?.verified,
        lang,
        t.verified,
    );

    const average = new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    }).format(rating.average);

    const summaryStarsLabel = t.starsLabel.replace('{rating}', average);

    return (
        <section aria-labelledby="reviews-title">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <DetailHeading
                    id="reviews-title"
                    eyebrow={t.eyebrow}
                    title={t.title}
                    description={t.subtitle}
                />

                <div
                    className="flex shrink-0 items-center gap-4 border border-line bg-white px-5 py-4"
                    data-reveal
                >
                    <p className="headline text-4xl text-ink">
                        {average}
                        <span className="text-lg text-muted">{t.outOf}</span>
                    </p>
                    <div>
                        <span
                            className="flex gap-0.5 text-brand"
                            aria-label={summaryStarsLabel}
                        >
                            {Array.from({ length: 5 }).map((_, index) => (
                                <StarIcon
                                    key={index}
                                    className={`h-4 w-4 ${
                                        index < Math.round(rating.average)
                                            ? ''
                                            : 'text-line'
                                    }`}
                                />
                            ))}
                        </span>
                        <p className="mt-1 text-xs text-muted">
                            {t.basedOn.replace(
                                '{count}',
                                formatNumber(rating.count, lang),
                            )}
                        </p>
                    </div>
                </div>
            </div>

            {reviews.length === 0 ? (
                <EmptyState text={t.empty} />
            ) : (
                <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {reviews.map((review, index) => (
                        <figure
                            key={review.name.en}
                            className="flex h-full flex-col border border-line bg-white p-6"
                            data-reveal
                            data-reveal-delay={String(index * 0.06)}
                        >
                            <div className="flex items-center justify-between gap-3">
                                <span
                                    className="flex gap-0.5 text-brand"
                                    aria-label={t.starsLabel.replace(
                                        '{rating}',
                                        formatNumber(review.rating, lang),
                                    )}
                                >
                                    {Array.from({ length: 5 }).map(
                                        (_, starIndex) => (
                                            <StarIcon
                                                key={starIndex}
                                                className={`h-4 w-4 ${
                                                    starIndex < review.rating
                                                        ? ''
                                                        : 'text-line'
                                                }`}
                                            />
                                        ),
                                    )}
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand">
                                    <CheckIcon
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    {verifiedLabel}
                                </span>
                            </div>

                            <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink/85">
                                “{review.comment[lang]}”
                            </blockquote>

                            <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-ink font-en text-[11px] tracking-[0.06em] text-white">
                                    {initialsOf(review.name.en)}
                                </span>
                                <span>
                                    <span className="block text-sm font-semibold text-ink">
                                        {review.name[lang]}
                                    </span>
                                    <span className="mt-0.5 block text-xs text-muted">
                                        {review.car[lang]}
                                    </span>
                                </span>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            )}
        </section>
    );
}
