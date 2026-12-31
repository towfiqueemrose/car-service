import { router, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import {
    Badge,
    btnPrimary,
    btnSecondary,
    cardClass,
    inputClass,
    LocalizedPair,
} from '@/components/admin/AdminUi';
import {
    AlertIcon,
    ClockIcon,
    CloseIcon,
    PhoneIcon,
    PlusIcon,
    WrenchIcon,
} from '@/components/icons';
import type { Localized } from '@/lib/adminTypes';
import {
    approve as approvalApprove,
    cancel as approvalCancel,
} from '@/routes/admin/approval-requests';
import { store as approvalStore } from '@/routes/admin/job-cards/approval-requests';
import { quick as quickServiceStore } from '@/routes/admin/services';

export type ApprovalServiceOption = {
    id: number;
    slug: string;
    title: Localized;
    priceFrom: number;
    prices: Record<string, number>;
};

export type ApprovalServiceCategory = {
    id: number;
    name: Localized;
};

export type AdminApprovalItem = {
    id: number;
    serviceId: number | null;
    name: Localized;
    price: number;
    jobCardServiceId: number | null;
};

export type AdminApprovalRequest = {
    id: number;
    reference: string;
    status: string;
    note: string | null;
    totalPrice: number;
    previousStatus: string | null;
    requestedBy: string | null;
    respondedBy: string | null;
    respondedAt: string | null;
    decidedVia: string | null;
    rejectionReason: string | null;
    createdAt: string | null;
    items: AdminApprovalItem[];
};

type Props = {
    jobCardId: number;
    jobCardCode: string;
    clientLinked: boolean;
    clientName: string | null;
    requests: AdminApprovalRequest[];
    canManage: boolean;
    serviceOptions: ApprovalServiceOption[];
    serviceCategories: ApprovalServiceCategory[];
    existingServiceIds: number[];
    vehicleType: string | null;
    canCreateService: boolean;
};

type FormItem = {
    serviceId: string | null;
    name: Localized;
    price: string;
};

type FormData = {
    note: string;
    items: FormItem[];
};

const emptyName = (): Localized => ({ bn: '', en: '' });

const emptyItem = (): FormItem => ({
    serviceId: null,
    name: emptyName(),
    price: '0',
});

function servicePriceFor(
    option: ApprovalServiceOption,
    vehicleType: string | null,
): number {
    const key = (vehicleType ?? '').trim();

    if (key !== '' && typeof option.prices?.[key] === 'number') {
        return option.prices[key];
    }

    return option.priceFrom;
}

function serviceOptionLabel(option: ApprovalServiceOption): string {
    return option.title.en?.trim() || option.title.bn?.trim() || option.slug;
}

function firstValidationError(
    errors: Record<string, string[]> | undefined,
): string | undefined {
    if (!errors) {
        return undefined;
    }

    for (const messages of Object.values(errors)) {
        if (messages?.[0]) {
            return messages[0];
        }
    }

    return undefined;
}

const statusTones: Record<string, 'amber' | 'green' | 'red' | 'slate'> = {
    pending: 'amber',
    approved: 'green',
    rejected: 'red',
    cancelled: 'slate',
};

function humanizeStatus(status: string): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
}

function localizedLabel(
    value: Localized | null | undefined,
    fallback = '—',
): string {
    if (!value) {
        return fallback;
    }

    return value.en?.trim() || value.bn?.trim() || fallback;
}

function formatPrice(value: number): string {
    return `৳${(Number.isFinite(value) ? value : 0).toLocaleString('en-US')}`;
}

function formatDateTime(value: string | null): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

function errorText(
    errors: Record<string, string | undefined>,
    key: string,
): string | undefined {
    return errors[key];
}

export function JobCardApprovalsCard({
    jobCardId,
    jobCardCode,
    clientLinked,
    clientName,
    requests,
    canManage,
    serviceOptions,
    serviceCategories,
    existingServiceIds,
    vehicleType,
    canCreateService,
}: Props) {
    const pending = requests.find((request) => request.status === 'pending');
    const history = requests.filter((request) => request.status !== 'pending');
    const [formOpen, setFormOpen] = useState(false);
    const [pendingAction, setPendingAction] = useState<
        'approve' | 'cancel' | null
    >(null);
    const [actionProcessing, setActionProcessing] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);

    const { props: pageProps } = usePage<{
        errors?: { approval?: string };
    }>();

    const form = useForm<FormData>({
        note: '',
        items: [emptyItem()],
    });

    const [availableServices, setAvailableServices] =
        useState<ApprovalServiceOption[]>(serviceOptions);
    const [showQuickCreate, setShowQuickCreate] = useState(false);
    const [newServiceTitle, setNewServiceTitle] =
        useState<Localized>(emptyName());
    const [newServiceCategoryId, setNewServiceCategoryId] = useState(
        serviceCategories[0] ? String(serviceCategories[0].id) : '',
    );
    const [newServicePrice, setNewServicePrice] = useState('');
    const [creatingService, setCreatingService] = useState(false);
    const [quickServiceError, setQuickServiceError] = useState<string | null>(
        null,
    );

    const formErrors = form.errors as Record<string, string | undefined>;
    const itemsError = formErrors.items;
    const approvalError = formErrors.approval;
    const visibleActionError = actionError ?? pageProps.errors?.approval;

    const updateItem = (index: number, patch: Partial<FormItem>) => {
        form.setData(
            'items',
            form.data.items.map((item, itemIndex) =>
                itemIndex === index ? { ...item, ...patch } : item,
            ),
        );
    };

    const handleServiceSelect = (index: number, value: string) => {
        if (value === '') {
            updateItem(index, { serviceId: null });

            return;
        }

        const option = availableServices.find(
            (service) => String(service.id) === value,
        );

        if (!option) {
            return;
        }

        updateItem(index, {
            serviceId: value,
            name: { ...option.title },
            price: String(servicePriceFor(option, vehicleType)),
        });
    };

    const addItem = () => {
        if (form.data.items.length >= 10) {
            return;
        }

        form.setData('items', [...form.data.items, emptyItem()]);
    };

    const removeItem = (index: number) => {
        if (form.data.items.length <= 1) {
            return;
        }

        form.setData(
            'items',
            form.data.items.filter((_, itemIndex) => itemIndex !== index),
        );
    };

    const createQuickService = async () => {
        setQuickServiceError(null);

        if (!newServiceTitle.bn.trim() && !newServiceTitle.en.trim()) {
            setQuickServiceError(
                'Enter the service title in Bangla or English.',
            );

            return;
        }

        if (!newServiceCategoryId) {
            setQuickServiceError('Select a service category.');

            return;
        }

        const priceNumber = Number(newServicePrice);

        if (
            newServicePrice.trim() === '' ||
            !Number.isFinite(priceNumber) ||
            priceNumber < 0
        ) {
            setQuickServiceError('Enter a valid price.');

            return;
        }

        const currentItems = form.data.items;
        const hasSingleBlankItem =
            currentItems.length === 1 &&
            !currentItems[0].serviceId &&
            !currentItems[0].name.bn.trim() &&
            !currentItems[0].name.en.trim();

        if (!hasSingleBlankItem && currentItems.length >= 10) {
            setQuickServiceError('You can add up to 10 tasks in one request.');

            return;
        }

        setCreatingService(true);

        try {
            const token =
                document
                    .querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
                    ?.getAttribute('content') ?? '';

            const response = await fetch(quickServiceStore().url, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': token,
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    title: newServiceTitle,
                    categoryId: Number(newServiceCategoryId),
                    price: priceNumber,
                    vehicleType,
                }),
            });

            const result = (await response.json().catch(() => null)) as {
                service?: ApprovalServiceOption;
                message?: string;
                errors?: Record<string, string[]>;
            } | null;

            if (!response.ok || !result?.service) {
                throw new Error(
                    firstValidationError(result?.errors) ??
                        result?.message ??
                        'Could not create the service.',
                );
            }

            const created = result.service;
            const newItem: FormItem = {
                serviceId: String(created.id),
                name: { ...created.title },
                price: String(servicePriceFor(created, vehicleType)),
            };

            setAvailableServices((current) => [...current, created]);
            form.setData(
                'items',
                hasSingleBlankItem ? [newItem] : [...form.data.items, newItem],
            );
            setNewServiceTitle(emptyName());
            setNewServicePrice('');
            setShowQuickCreate(false);
        } catch (caught) {
            setQuickServiceError(
                caught instanceof Error
                    ? caught.message
                    : 'Could not create the service.',
            );
        } finally {
            setCreatingService(false);
        }
    };

    const total = form.data.items.reduce(
        (sum, item) => sum + Math.max(0, Number(item.price) || 0),
        0,
    );

    const submitRequest = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post(approvalStore(jobCardId).url, {
            preserveScroll: true,
            onSuccess: () => {
                setFormOpen(false);
                form.reset();
            },
        });
    };

    const runPendingAction = (action: 'approve' | 'cancel') => {
        if (!pending || actionProcessing) {
            return;
        }

        setActionProcessing(true);
        setActionError(null);

        const url =
            action === 'approve'
                ? approvalApprove(pending.id).url
                : approvalCancel(pending.id).url;

        router.post(
            url,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setPendingAction(null),
                onError: (errors) => {
                    const message = errors.approval ?? errors.approval_request;
                    setActionError(
                        typeof message === 'string'
                            ? message
                            : 'The request could not be updated. Please refresh and try again.',
                    );
                },
                onFinish: () => setActionProcessing(false),
            },
        );
    };

    return (
        <section className={cardClass}>
            <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                    <WrenchIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                    <h2 className="headline text-xl text-ink">
                        Additional work approval
                    </h2>
                    <p className="mt-0.5 text-xs text-muted">
                        Request client approval before extra work is added to
                        job card {jobCardCode}.
                    </p>
                </div>
            </div>

            <div className="space-y-5 p-5">
                {!clientLinked ? (
                    <div className="flex items-start gap-3 border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
                        <AlertIcon
                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                            aria-hidden="true"
                        />
                        <div>
                            <p className="font-semibold">
                                No client account linked
                            </p>
                            <p className="mt-1 text-xs text-amber-800/80">
                                Only job cards created from a booking linked to
                                a registered client account can send approval
                                requests from the client panel.
                            </p>
                        </div>
                    </div>
                ) : null}

                {visibleActionError ? (
                    <div
                        role="alert"
                        className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        {visibleActionError}
                    </div>
                ) : null}

                {pending ? (
                    <div className="border border-amber-200 bg-amber-50/60">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-amber-200 px-4 py-3">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge tone="amber">
                                        {humanizeStatus(pending.status)}
                                    </Badge>
                                    <span className="font-mono text-xs font-semibold text-amber-900">
                                        {pending.reference}
                                    </span>
                                </div>
                                <p className="mt-2 text-xs text-amber-900/70">
                                    Waiting for the client to approve or reject
                                    in the client panel.
                                </p>
                                <p className="mt-1 text-xs text-amber-900/60">
                                    {pending.requestedBy
                                        ? `Requested by ${pending.requestedBy}`
                                        : 'Requested'}
                                    {' · '}
                                    {formatDateTime(pending.createdAt)}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-semibold tracking-[0.12em] text-amber-800 uppercase">
                                    Additional cost
                                </p>
                                <p className="headline mt-1 text-xl text-amber-950">
                                    {formatPrice(pending.totalPrice)}
                                </p>
                            </div>
                        </div>

                        <div className="px-4 py-3">
                            <ul className="divide-y divide-amber-200/70 border-b border-amber-200/70">
                                {pending.items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-start justify-between gap-4 py-2.5 text-sm"
                                    >
                                        <span className="font-medium text-amber-950">
                                            {localizedLabel(item.name, 'Task')}
                                        </span>
                                        <span className="shrink-0 font-semibold text-amber-950 tabular-nums">
                                            {formatPrice(item.price)}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            {pending.note ? (
                                <div className="mt-3 border-l-2 border-amber-400 bg-white/60 px-3 py-2 text-xs leading-relaxed text-amber-900">
                                    <span className="font-semibold">
                                        Note to client:{' '}
                                    </span>
                                    {pending.note}
                                </div>
                            ) : null}

                            {canManage ? (
                                <div className="mt-4">
                                    {pendingAction ? (
                                        <div className="border border-amber-300 bg-white p-3">
                                            <p className="text-xs leading-relaxed text-ink">
                                                {pendingAction === 'approve'
                                                    ? 'Confirm that the client approved this work over the phone? The tasks will be added to the job card and billable items will update the total cost.'
                                                    : 'Cancel this approval request? The client will no longer be able to approve it.'}
                                            </p>
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    disabled={actionProcessing}
                                                    onClick={() =>
                                                        runPendingAction(
                                                            pendingAction,
                                                        )
                                                    }
                                                    className={btnPrimary}
                                                >
                                                    {actionProcessing
                                                        ? 'Working…'
                                                        : pendingAction ===
                                                            'approve'
                                                          ? 'Confirm phone approval'
                                                          : 'Confirm cancellation'}
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={actionProcessing}
                                                    onClick={() => {
                                                        setPendingAction(null);
                                                        setActionError(null);
                                                    }}
                                                    className={btnSecondary}
                                                >
                                                    Back
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setPendingAction('approve')
                                                }
                                                className={btnSecondary}
                                            >
                                                <PhoneIcon
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                />
                                                Mark approved by phone
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setPendingAction('cancel')
                                                }
                                                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50"
                                            >
                                                <CloseIcon
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                />
                                                Cancel request
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : null}
                        </div>
                    </div>
                ) : null}

                {!pending && clientLinked && canManage ? (
                    formOpen ? (
                        <form
                            onSubmit={submitRequest}
                            noValidate
                            className="border border-line bg-mist/20 p-4"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-ink">
                                        Request new work approval
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed text-muted">
                                        {clientName
                                            ? `Will be sent to ${clientName}. `
                                            : ''}
                                        Work is added to the job card only after
                                        the client approves.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFormOpen(false);
                                        form.reset();
                                        form.clearErrors();
                                    }}
                                    className="inline-flex h-9 cursor-pointer items-center justify-center border border-line bg-white px-3 text-xs font-semibold text-ink transition-colors hover:border-ink/40"
                                >
                                    Close
                                </button>
                            </div>

                            <div className="mt-5 space-y-4">
                                {form.data.items.map((item, index) => {
                                    const itemNameErrors = [
                                        errorText(
                                            formErrors,
                                            `items.${index}.name`,
                                        ),
                                        errorText(
                                            formErrors,
                                            `items.${index}.name.bn`,
                                        ),
                                        errorText(
                                            formErrors,
                                            `items.${index}.name.en`,
                                        ),
                                    ];
                                    const priceError = errorText(
                                        formErrors,
                                        `items.${index}.price`,
                                    );

                                    return (
                                        <div
                                            key={index}
                                            className="border border-line bg-white p-4"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <p className="text-xs font-semibold tracking-[0.1em] text-muted uppercase">
                                                    Task {index + 1}
                                                </p>
                                                {form.data.items.length > 1 ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeItem(index)
                                                        }
                                                        className="cursor-pointer text-xs font-semibold text-red-600 transition-colors hover:text-red-700"
                                                    >
                                                        Remove
                                                    </button>
                                                ) : null}
                                            </div>

                                            <div className="mt-3">
                                                <label
                                                    htmlFor={`approval-service-${index}`}
                                                    className="field-label"
                                                >
                                                    Existing service (optional)
                                                </label>
                                                <select
                                                    id={`approval-service-${index}`}
                                                    value={item.serviceId ?? ''}
                                                    onChange={(event) =>
                                                        handleServiceSelect(
                                                            index,
                                                            event.target.value,
                                                        )
                                                    }
                                                    aria-invalid={Boolean(
                                                        errorText(
                                                            formErrors,
                                                            `items.${index}.serviceId`,
                                                        ),
                                                    )}
                                                    className={inputClass}
                                                >
                                                    <option value="">
                                                        Custom task (enter name
                                                        &amp; price manually)
                                                    </option>
                                                    {availableServices.map(
                                                        (option) => {
                                                            const alreadyAdded =
                                                                existingServiceIds.includes(
                                                                    option.id,
                                                                );
                                                            const selectedElsewhere =
                                                                form.data.items.some(
                                                                    (
                                                                        otherItem,
                                                                        otherIndex,
                                                                    ) =>
                                                                        otherIndex !==
                                                                            index &&
                                                                        otherItem.serviceId ===
                                                                            String(
                                                                                option.id,
                                                                            ),
                                                                );
                                                            const disabled =
                                                                alreadyAdded ||
                                                                selectedElsewhere;

                                                            return (
                                                                <option
                                                                    key={
                                                                        option.id
                                                                    }
                                                                    value={String(
                                                                        option.id,
                                                                    )}
                                                                    disabled={
                                                                        disabled
                                                                    }
                                                                >
                                                                    {serviceOptionLabel(
                                                                        option,
                                                                    )}
                                                                    {alreadyAdded
                                                                        ? ' (already added)'
                                                                        : selectedElsewhere
                                                                          ? ' (already selected)'
                                                                          : ''}
                                                                </option>
                                                            );
                                                        },
                                                    )}
                                                </select>
                                                {item.serviceId ? (
                                                    <p className="mt-1 text-xs text-muted">
                                                        Name and price were
                                                        filled from the selected
                                                        service. You can still
                                                        edit them below.
                                                    </p>
                                                ) : null}
                                                {errorText(
                                                    formErrors,
                                                    `items.${index}.serviceId`,
                                                ) ? (
                                                    <p className="mt-1 text-sm text-red-600">
                                                        {errorText(
                                                            formErrors,
                                                            `items.${index}.serviceId`,
                                                        )}
                                                    </p>
                                                ) : null}
                                            </div>

                                            <div className="mt-3">
                                                <LocalizedPair
                                                    compact
                                                    label="Task name"
                                                    value={item.name}
                                                    onChange={(value) =>
                                                        updateItem(index, {
                                                            name: value,
                                                        })
                                                    }
                                                    errors={itemNameErrors}
                                                />
                                            </div>

                                            <div className="mt-3 max-w-xs">
                                                <label
                                                    htmlFor={`approval-price-${index}`}
                                                    className="field-label"
                                                >
                                                    Price (BDT)
                                                </label>
                                                <input
                                                    id={`approval-price-${index}`}
                                                    type="number"
                                                    min={0}
                                                    max={10000000}
                                                    step={1}
                                                    value={item.price}
                                                    onChange={(event) =>
                                                        updateItem(index, {
                                                            price: event.target
                                                                .value,
                                                        })
                                                    }
                                                    aria-invalid={Boolean(
                                                        priceError,
                                                    )}
                                                    className={inputClass}
                                                />
                                                <p className="mt-1 text-xs text-muted">
                                                    Use 0 for a task with no
                                                    extra charge.
                                                </p>
                                                {priceError ? (
                                                    <p className="mt-1 text-sm text-red-600">
                                                        {priceError}
                                                    </p>
                                                ) : null}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {showQuickCreate ? (
                                <div className="mt-4 space-y-4 border border-brand/40 bg-brand-soft/20 p-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <h3 className="text-base font-semibold text-ink">
                                            Create new service
                                        </h3>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowQuickCreate(false);
                                                setQuickServiceError(null);
                                            }}
                                            className="cursor-pointer text-sm font-semibold text-muted hover:text-ink"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                    <LocalizedPair
                                        compact
                                        label="Service title"
                                        value={newServiceTitle}
                                        onChange={setNewServiceTitle}
                                    />
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label
                                                htmlFor="approval-new-service-category"
                                                className="field-label"
                                            >
                                                Category
                                            </label>
                                            <select
                                                id="approval-new-service-category"
                                                value={newServiceCategoryId}
                                                onChange={(event) =>
                                                    setNewServiceCategoryId(
                                                        event.target.value,
                                                    )
                                                }
                                                className={inputClass}
                                            >
                                                {serviceCategories.length ===
                                                0 ? (
                                                    <option value="">
                                                        No service categories
                                                    </option>
                                                ) : null}
                                                {serviceCategories.map(
                                                    (category) => (
                                                        <option
                                                            key={category.id}
                                                            value={String(
                                                                category.id,
                                                            )}
                                                        >
                                                            {category.name.en ||
                                                                category.name
                                                                    .bn}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </div>
                                        <div>
                                            <label
                                                htmlFor="approval-new-service-price"
                                                className="field-label"
                                            >
                                                Price (৳)
                                            </label>
                                            <input
                                                id="approval-new-service-price"
                                                type="number"
                                                min={0}
                                                value={newServicePrice}
                                                onChange={(event) =>
                                                    setNewServicePrice(
                                                        event.target.value,
                                                    )
                                                }
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>
                                    {quickServiceError ? (
                                        <p
                                            role="alert"
                                            className="text-sm text-red-600"
                                        >
                                            {quickServiceError}
                                        </p>
                                    ) : null}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            void createQuickService()
                                        }
                                        disabled={creatingService}
                                        className={btnPrimary}
                                    >
                                        {creatingService
                                            ? 'Creating…'
                                            : 'Create & add service'}
                                    </button>
                                </div>
                            ) : null}

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                                <div className="flex flex-wrap items-center gap-4">
                                    <button
                                        type="button"
                                        onClick={addItem}
                                        disabled={form.data.items.length >= 10}
                                        className="cursor-pointer text-sm font-semibold text-brand hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        + Add another task
                                    </button>
                                    {canCreateService ? (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setQuickServiceError(null);
                                                setShowQuickCreate(true);
                                            }}
                                            className="cursor-pointer text-sm font-semibold text-brand hover:text-ink"
                                        >
                                            + Create new service
                                        </button>
                                    ) : null}
                                </div>
                                <p className="text-sm text-muted">
                                    Additional cost:{' '}
                                    <span className="headline text-lg text-ink tabular-nums">
                                        {formatPrice(total)}
                                    </span>
                                </p>
                            </div>

                            <div className="mt-5">
                                <label
                                    htmlFor="approval-note"
                                    className="field-label"
                                >
                                    Message to client (optional)
                                </label>
                                <textarea
                                    id="approval-note"
                                    rows={3}
                                    value={form.data.note}
                                    onChange={(event) =>
                                        form.setData('note', event.target.value)
                                    }
                                    placeholder="Explain why the extra work is needed…"
                                    className={inputClass}
                                />
                                {errorText(formErrors, 'note') ? (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errorText(formErrors, 'note')}
                                    </p>
                                ) : null}
                            </div>

                            {itemsError || approvalError ? (
                                <div
                                    role="alert"
                                    className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                >
                                    {itemsError ?? approvalError}
                                </div>
                            ) : null}

                            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className={btnPrimary}
                                >
                                    {form.processing
                                        ? 'Sending request…'
                                        : 'Send approval request'}
                                </button>
                                <button
                                    type="button"
                                    disabled={form.processing}
                                    onClick={() => {
                                        setFormOpen(false);
                                        form.reset();
                                        form.clearErrors();
                                    }}
                                    className={btnSecondary}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3 border border-dashed border-line bg-mist/30 px-4 py-4">
                            <div>
                                <p className="text-sm font-semibold text-ink">
                                    Need to add more work?
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-muted">
                                    Create a request with one or more new tasks
                                    and a price. The client can approve or
                                    reject it from the client panel.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setActionError(null);
                                    setFormOpen(true);
                                }}
                                className={btnPrimary}
                            >
                                <PlusIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                Request additional work
                            </button>
                        </div>
                    )
                ) : null}

                {history.length > 0 ? (
                    <div>
                        <p className="text-xs font-semibold tracking-[0.12em] text-muted uppercase">
                            Approval history
                        </p>
                        <ul className="mt-2 space-y-2">
                            {history.map((request) => (
                                <li
                                    key={request.id}
                                    className="border border-line bg-white px-4 py-3"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge
                                                tone={
                                                    statusTones[
                                                        request.status
                                                    ] ?? 'slate'
                                                }
                                            >
                                                {humanizeStatus(request.status)}
                                            </Badge>
                                            <span className="font-mono text-xs font-semibold text-ink">
                                                {request.reference}
                                            </span>
                                            {request.decidedVia === 'staff' &&
                                            request.status === 'approved' ? (
                                                <Badge tone="blue">
                                                    Approved by phone
                                                </Badge>
                                            ) : null}
                                        </div>
                                        <span className="text-sm font-semibold text-ink tabular-nums">
                                            {formatPrice(request.totalPrice)}
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs text-muted">
                                        {request.respondedBy
                                            ? `${request.status === 'approved' ? 'Approved' : request.status === 'rejected' ? 'Rejected' : 'Closed'} by ${request.respondedBy}`
                                            : humanizeStatus(request.status)}
                                        {' · '}
                                        {formatDateTime(request.respondedAt)}
                                    </p>

                                    {request.rejectionReason ? (
                                        <p className="mt-1.5 text-xs leading-relaxed text-red-700">
                                            Reason: {request.rejectionReason}
                                        </p>
                                    ) : null}

                                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                                        {request.items
                                            .map((item) =>
                                                localizedLabel(item.name),
                                            )
                                            .join(' · ')}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : null}

                <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
                    <ClockIcon
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand"
                        aria-hidden="true"
                    />
                    Pending items stay separate from the job card services and
                    total cost until the request is approved.
                </p>
            </div>
        </section>
    );
}
