import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ClientCard, StatusPill } from '@/components/client/ClientUi';
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    CalendarIcon,
    CheckIcon,
    ClockIcon,
    WrenchIcon,
} from '@/components/icons';
import { statusPillClasses } from '@/components/track-service/toneStyles';
import { ClientLayout } from '@/layouts/ClientLayout';
import { clientCopy } from '@/lib/clientCopy';
import { rebookUrl } from '@/lib/clientLinks';
import type { ClientBookingDetails } from '@/lib/clientTypes';
import { bookingStatusPill } from '@/lib/clientTypes';
import { formatDate, formatDateTime, formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import { trackService } from '@/routes';
import { dashboard } from '@/routes/client';
import { index as bookingsIndex } from '@/routes/client/bookings';
import { show as serviceShow } from '@/routes/client/services';

type Props = {
    booking: ClientBookingDetails;
};

function DetailRow({
    label,
    children,
    className,
}: {
    label: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={className}>
            <dt className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                {label}
            </dt>
            <dd className="mt-1.5 text-[15px] leading-relaxed font-medium text-ink">
                {children}
            </dd>
        </div>
    );
}

function BookingShow({ booking }: Props) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang];
    const t = copy.bookings.details;
    const statusLabel = (status: string): string =>
        copy.bookings.statuses[status] ?? status.replaceAll('_', ' ');
    const serviceTitle =
        booking.serviceTitle[lang].trim() || copy.common.fallbackService;
    const serviceLines =
        booking.services.length > 0
            ? booking.services
            : [
                  {
                      slug: booking.serviceSlug,
                      name: booking.serviceTitle,
                      price: booking.totalPrice,
                  },
              ];
    const trackCopy = trackServiceCopy[lang];
    const { props: pageProps } = usePage<{
        flash?: { status?: string | null };
    }>();
    const bookingCreated = pageProps.flash?.status === 'booking-created';

    return (
        <>
            <Head title={t.metaTitle.replace('{reference}', booking.reference)}>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href={bookingsIndex()}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-ink"
                    >
                        <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                        {t.back}
                    </Link>
                    <Link
                        href={dashboard()}
                        className="text-xs font-medium text-muted transition-colors hover:text-brand"
                    >
                        {copy.common.backToDashboard}
                    </Link>
                </div>

                {bookingCreated ? (
                    <div
                        role="status"
                        className="flex items-start gap-2.5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-emerald-800"
                    >
                        <CheckIcon
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span>{copy.bookings.created}</span>
                    </div>
                ) : null}

                <ClientCard className="border-t-4 border-t-brand p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <p className="text-brand overline">{t.eyebrow}</p>
                            <h2 className="headline mt-2 text-2xl text-ink sm:text-3xl">
                                {t.title.replace(
                                    '{reference}',
                                    booking.reference,
                                )}
                            </h2>
                            <p className="mt-2 text-xs text-muted">
                                {t.bookedOn}:{' '}
                                {formatDateTime(booking.createdAt, lang)}
                            </p>
                        </div>
                        <StatusPill
                            className={bookingStatusPill(booking.status)}
                        >
                            {statusLabel(booking.status)}
                        </StatusPill>
                    </div>
                </ClientCard>

                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-8">
                        <ClientCard className="p-5 sm:p-6">
                            <h3 className="headline text-xl text-ink sm:text-2xl">
                                {t.summaryTitle}
                            </h3>
                            <dl className="mt-5 grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
                                <DetailRow
                                    label={t.service}
                                    className="sm:col-span-2"
                                >
                                    <ul className="space-y-2">
                                        {serviceLines.map((line, index) => (
                                            <li
                                                key={`${line.slug ?? 'service'}-${index}`}
                                                className="flex items-start justify-between gap-4"
                                            >
                                                <span>
                                                    {line.name[lang].trim() ||
                                                        serviceTitle}
                                                </span>
                                                {line.price > 0 ? (
                                                    <span className="shrink-0 text-sm font-semibold text-ink tabular-nums">
                                                        {formatTaka(
                                                            line.price,
                                                            lang,
                                                        )}
                                                    </span>
                                                ) : null}
                                            </li>
                                        ))}
                                    </ul>
                                    {booking.totalPrice > 0 ? (
                                        <div className="mt-3 flex items-center justify-between gap-4 border-t border-line pt-3">
                                            <span className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                                {copy.bookings.totalCost}
                                            </span>
                                            <span className="headline text-lg text-ink tabular-nums">
                                                {formatTaka(
                                                    booking.totalPrice,
                                                    lang,
                                                )}
                                            </span>
                                        </div>
                                    ) : null}
                                </DetailRow>
                                <DetailRow label={t.vehicle}>
                                    {booking.car}
                                </DetailRow>
                                <DetailRow label={t.date}>
                                    <span className="inline-flex items-center gap-2">
                                        <CalendarIcon
                                            className="h-4 w-4 text-brand"
                                            aria-hidden="true"
                                        />
                                        {booking.preferredDate
                                            ? formatDate(
                                                  `${booking.preferredDate}T00:00:00`,
                                                  lang,
                                              )
                                            : '—'}
                                    </span>
                                </DetailRow>
                                <DetailRow label={t.slot}>
                                    <span className="inline-flex items-center gap-2">
                                        <ClockIcon
                                            className="h-4 w-4 text-brand"
                                            aria-hidden="true"
                                        />
                                        {booking.slot}
                                    </span>
                                </DetailRow>
                                <DetailRow label={t.vehicleType}>
                                    {booking.vehicleType}
                                </DetailRow>
                                <DetailRow label={t.reference}>
                                    <span
                                        className="font-en tracking-[0.06em]"
                                        dir="ltr"
                                    >
                                        {booking.reference}
                                    </span>
                                </DetailRow>
                            </dl>
                        </ClientCard>

                        <ClientCard className="p-5 sm:p-6">
                            <h3 className="headline text-xl text-ink sm:text-2xl">
                                {t.contactTitle}
                            </h3>
                            <dl className="mt-5 grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
                                <DetailRow label={t.name}>
                                    {booking.name}
                                </DetailRow>
                                <DetailRow label={t.phone}>
                                    <span dir="ltr">{booking.phone}</span>
                                </DetailRow>
                                <DetailRow label={t.email}>
                                    {booking.email ?? copy.common.notProvided}
                                </DetailRow>
                                <div className="sm:col-span-2">
                                    <DetailRow label={t.notes}>
                                        {booking.notes ? (
                                            <span className="font-normal whitespace-pre-line text-ink/85">
                                                {booking.notes}
                                            </span>
                                        ) : (
                                            <span className="font-normal text-muted">
                                                {t.noNotes}
                                            </span>
                                        )}
                                    </DetailRow>
                                </div>
                            </dl>
                        </ClientCard>

                        <ClientCard className="p-5 sm:p-6">
                            <div className="flex items-start gap-3.5">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-mist/60 text-brand">
                                    <WrenchIcon
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <h3 className="headline text-xl text-ink sm:text-2xl">
                                        {t.jobCardTitle}
                                    </h3>
                                    {booking.jobCard ? (
                                        <>
                                            <div className="mt-3 flex flex-wrap items-center gap-2.5">
                                                <span
                                                    className="font-en text-sm font-semibold tracking-[0.06em] text-ink"
                                                    dir="ltr"
                                                >
                                                    {booking.jobCard.jobCardId}
                                                </span>
                                                <StatusPill
                                                    className={statusPillClasses(
                                                        booking.jobCard.status,
                                                    )}
                                                >
                                                    {
                                                        trackCopy.status[
                                                            booking.jobCard
                                                                .status
                                                        ]
                                                    }
                                                </StatusPill>
                                            </div>
                                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                                {t.jobCardText}
                                            </p>
                                            <div className="mt-4 flex flex-wrap gap-3">
                                                <Link
                                                    href={serviceShow(
                                                        booking.jobCard.id,
                                                    )}
                                                    className="btn btn-primary h-11 px-5 text-[11px]"
                                                >
                                                    {t.openJobCard}
                                                    <ArrowRightIcon
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </Link>
                                            </div>
                                        </>
                                    ) : (
                                        <p className="mt-3 text-sm leading-relaxed text-muted">
                                            {t.jobCardEmpty}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </ClientCard>
                    </div>

                    <aside className="space-y-6 lg:col-span-4">
                        <ClientCard className="p-5 sm:p-6">
                            <p className="text-brand overline">
                                {t.rebookTitle}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-muted">
                                {t.rebookText}
                            </p>
                            <Link
                                href={rebookUrl(booking)}
                                className="btn btn-primary mt-5 h-11 w-full px-5 text-[11px]"
                            >
                                {t.rebookCta}
                                <ArrowRightIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        </ClientCard>

                        {booking.jobCard ? (
                            <ClientCard className="p-5 sm:p-6">
                                <p className="text-brand overline">
                                    {t.trackTitle}
                                </p>
                                <p className="mt-3 text-sm leading-relaxed text-muted">
                                    {t.trackText}
                                </p>
                                <Link
                                    href={trackService({
                                        query: {
                                            jc: booking.jobCard.jobCardId,
                                        },
                                    })}
                                    className="btn mt-5 h-11 w-full border border-ink/15 bg-white px-5 text-[11px] text-ink hover:border-brand hover:text-brand"
                                >
                                    {t.openTracking}
                                    <ArrowRightIcon
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </ClientCard>
                        ) : null}
                    </aside>
                </div>
            </div>
        </>
    );
}

BookingShow.layout = (page: ReactNode) => (
    <ClientLayout active="bookings">{page}</ClientLayout>
);

export default BookingShow;
