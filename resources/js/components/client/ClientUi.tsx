import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons';
import { clientCopy } from '@/lib/clientCopy';
import type { ClientPaginator } from '@/lib/clientTypes';
import { useLanguage } from '@/lib/i18n';

export function ClientCard({
    children,
    className = '',
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <section className={`border border-line bg-white ${className}`}>
            {children}
        </section>
    );
}

export function StatusPill({
    className,
    children,
}: {
    className: string;
    children: ReactNode;
}) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${className}`}
        >
            {children}
        </span>
    );
}

export function EmptyState({
    title,
    text,
    action,
    compact = false,
}: {
    title: string;
    text: string;
    action?: ReactNode;
    compact?: boolean;
}) {
    return (
        <div
            className={`flex flex-col items-center justify-center border border-dashed border-line bg-mist/40 px-5 text-center ${
                compact ? 'py-8' : 'py-12'
            }`}
        >
            <h3 className="headline text-lg text-ink">{title}</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                {text}
            </p>
            {action ? <div className="mt-5">{action}</div> : null}
        </div>
    );
}

export function ClientPagination<T>({
    paginator,
}: {
    paginator: ClientPaginator<T>;
}) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang].common;

    if (paginator.last_page <= 1) {
        return null;
    }

    const prev = paginator.prev_page_url;
    const next = paginator.next_page_url;
    const pageText = copy.pageOf
        .replace('{current}', String(paginator.current_page))
        .replace('{last}', String(paginator.last_page));

    return (
        <nav
            aria-label="Pagination"
            className="flex flex-wrap items-center justify-between gap-3"
        >
            {prev ? (
                <Link
                    href={prev}
                    preserveState
                    className="inline-flex h-10 items-center gap-1.5 border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                >
                    <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
                    {copy.prev}
                </Link>
            ) : (
                <span className="inline-flex h-10 items-center gap-1.5 border border-line bg-mist/50 px-4 text-sm font-semibold text-muted/50">
                    <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
                    {copy.prev}
                </span>
            )}

            <span className="text-xs text-muted">{pageText}</span>

            {next ? (
                <Link
                    href={next}
                    preserveState
                    className="inline-flex h-10 items-center gap-1.5 border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                >
                    {copy.next}
                    <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
            ) : (
                <span className="inline-flex h-10 items-center gap-1.5 border border-line bg-mist/50 px-4 text-sm font-semibold text-muted/50">
                    {copy.next}
                    <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
                </span>
            )}
        </nav>
    );
}
