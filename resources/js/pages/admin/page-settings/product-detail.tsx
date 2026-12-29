import { Head, useForm, usePage } from '@inertiajs/react';
import {
    useEffect,
    useState,
    type FormEvent,
    type KeyboardEvent,
    type ReactNode,
} from 'react';
import {
    AdminPageHeader,
    btnPrimary,
    btnSecondary,
    cardClass,
    LocalizedPair,
} from '@/components/admin/AdminUi';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Localized } from '@/lib/adminTypes';
import {
    PRODUCT_PAGE_TABS,
    productPageFormFromSaved,
    type ProductPageOverrides,
    type ProductTrustItem,
} from '@/lib/productPageSettings';
import {
    SERVICE_PAGE_ICON_OPTIONS,
    type ServicePageIcon,
} from '@/lib/servicePageSettings';
import { update as productDetailUpdate } from '@/routes/admin/page-settings/product-detail';
import { index as shopIndex } from '@/routes/shop';

type Props = {
    saved?: unknown;
};

const tabKeys = PRODUCT_PAGE_TABS.map((tab) => tab.key);

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function getField(data: ProductPageOverrides, path: string): Localized {
    let current: unknown = data;

    for (const segment of path.split('.')) {
        if (!isRecord(current)) {
            return { bn: '', en: '' };
        }

        current = current[segment];
    }

    if (!isRecord(current)) {
        return { bn: '', en: '' };
    }

    return {
        bn: typeof current.bn === 'string' ? current.bn : '',
        en: typeof current.en === 'string' ? current.en : '',
    };
}

function updateField(
    source: ProductPageOverrides,
    path: string,
    value: Localized,
): ProductPageOverrides {
    const segments = path.split('.');
    const head = segments[0];

    if (!head) {
        return source;
    }

    const current = source as Record<string, unknown>;

    if (segments.length === 1) {
        return { ...current, [head]: value } as ProductPageOverrides;
    }

    const child = isRecord(current[head]) ? current[head] : {};

    return {
        ...current,
        [head]: updateField(
            child as ProductPageOverrides,
            segments.slice(1).join('.'),
            value,
        ),
    } as ProductPageOverrides;
}

function tabForError(key: string): string {
    if (key.startsWith('trust')) {
        return 'fitment';
    }

    const clean = key.replace(/\.(bn|en)$/, '');

    for (const tab of PRODUCT_PAGE_TABS) {
        for (const section of tab.sections) {
            for (const field of section.fields) {
                if (clean === field.key || clean.startsWith(`${field.key}.`)) {
                    return tab.key;
                }
            }
        }
    }

    return tabKeys[0] ?? 'purchase';
}

function ProductDetailPageSettings({ saved }: Props) {
    const { can } = useAdminPermissions();
    const canUpdate = can('settings.update');
    const { props } = usePage<{ productsEnabled?: boolean }>();
    const productsEnabled = props.productsEnabled !== false;
    const form = useForm<ProductPageOverrides>(productPageFormFromSaved(saved));
    const [activeTab, setActiveTab] = useState(
        PRODUCT_PAGE_TABS[0]?.key ?? 'purchase',
    );

    const errorsRecord = form.errors as Record<string, string | undefined>;
    const errorOf = (key: string): string | undefined => {
        const direct = errorsRecord[key];

        if (direct) {
            return direct;
        }

        if (key.endsWith('.bn') || key.endsWith('.en')) {
            return errorsRecord[key.slice(0, -3)];
        }

        return undefined;
    };
    const errorKeys = Object.keys(form.errors);
    const tabErrorCounts: Record<string, number> = {};

    PRODUCT_PAGE_TABS.forEach((tab) => {
        tabErrorCounts[tab.key] = 0;
    });

    errorKeys.forEach((key) => {
        const tabKey = tabForError(key);
        tabErrorCounts[tabKey] = (tabErrorCounts[tabKey] ?? 0) + 1;
    });

    const totalErrors = errorKeys.length;
    const firstErrorTab = PRODUCT_PAGE_TABS.find(
        (tab) => (tabErrorCounts[tab.key] ?? 0) > 0,
    )?.key;

    useEffect(() => {
        if (firstErrorTab) {
            setActiveTab(firstErrorTab);
        }
    }, [firstErrorTab, totalErrors]);

    const handleTabKeyDown = (
        event: KeyboardEvent<HTMLButtonElement>,
        index: number,
    ) => {
        let nextIndex: number | null = null;

        if (event.key === 'ArrowRight') {
            nextIndex = (index + 1) % PRODUCT_PAGE_TABS.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex =
                (index - 1 + PRODUCT_PAGE_TABS.length) %
                PRODUCT_PAGE_TABS.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = PRODUCT_PAGE_TABS.length - 1;
        }

        if (nextIndex !== null) {
            event.preventDefault();
            const nextKey = PRODUCT_PAGE_TABS[nextIndex].key;
            setActiveTab(nextKey);
            window.requestAnimationFrame(() => {
                document
                    .getElementById(`product-settings-tab-${nextKey}`)
                    ?.focus();
            });
        }
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(productDetailUpdate().url, { preserveScroll: true });
    };

    const trustItems = form.data.trust?.items ?? [];

    const setTrustItems = (items: ProductTrustItem[]) => {
        form.setData('trust', { items });
    };

    const updateTrustItem = (
        index: number,
        patch: Partial<ProductTrustItem>,
    ) => {
        setTrustItems(
            trustItems.map((item, itemIndex) =>
                itemIndex === index ? { ...item, ...patch } : item,
            ),
        );
    };

    const addTrustItem = () => {
        if (trustItems.length >= 6) {
            return;
        }

        setTrustItems([
            ...trustItems,
            {
                icon: 'shield',
                title: { bn: '', en: '' },
                text: { bn: '', en: '' },
            },
        ]);
    };

    const removeTrustItem = (index: number) => {
        if (trustItems.length <= 1) {
            return;
        }

        setTrustItems(trustItems.filter((_, itemIndex) => itemIndex !== index));
    };

    const activeTabDef =
        PRODUCT_PAGE_TABS.find((tab) => tab.key === activeTab) ??
        PRODUCT_PAGE_TABS[0];

    return (
        <>
            <Head title="Product Detail Page Settings — Admin" />
            <AdminPageHeader
                eyebrow="Page settings"
                title="Product detail page"
                description="Manage shared content shown on every product detail page: purchase panel labels, fulfillment, fitment callout, tabs, reviews, bundles, related products and trust strip."
                actions={
                    productsEnabled ? (
                        <a
                            href={shopIndex().url}
                            target="_blank"
                            rel="noreferrer"
                            className={btnSecondary}
                        >
                            View shop ↗
                        </a>
                    ) : null
                }
            />

            <form onSubmit={submit} className="space-y-4">
                <div className="sticky top-0 z-30 border border-line bg-white shadow-[0_10px_25px_-24px_rgba(14,16,19,0.45)]">
                    <div className="flex flex-col gap-2 px-3 py-2.5 lg:flex-row lg:items-center lg:justify-between">
                        <div
                            role="tablist"
                            aria-label="Product page settings sections"
                            className="flex min-w-0 items-center gap-1 overflow-x-auto"
                        >
                            {PRODUCT_PAGE_TABS.map((tab, index) => {
                                const active = activeTab === tab.key;
                                const count = tabErrorCounts[tab.key] ?? 0;

                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        id={`product-settings-tab-${tab.key}`}
                                        role="tab"
                                        aria-selected={active}
                                        aria-controls={`product-settings-panel-${tab.key}`}
                                        tabIndex={active ? 0 : -1}
                                        onClick={() => setActiveTab(tab.key)}
                                        onKeyDown={(event) =>
                                            handleTabKeyDown(event, index)
                                        }
                                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                                            active
                                                ? 'bg-ink text-white'
                                                : 'text-muted hover:bg-mist hover:text-ink'
                                        }`}
                                    >
                                        {tab.label}
                                        {count > 0 ? (
                                            <span className="inline-flex h-4 min-w-4 items-center justify-center bg-red-600 px-1 text-xs font-semibold text-white">
                                                {count}
                                            </span>
                                        ) : null}
                                    </button>
                                );
                            })}
                        </div>
                        <div className="flex shrink-0 items-center justify-end gap-2">
                            <button
                                type="submit"
                                disabled={!canUpdate || form.processing}
                                className={`${btnPrimary} h-9 px-3 text-sm`}
                            >
                                {form.processing
                                    ? 'Saving…'
                                    : 'Save product page settings'}
                            </button>
                        </div>
                    </div>
                    {totalErrors > 0 ? (
                        <div
                            role="alert"
                            className="border-t border-red-200 bg-red-50 px-4 py-1.5 text-sm font-medium text-red-700"
                        >
                            Please fix {totalErrors} highlighted{' '}
                            {totalErrors === 1 ? 'field' : 'fields'} before
                            saving. Red badges mark tabs with errors.
                        </div>
                    ) : !canUpdate ? (
                        <p className="border-t border-line px-4 py-1.5 text-sm text-muted">
                            You have view-only access to page settings.
                        </p>
                    ) : null}
                </div>

                <div
                    role="tabpanel"
                    id={`product-settings-panel-${activeTab}`}
                    aria-labelledby={`product-settings-tab-${activeTab}`}
                    className="min-h-[360px] space-y-4"
                >
                    {activeTabDef?.sections.map((section) => (
                        <section key={section.title} className={cardClass}>
                            <div className="border-b border-line px-5 py-4">
                                <h2 className="headline text-xl text-ink">
                                    {section.title}
                                </h2>
                                {section.description ? (
                                    <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted">
                                        {section.description}
                                    </p>
                                ) : null}
                            </div>

                            {section.trustItems ? (
                                <div className="p-5">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <p className="text-base font-semibold text-ink">
                                                Trust items
                                            </p>
                                            <p className="mt-1 text-sm leading-relaxed text-muted">
                                                Shown as the trust strip at the
                                                bottom of the product page. Add
                                                up to 6 items with an icon,
                                                title and description.
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={addTrustItem}
                                            disabled={trustItems.length >= 6}
                                            className="cursor-pointer text-sm font-semibold text-brand transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            + Add trust item
                                        </button>
                                    </div>

                                    {errorOf('trust.items') ? (
                                        <p className="mt-2 text-sm text-red-600">
                                            {errorOf('trust.items')}
                                        </p>
                                    ) : null}

                                    <div className="mt-4 space-y-3">
                                        {trustItems.map((item, index) => {
                                            const selectedOption =
                                                SERVICE_PAGE_ICON_OPTIONS.find(
                                                    (option) =>
                                                        option.value ===
                                                        item.icon,
                                                ) ??
                                                SERVICE_PAGE_ICON_OPTIONS[0];
                                            const SelectedIcon =
                                                selectedOption.Icon;

                                            return (
                                                <div
                                                    key={index}
                                                    className="border border-line bg-mist/30 p-3"
                                                >
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div className="flex items-center gap-2.5">
                                                            <span
                                                                className="flex h-10 w-10 shrink-0 items-center justify-center border border-brand/25 bg-brand-soft text-brand"
                                                                aria-hidden="true"
                                                            >
                                                                <SelectedIcon className="h-5 w-5" />
                                                            </span>
                                                            <div>
                                                                <p className="text-[13px] font-semibold tracking-[0.06em] text-muted uppercase">
                                                                    Trust item{' '}
                                                                    {index + 1}
                                                                </p>
                                                                <p className="mt-0.5 text-sm text-ink">
                                                                    Selected
                                                                    icon:{' '}
                                                                    {
                                                                        selectedOption.label
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeTrustItem(
                                                                    index,
                                                                )
                                                            }
                                                            disabled={
                                                                trustItems.length <=
                                                                1
                                                            }
                                                            className="h-10 cursor-pointer border border-line px-3 text-sm font-semibold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>

                                                    <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(290px,380px)]">
                                                        <div className="space-y-4">
                                                            <LocalizedPair
                                                                label="Title"
                                                                value={
                                                                    item.title
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    updateTrustItem(
                                                                        index,
                                                                        {
                                                                            title: value,
                                                                        },
                                                                    )
                                                                }
                                                                errors={[
                                                                    errorOf(
                                                                        `trust.items.${index}.title.bn`,
                                                                    ),
                                                                    errorOf(
                                                                        `trust.items.${index}.title.en`,
                                                                    ),
                                                                ]}
                                                            />
                                                            <LocalizedPair
                                                                label="Description"
                                                                value={
                                                                    item.text
                                                                }
                                                                onChange={(
                                                                    value,
                                                                ) =>
                                                                    updateTrustItem(
                                                                        index,
                                                                        {
                                                                            text: value,
                                                                        },
                                                                    )
                                                                }
                                                                errors={[
                                                                    errorOf(
                                                                        `trust.items.${index}.text.bn`,
                                                                    ),
                                                                    errorOf(
                                                                        `trust.items.${index}.text.en`,
                                                                    ),
                                                                ]}
                                                                multiline
                                                                rows={2}
                                                            />
                                                        </div>

                                                        <div>
                                                            <p className="mb-1.5 text-[13px] font-semibold text-muted">
                                                                Icon — click to
                                                                select
                                                            </p>
                                                            <div
                                                                role="radiogroup"
                                                                aria-label={`Trust item ${index + 1} icon`}
                                                                className="grid grid-cols-8 gap-1"
                                                            >
                                                                {SERVICE_PAGE_ICON_OPTIONS.map(
                                                                    (
                                                                        option,
                                                                    ) => {
                                                                        const Icon =
                                                                            option.Icon;
                                                                        const selected =
                                                                            item.icon ===
                                                                            option.value;

                                                                        return (
                                                                            <button
                                                                                key={
                                                                                    option.value
                                                                                }
                                                                                type="button"
                                                                                role="radio"
                                                                                aria-checked={
                                                                                    selected
                                                                                }
                                                                                aria-label={
                                                                                    option.label
                                                                                }
                                                                                title={
                                                                                    option.label
                                                                                }
                                                                                onClick={() =>
                                                                                    updateTrustItem(
                                                                                        index,
                                                                                        {
                                                                                            icon: option.value,
                                                                                        },
                                                                                    )
                                                                                }
                                                                                className={`flex h-9 cursor-pointer items-center justify-center border transition-colors ${
                                                                                    selected
                                                                                        ? 'border-brand bg-brand text-white'
                                                                                        : 'border-line bg-white text-muted hover:border-brand/60 hover:text-ink'
                                                                                }`}
                                                                            >
                                                                                <Icon
                                                                                    className="h-[18px] w-[18px]"
                                                                                    aria-hidden="true"
                                                                                />
                                                                            </button>
                                                                        );
                                                                    },
                                                                )}
                                                            </div>
                                                            {errorOf(
                                                                `trust.items.${index}.icon`,
                                                            ) ? (
                                                                <p className="mt-1 text-sm text-red-600">
                                                                    {errorOf(
                                                                        `trust.items.${index}.icon`,
                                                                    )}
                                                                </p>
                                                            ) : null}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : (
                                <div className="grid gap-4 p-5 xl:grid-cols-2">
                                    {section.fields.map((field) => (
                                        <div
                                            key={field.key}
                                            className="space-y-1"
                                        >
                                            <LocalizedPair
                                                label={field.label}
                                                value={getField(
                                                    form.data,
                                                    field.key,
                                                )}
                                                onChange={(value) =>
                                                    form.setData(
                                                        updateField(
                                                            form.data,
                                                            field.key,
                                                            value,
                                                        ),
                                                    )
                                                }
                                                errors={[
                                                    errorOf(`${field.key}.bn`),
                                                    errorOf(`${field.key}.en`),
                                                ]}
                                                multiline={field.multiline}
                                                rows={field.rows ?? 2}
                                            />
                                            {field.hint ? (
                                                <p className="text-sm text-muted">
                                                    {field.hint}
                                                </p>
                                            ) : null}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    ))}
                </div>
            </form>
        </>
    );
}

ProductDetailPageSettings.layout = (page: ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);

export default ProductDetailPageSettings;
