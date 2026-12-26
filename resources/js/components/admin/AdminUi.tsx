import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import { CloseIcon } from '@/components/icons';
import type { Localized, Paginator } from '@/lib/adminTypes';

export const inputClass =
    'block w-full border border-line bg-white px-3 py-2 text-sm text-ink transition-colors placeholder:text-muted/50 focus:border-brand focus:outline-none';

export const compactInputClass =
    'block w-full border border-line bg-white px-2.5 py-1.5 text-sm text-ink transition-colors placeholder:text-muted/45 focus:border-brand focus:outline-none';

export const btnPrimary =
    'inline-flex h-10 cursor-pointer items-center justify-center gap-2 bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60';

export const btnSecondary =
    'inline-flex h-10 cursor-pointer items-center justify-center gap-2 border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-60';

export const btnDanger =
    'inline-flex h-10 cursor-pointer items-center justify-center gap-2 bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60';

export const cardClass = 'border border-line bg-white';

export function AdminPageHeader({
    eyebrow,
    title,
    description,
    actions,
}: {
    eyebrow?: string;
    title: string;
    description?: string;
    actions?: ReactNode;
}) {
    return (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
                {eyebrow ? (
                    <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
                        {eyebrow}
                    </p>
                ) : null}
                <h1 className="headline mt-1 text-2xl text-ink sm:text-3xl">
                    {title}
                </h1>
                {description ? (
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                        {description}
                    </p>
                ) : null}
            </div>
            {actions ? (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                </div>
            ) : null}
        </div>
    );
}

const badgeTones: Record<string, string> = {
    green: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    amber: 'border-amber-200 bg-amber-50 text-amber-800',
    red: 'border-red-200 bg-red-50 text-red-700',
    slate: 'border-slate-200 bg-slate-100 text-slate-600',
    blue: 'border-blue-200 bg-blue-50 text-blue-700',
    brand: 'border-brand/25 bg-brand-soft text-brand',
};

export function Badge({
    tone = 'slate',
    children,
}: {
    tone?: keyof typeof badgeTones;
    children: ReactNode;
}) {
    return (
        <span
            className={`inline-flex items-center border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${badgeTones[tone] ?? badgeTones.slate}`}
        >
            {children}
        </span>
    );
}

export function Field({
    label,
    htmlFor,
    error,
    hint,
    required,
    children,
    className = '',
}: {
    label?: string;
    htmlFor?: string;
    error?: string;
    hint?: string;
    required?: boolean;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={className}>
            {label ? (
                <label htmlFor={htmlFor} className="field-label">
                    {label}
                    {required ? (
                        <span className="ml-0.5 text-brand">*</span>
                    ) : null}
                </label>
            ) : null}
            {children}
            {hint ? (
                <p className="mt-1 text-sm leading-relaxed text-muted">
                    {hint}
                </p>
            ) : null}
            {error ? (
                <p className="mt-1 text-sm text-red-600">{error}</p>
            ) : null}
        </div>
    );
}

export function LocalizedPair({
    label,
    value,
    onChange,
    errors = [],
    multiline,
    rows = 3,
    compact = false,
}: {
    label: string;
    value: Localized;
    onChange: (value: Localized) => void;
    errors?: (string | undefined)[];
    multiline?: boolean;
    rows?: number;
    compact?: boolean;
}) {
    const { props: pageProps } = usePage<{ defaultLocale?: string }>();
    const defaultLocale = pageProps.defaultLocale === 'en' ? 'en' : 'bn';
    const visibleErrors = Array.from(
        new Set(errors.filter((error): error is string => Boolean(error))),
    );

    const renderCaption = (langKey: 'bn' | 'en') => (
        <>
            {langKey === 'bn' ? 'বাংলা' : 'English'}
            {defaultLocale === langKey ? (
                <span className="ml-1.5 bg-brand-soft px-1 py-0.5 text-xs font-semibold tracking-wide text-brand uppercase">
                    Default
                </span>
            ) : null}
        </>
    );

    if (compact) {
        return (
            <div>
                <p className="mb-1 text-sm font-semibold text-muted">{label}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                    {(['bn', 'en'] as const).map((langKey) => (
                        <label key={langKey} className="block">
                            <span className="mb-0.5 flex items-center text-xs font-medium text-muted">
                                {renderCaption(langKey)}
                            </span>
                            {multiline ? (
                                <textarea
                                    rows={rows}
                                    placeholder={
                                        langKey === 'bn' ? 'Bangla' : 'English'
                                    }
                                    value={value[langKey]}
                                    onChange={(event) =>
                                        onChange({
                                            ...value,
                                            [langKey]: event.target.value,
                                        })
                                    }
                                    className={`${compactInputClass} block`}
                                />
                            ) : (
                                <input
                                    type="text"
                                    placeholder={
                                        langKey === 'bn' ? 'Bangla' : 'English'
                                    }
                                    value={value[langKey]}
                                    onChange={(event) =>
                                        onChange({
                                            ...value,
                                            [langKey]: event.target.value,
                                        })
                                    }
                                    className={compactInputClass}
                                />
                            )}
                        </label>
                    ))}
                </div>
                {visibleErrors.length > 0 ? (
                    <p className="mt-1 text-sm text-red-600">
                        {visibleErrors.join(' ')}
                    </p>
                ) : null}
            </div>
        );
    }

    return (
        <div>
            <p className="field-label">{label}</p>
            <div className="grid gap-3 sm:grid-cols-2">
                {(['bn', 'en'] as const).map((langKey) => (
                    <div key={langKey}>
                        <span className="mb-1 flex items-center text-sm font-semibold tracking-[0.08em] text-muted uppercase">
                            {renderCaption(langKey)}
                        </span>
                        {multiline ? (
                            <textarea
                                rows={rows}
                                value={value[langKey]}
                                onChange={(event) =>
                                    onChange({
                                        ...value,
                                        [langKey]: event.target.value,
                                    })
                                }
                                className={inputClass}
                            />
                        ) : (
                            <input
                                type="text"
                                value={value[langKey]}
                                onChange={(event) =>
                                    onChange({
                                        ...value,
                                        [langKey]: event.target.value,
                                    })
                                }
                                className={inputClass}
                            />
                        )}
                    </div>
                ))}
            </div>
            {visibleErrors.length > 0 ? (
                <p className="mt-1 text-sm text-red-600">
                    {visibleErrors.join(' ')}
                </p>
            ) : null}
        </div>
    );
}

export function LocalizedListField({
    label,
    items,
    onChange,
    addLabel = 'Add row',
    multiline,
    error,
}: {
    label: string;
    items: Localized[];
    onChange: (items: Localized[]) => void;
    addLabel?: string;
    multiline?: boolean;
    error?: string;
}) {
    const update = (index: number, value: Localized) => {
        onChange(items.map((item, i) => (i === index ? value : item)));
    };

    return (
        <div>
            <div className="flex items-center justify-between gap-3">
                <p className="field-label mb-0">{label}</p>
                <button
                    type="button"
                    onClick={() => onChange([...items, { bn: '', en: '' }])}
                    className="cursor-pointer text-sm font-semibold text-brand transition-colors hover:text-ink"
                >
                    + {addLabel}
                </button>
            </div>
            <div className="mt-2 space-y-3">
                {items.length === 0 ? (
                    <p className="border border-dashed border-line px-3 py-2 text-sm text-muted">
                        No entries yet.
                    </p>
                ) : null}
                {items.map((item, index) => (
                    <div
                        key={index}
                        className="grid gap-2 border border-line bg-mist/30 p-3 sm:grid-cols-[1fr_1fr_auto]"
                    >
                        {(['bn', 'en'] as const).map((langKey) =>
                            multiline ? (
                                <textarea
                                    key={langKey}
                                    rows={2}
                                    placeholder={
                                        langKey === 'bn' ? 'Bangla' : 'English'
                                    }
                                    value={item[langKey]}
                                    onChange={(event) =>
                                        update(index, {
                                            ...item,
                                            [langKey]: event.target.value,
                                        })
                                    }
                                    className={inputClass}
                                />
                            ) : (
                                <input
                                    key={langKey}
                                    type="text"
                                    placeholder={
                                        langKey === 'bn' ? 'Bangla' : 'English'
                                    }
                                    value={item[langKey]}
                                    onChange={(event) =>
                                        update(index, {
                                            ...item,
                                            [langKey]: event.target.value,
                                        })
                                    }
                                    className={inputClass}
                                />
                            ),
                        )}
                        <button
                            type="button"
                            onClick={() =>
                                onChange(items.filter((_, i) => i !== index))
                            }
                            className="flex h-9 cursor-pointer items-center justify-center border border-line px-3 text-sm font-semibold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50"
                        >
                            Remove
                        </button>
                    </div>
                ))}
            </div>
            {error ? (
                <p className="mt-1 text-sm text-red-600">{error}</p>
            ) : null}
        </div>
    );
}

function relativeUrl(url: string | null): string | null {
    if (!url) {
        return null;
    }

    try {
        const parsed = new URL(url);

        return parsed.pathname + parsed.search;
    } catch {
        return url;
    }
}

export function Pagination<T>({ paginator }: { paginator: Paginator<T> }) {
    if (paginator.total === 0) {
        return null;
    }

    const pageLinks = paginator.links.filter((link) =>
        /^\d+$/.test(link.label),
    );
    const prev = relativeUrl(paginator.prev_page_url);
    const next = relativeUrl(paginator.next_page_url);

    return (
        <div className="flex flex-col gap-3 border-t border-line px-4 py-3 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
                Showing {paginator.from ?? 0}–{paginator.to ?? 0} of{' '}
                {paginator.total}
            </p>
            <div className="flex flex-wrap items-center gap-1">
                {prev ? (
                    <Link
                        href={prev}
                        preserveState
                        className="inline-flex h-8 items-center border border-line bg-white px-3 font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                    >
                        ← Prev
                    </Link>
                ) : (
                    <span className="inline-flex h-8 items-center border border-line bg-mist px-3 opacity-50">
                        ← Prev
                    </span>
                )}
                {pageLinks.map((link) => {
                    const href = relativeUrl(link.url);

                    return href ? (
                        <Link
                            key={link.label}
                            href={href}
                            preserveState
                            className={`inline-flex h-8 min-w-8 items-center justify-center border px-2 font-semibold transition-colors ${
                                link.active
                                    ? 'border-brand bg-brand text-white'
                                    : 'border-line bg-white text-ink hover:border-brand hover:text-brand'
                            }`}
                        >
                            {link.label}
                        </Link>
                    ) : (
                        <span
                            key={link.label}
                            className="inline-flex h-8 min-w-8 items-center justify-center px-2"
                        >
                            {link.label}
                        </span>
                    );
                })}
                {next ? (
                    <Link
                        href={next}
                        preserveState
                        className="inline-flex h-8 items-center border border-line bg-white px-3 font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                    >
                        Next →
                    </Link>
                ) : (
                    <span className="inline-flex h-8 items-center border border-line bg-mist px-3 opacity-50">
                        Next →
                    </span>
                )}
            </div>
        </div>
    );
}

export function DeleteButton({
    url,
    title = 'Delete this record?',
    description = 'This action cannot be undone.',
    label = 'Delete',
}: {
    url: string;
    title?: string;
    description?: string;
    label?: string;
}) {
    const [open, setOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, [open]);

    const confirm = () => {
        setProcessing(true);
        router.delete(url, {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                setOpen(false);
            },
        });
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="cursor-pointer text-sm font-semibold text-red-600 transition-colors hover:text-red-800"
            >
                {label}
            </button>
            {open ? (
                <div
                    className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    aria-label={title}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setOpen(false);
                        }
                    }}
                >
                    <div className="w-full max-w-md border border-line bg-white p-6 shadow-2xl">
                        <div className="flex items-start justify-between gap-4">
                            <h2 className="headline text-xl text-ink">
                                {title}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Close"
                                className="flex h-8 w-8 cursor-pointer items-center justify-center border border-line text-muted transition-colors hover:border-ink hover:text-ink"
                            >
                                <CloseIcon className="h-4 w-4" />
                            </button>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                            {description}
                        </p>
                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                disabled={processing}
                                className={btnSecondary}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={confirm}
                                disabled={processing}
                                className={btnDanger}
                            >
                                {processing ? 'Deleting…' : 'Yes, delete'}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </>
    );
}
