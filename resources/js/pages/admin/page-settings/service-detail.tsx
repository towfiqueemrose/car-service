import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import {
    AdminPageHeader,
    btnPrimary,
    btnSecondary,
    cardClass,
    LocalizedPair,
} from '@/components/admin/AdminUi';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import {
    SERVICE_PAGE_ICON_OPTIONS,
    servicePageFormFromSaved,
    type ServicePageFormData,
} from '@/lib/servicePageSettings';
import { services } from '@/routes';
import { update as serviceDetailUpdate } from '@/routes/admin/page-settings/service-detail';

type Props = {
    saved?: unknown;
};

function ServiceDetailPageSettings({ saved }: Props) {
    const { can } = useAdminPermissions();
    const canUpdate = can('settings.update');
    const form = useForm<ServicePageFormData>(servicePageFormFromSaved(saved));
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

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(serviceDetailUpdate().url, { preserveScroll: true });
    };

    const updateTrust = (
        index: number,
        patch: Partial<ServicePageFormData['sidebar']['trust'][number]>,
    ) => {
        form.setData('sidebar', {
            ...form.data.sidebar,
            trust: form.data.sidebar.trust.map((item, itemIndex) =>
                itemIndex === index ? { ...item, ...patch } : item,
            ),
        });
    };

    const addTrust = () => {
        if (form.data.sidebar.trust.length >= 6) {
            return;
        }

        form.setData('sidebar', {
            ...form.data.sidebar,
            trust: [
                ...form.data.sidebar.trust,
                { icon: 'shield', text: { bn: '', en: '' } },
            ],
        });
    };

    const removeTrust = (index: number) => {
        if (form.data.sidebar.trust.length <= 1) {
            return;
        }

        form.setData('sidebar', {
            ...form.data.sidebar,
            trust: form.data.sidebar.trust.filter(
                (_, itemIndex) => itemIndex !== index,
            ),
        });
    };

    return (
        <>
            <Head title="Service Detail Page Settings — Admin" />
            <AdminPageHeader
                eyebrow="Page settings"
                title="Service detail page"
                description="Manage shared content shown on every service detail page: booking sidebar wording, trust points, pricing disclaimer, warranty note and review badge."
                actions={
                    <a
                        href={services().url}
                        target="_blank"
                        rel="noreferrer"
                        className={btnSecondary}
                    >
                        View services ↗
                    </a>
                }
            />

            <form onSubmit={submit} className="space-y-6">
                <section className={cardClass}>
                    <div className="border-b border-line px-5 py-4">
                        <h2 className="headline text-xl text-ink">
                            Booking sidebar
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                            Labels, button text and trust points shown in the
                            sticky booking card on the right side of the service
                            page.
                        </p>
                    </div>

                    <div className="space-y-5 p-5">
                        <div className="grid gap-4 xl:grid-cols-2">
                            <LocalizedPair
                                label="Sidebar eyebrow"
                                value={form.data.sidebar.eyebrow}
                                onChange={(value) =>
                                    form.setData('sidebar', {
                                        ...form.data.sidebar,
                                        eyebrow: value,
                                    })
                                }
                                errors={[
                                    errorOf('sidebar.eyebrow.bn'),
                                    errorOf('sidebar.eyebrow.en'),
                                ]}
                            />
                            <LocalizedPair
                                label="Starting price label"
                                value={form.data.sidebar.startingFrom}
                                onChange={(value) =>
                                    form.setData('sidebar', {
                                        ...form.data.sidebar,
                                        startingFrom: value,
                                    })
                                }
                                errors={[
                                    errorOf('sidebar.startingFrom.bn'),
                                    errorOf('sidebar.startingFrom.en'),
                                ]}
                            />
                            <LocalizedPair
                                label="Warranty label"
                                value={form.data.sidebar.warranty}
                                onChange={(value) =>
                                    form.setData('sidebar', {
                                        ...form.data.sidebar,
                                        warranty: value,
                                    })
                                }
                                errors={[
                                    errorOf('sidebar.warranty.bn'),
                                    errorOf('sidebar.warranty.en'),
                                ]}
                            />
                            <LocalizedPair
                                label="Vehicle type legend"
                                value={form.data.sidebar.vehicleLabel}
                                onChange={(value) =>
                                    form.setData('sidebar', {
                                        ...form.data.sidebar,
                                        vehicleLabel: value,
                                    })
                                }
                                errors={[
                                    errorOf('sidebar.vehicleLabel.bn'),
                                    errorOf('sidebar.vehicleLabel.en'),
                                ]}
                            />
                            <LocalizedPair
                                label="Booking button text"
                                value={form.data.sidebar.cta}
                                onChange={(value) =>
                                    form.setData('sidebar', {
                                        ...form.data.sidebar,
                                        cta: value,
                                    })
                                }
                                errors={[
                                    errorOf('sidebar.cta.bn'),
                                    errorOf('sidebar.cta.en'),
                                ]}
                            />
                            <LocalizedPair
                                label="Booking note"
                                value={form.data.sidebar.note}
                                onChange={(value) =>
                                    form.setData('sidebar', {
                                        ...form.data.sidebar,
                                        note: value,
                                    })
                                }
                                errors={[
                                    errorOf('sidebar.note.bn'),
                                    errorOf('sidebar.note.en'),
                                ]}
                                multiline
                                rows={2}
                            />
                        </div>

                        <div className="border-t border-line pt-4">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="text-base font-semibold text-ink">
                                        Trust points
                                    </p>
                                    <p className="mt-1 text-sm leading-relaxed text-muted">
                                        Shown below the booking button. Add up
                                        to 6 points with an icon and Bangla or
                                        English text.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={addTrust}
                                    disabled={
                                        form.data.sidebar.trust.length >= 6
                                    }
                                    className="cursor-pointer text-sm font-semibold text-brand transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    + Add trust point
                                </button>
                            </div>

                            {errorOf('sidebar.trust') ? (
                                <p className="mt-2 text-sm text-red-600">
                                    {errorOf('sidebar.trust')}
                                </p>
                            ) : null}

                            <div className="mt-3 space-y-3">
                                {form.data.sidebar.trust.map((item, index) => {
                                    const selectedOption =
                                        SERVICE_PAGE_ICON_OPTIONS.find(
                                            (option) =>
                                                option.value === item.icon,
                                        ) ?? SERVICE_PAGE_ICON_OPTIONS[0];
                                    const SelectedIcon = selectedOption.Icon;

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
                                                        <p className="text-sm font-semibold tracking-[0.06em] text-muted uppercase">
                                                            Trust point{' '}
                                                            {index + 1}
                                                        </p>
                                                        <p className="mt-0.5 text-sm text-ink">
                                                            Selected icon:{' '}
                                                            {
                                                                selectedOption.label
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeTrust(index)
                                                    }
                                                    disabled={
                                                        form.data.sidebar.trust
                                                            .length <= 1
                                                    }
                                                    className="h-10 cursor-pointer border border-line px-3 text-sm font-semibold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    Remove
                                                </button>
                                            </div>

                                            <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(290px,380px)]">
                                                <LocalizedPair
                                                    label="Trust point text"
                                                    value={item.text}
                                                    onChange={(value) =>
                                                        updateTrust(index, {
                                                            text: value,
                                                        })
                                                    }
                                                    errors={[
                                                        errorOf(
                                                            `sidebar.trust.${index}.text.bn`,
                                                        ),
                                                        errorOf(
                                                            `sidebar.trust.${index}.text.en`,
                                                        ),
                                                    ]}
                                                />

                                                <div>
                                                    <p className="mb-1.5 text-sm font-semibold text-muted">
                                                        Icon — click to select
                                                    </p>
                                                    <div
                                                        role="radiogroup"
                                                        aria-label={`Trust point ${index + 1} icon`}
                                                        className="grid grid-cols-8 gap-1"
                                                    >
                                                        {SERVICE_PAGE_ICON_OPTIONS.map(
                                                            (option) => {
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
                                                                            updateTrust(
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
                                                        `sidebar.trust.${index}.icon`,
                                                    ) ? (
                                                        <p className="mt-1 text-sm text-red-600">
                                                            {errorOf(
                                                                `sidebar.trust.${index}.icon`,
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
                    </div>
                </section>

                <section className={cardClass}>
                    <div className="border-b border-line px-5 py-4">
                        <h2 className="headline text-xl text-ink">
                            Notes & badges
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                            Small supporting texts shown in pricing, warranty
                            and review sections of the service page.
                        </p>
                    </div>

                    <div className="grid gap-4 p-5 xl:grid-cols-2">
                        <LocalizedPair
                            label="Pricing disclaimer"
                            value={form.data.pricing.disclaimer}
                            onChange={(value) =>
                                form.setData('pricing', {
                                    ...form.data.pricing,
                                    disclaimer: value,
                                })
                            }
                            errors={[
                                errorOf('pricing.disclaimer.bn'),
                                errorOf('pricing.disclaimer.en'),
                            ]}
                            multiline
                            rows={2}
                        />
                        <LocalizedPair
                            label="Warranty policy note"
                            value={form.data.brands.warrantyNote}
                            onChange={(value) =>
                                form.setData('brands', {
                                    ...form.data.brands,
                                    warrantyNote: value,
                                })
                            }
                            errors={[
                                errorOf('brands.warrantyNote.bn'),
                                errorOf('brands.warrantyNote.en'),
                            ]}
                            multiline
                            rows={2}
                        />
                        <LocalizedPair
                            label="Review verified badge text"
                            value={form.data.reviews.verified}
                            onChange={(value) =>
                                form.setData('reviews', {
                                    ...form.data.reviews,
                                    verified: value,
                                })
                            }
                            errors={[
                                errorOf('reviews.verified.bn'),
                                errorOf('reviews.verified.en'),
                            ]}
                        />
                    </div>
                </section>

                <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-end gap-3 border border-line bg-white/95 px-5 py-3 shadow-[0_-10px_30px_-20px_rgba(14,16,19,0.35)] backdrop-blur">
                    {form.hasErrors ? (
                        <p className="mr-auto text-sm font-semibold text-red-600">
                            Please fix the highlighted fields before saving.
                        </p>
                    ) : !canUpdate ? (
                        <p className="mr-auto text-sm text-muted">
                            You have view-only access to page settings.
                        </p>
                    ) : null}
                    <button
                        type="submit"
                        disabled={!canUpdate || form.processing}
                        className={btnPrimary}
                    >
                        {form.processing
                            ? 'Saving…'
                            : 'Save service page settings'}
                    </button>
                </div>
            </form>
        </>
    );
}

ServiceDetailPageSettings.layout = (page: ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);

export default ServiceDetailPageSettings;
