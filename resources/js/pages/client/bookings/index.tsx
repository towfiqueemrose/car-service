import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    ClientCard,
    ClientPagination,
    EmptyState,
    StatusPill,
} from '@/components/client/ClientUi';
import { ArrowRightIcon, CalendarIcon, ClockIcon } from '@/components/icons';
import { ClientLayout } from '@/layouts/ClientLayout';
import { clientCopy } from '@/lib/clientCopy';
import type {
    ClientBookingSummary,
    ClientPaginator,
    Localized,
} from '@/lib/clientTypes';
import { bookingStatusPill } from '@/lib/clientTypes';
import { formatDate, formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import {
    create as bookingCreate,
    show as bookingShow,
} from '@/routes/client/bookings';

type Props = {
    bookings: ClientPaginator<ClientBookingSummary>;
};

function BookingsIndex({ bookings }: Props) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang];
    const t = copy.bookings;
    const serviceName = (title: Localized): string =>
        title[lang].trim() || copy.common.fallbackService;
    const bookingServiceNames = (item: ClientBookingSummary): string => {
        const names = item.services
            .map((line) => line.name[lang].trim())
            .filter((name) => name !== '');

        return names.length > 0
            ? names.join(' · ')
            : serviceName(item.serviceTitle);
    };
    const statusLabel = (status: string): string =>
        t.statuses[status] ?? status.replaceAll('_', ' ');

    return (
        <>
            <Head title={t.metaTitle}>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="space-y-5">
                {bookings.data.length === 0 ? (
                    <EmptyState
                        title={t.emptyTitle}
                        text={t.emptyText}
                        action={
                            <Link
                                href={bookingCreate()}
                                className="btn btn-primary h-11 px-5 text-[11px]"
                            >
                                {copy.common.bookService}
                                <ArrowRightIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        }
                    />
                ) : (
                    <>
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-muted">
                                {bookings.data.length} {bookings.data.length === 1 ? 'booking' : 'bookings'}
                            </p>
                            <Link
                                href={bookingCreate()}
                                className="btn btn-primary h-10 px-4 text-[11px]"
                            >
                                {copy.common.bookService}
                                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                            </Link>
                        </div>
                        <ul className="space-y-3">
                            {bookings.data.map((item) => (
                                <li key={item.id}>
                                    <Link
                                        href={bookingShow(item.id)}
                                        className="group block border border-line bg-white p-4 transition-colors hover:border-brand sm:p-5"
                                    >
                                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <span
                                                        className="font-en text-xs font-semibold tracking-[0.06em] text-muted uppercase"
                                                        dir="ltr"
                                                    >
                                                        {item.reference}
                                                    </span>
                                                    <StatusPill
                                                        className={bookingStatusPill(
                                                            item.status,
                                                        )}
                                                    >
                                                        {statusLabel(
                                                            item.status,
                                                        )}
                                                    </StatusPill>
                                                </div>
                                                <h2 className="headline mt-2 text-lg text-ink sm:text-xl">
                                                    {bookingServiceNames(item)}
                                                </h2>
                                                <p className="mt-1 text-sm text-muted">
                                                    {item.car}
                                                </p>
                                                {item.totalPrice > 0 ? (
                                                    <p className="mt-1 text-sm text-muted">
                                                        {t.totalCost}:{' '}
                                                        <span className="font-semibold text-ink">
                                                            {formatTaka(
                                                                item.totalPrice,
                                                                lang,
                                                            )}
                                                        </span>
                                                    </p>
                                                ) : null}
                                                {item.jobCardId ? (
                                                    <p className="mt-1.5 text-xs text-muted">
                                                        <span className="font-semibold text-ink/70">
                                                            {t.jobCard}:
                                                        </span>{' '}
                                                        <span
                                                            className="font-en tracking-[0.04em]"
                                                            dir="ltr"
                                                        >
                                                            {item.jobCardId}
                                                        </span>
                                                    </p>
                                                ) : null}
                                            </div>

                                            <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-3 lg:border-t-0 lg:border-l lg:border-line lg:pt-0 lg:pl-6">
                                                <div>
                                                    <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
                                                        {t.schedule}
                                                    </p>
                                                    <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                                                        <CalendarIcon
                                                            className="h-4 w-4 text-brand"
                                                            aria-hidden="true"
                                                        />
                                                        {item.preferredDate
                                                            ? formatDate(
                                                                  `${item.preferredDate}T00:00:00`,
                                                                  lang,
                                                              )
                                                            : '—'}
                                                    </p>
                                                    <p className="mt-1 flex items-center gap-2 text-xs text-muted">
                                                        <ClockIcon
                                                            className="h-3.5 w-3.5 text-brand"
                                                            aria-hidden="true"
                                                        />
                                                        {item.slot}
                                                    </p>
                                                </div>
                                                <ArrowRightIcon
                                                    className="h-4 w-4 text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-brand"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        <ClientCard className="p-4">
                            <ClientPagination paginator={bookings} />
                        </ClientCard>
                    </>
                )}
            </div>
        </>
    );
}

BookingsIndex.layout = (page: ReactNode) => (
    <ClientLayout active="bookings">{page}</ClientLayout>
);

export default BookingsIndex;
