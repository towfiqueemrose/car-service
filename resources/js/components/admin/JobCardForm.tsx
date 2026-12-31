import { Link, useForm } from '@inertiajs/react';
import { useState, type FormEvent, type ReactNode } from 'react';
import {
    btnPrimary,
    btnSecondary,
    cardClass,
    Field,
    inputClass,
    LocalizedPair,
} from '@/components/admin/AdminUi';
import type { Localized } from '@/lib/adminTypes';
import { quick as quickServiceStore } from '@/routes/admin/services';

type Task = { id: string; name: Localized };

export type JobCardServiceOption = {
    id: number;
    slug: string;
    title: Localized;
    priceFrom: number;
    prices: Record<string, number>;
};

export type JobCardServiceCategory = {
    id: number;
    name: Localized;
};

type JobCardServiceLine = {
    id: number;
    serviceId: number | null;
    name: Localized;
    price: number;
    vehicleType: string | null;
};

type JobCardServiceFormLine = {
    serviceId: string;
    name: Localized;
    price: string;
    vehicleType: string;
};

export type AdminJobCard = {
    id: number;
    jobCardId: string;
    customerName: string;
    phone: string;
    registration: string;
    vehicleBrand: string;
    vehicleModel: string;
    vehicleYear: number | null;
    status: string;
    checkInAt: string | null;
    eta: string | null;
    advisorName: Localized;
    advisorRole: Localized;
    advisorPhone: string | null;
    estimateId: string | null;
    tasks: Task[];
    services: JobCardServiceLine[];
    totalCost: number;
    notes: string | null;
};

type JobCardFormData = {
    jobCardId: string;
    customerName: string;
    phone: string;
    registration: string;
    vehicleBrand: string;
    vehicleModel: string;
    vehicleYear: string;
    status: string;
    checkInAt: string;
    eta: string;
    advisorName: Localized;
    advisorRole: Localized;
    advisorPhone: string;
    estimateId: string;
    tasks: Task[];
    services: JobCardServiceFormLine[];
    notes: string;
};

const empty = (): Localized => ({ bn: '', en: '' });

function serviceOptionLabel(option: JobCardServiceOption): string {
    return option.title.en?.trim() || option.title.bn?.trim() || option.slug;
}

function servicePriceFor(
    option: JobCardServiceOption,
    vehicleType: string | null | undefined,
): number {
    const key = (vehicleType ?? '').trim();

    if (key !== '' && typeof option.prices?.[key] === 'number') {
        return option.prices[key];
    }

    return option.priceFrom;
}

function formatPrice(value: number): string {
    return `৳${(Number.isFinite(value) ? value : 0).toLocaleString('en-US')}`;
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

function localInput(date: Date): string {
    const offset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function blankData(stages: string[]): JobCardFormData {
    const now = new Date();

    return {
        jobCardId: '',
        customerName: '',
        phone: '',
        registration: '',
        vehicleBrand: '',
        vehicleModel: '',
        vehicleYear: '',
        status: stages[0] ?? 'checked_in',
        checkInAt: localInput(now),
        eta: localInput(new Date(now.getTime() + 2 * 60 * 60 * 1000)),
        advisorName: empty(),
        advisorRole: empty(),
        advisorPhone: '',
        estimateId: '',
        tasks: [{ id: '', name: empty() }],
        services: [],
        notes: '',
    };
}

function fromJobCard(card: AdminJobCard): JobCardFormData {
    return {
        jobCardId: card.jobCardId,
        customerName: card.customerName,
        phone: card.phone,
        registration: card.registration,
        vehicleBrand: card.vehicleBrand,
        vehicleModel: card.vehicleModel,
        vehicleYear: card.vehicleYear === null ? '' : String(card.vehicleYear),
        status: card.status,
        checkInAt: card.checkInAt ?? '',
        eta: card.eta ?? '',
        advisorName: { ...card.advisorName },
        advisorRole: { ...card.advisorRole },
        advisorPhone: card.advisorPhone ?? '',
        estimateId: card.estimateId ?? '',
        tasks: card.tasks.map((task) => ({
            id: task.id ?? '',
            name: { ...task.name },
        })),
        services: (card.services ?? []).map((service) => ({
            serviceId:
                service.serviceId === null ? '' : String(service.serviceId),
            name: { ...service.name },
            price: String(service.price),
            vehicleType: service.vehicleType ?? '',
        })),
        notes: card.notes ?? '',
    };
}

function Section({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section className={cardClass}>
            <div className="border-b border-line px-5 py-4">
                <h2 className="headline text-xl text-ink">{title}</h2>
                {description ? (
                    <p className="mt-1 text-sm text-muted">{description}</p>
                ) : null}
            </div>
            <div className="space-y-5 p-5">{children}</div>
        </section>
    );
}

export function JobCardForm({
    card,
    stages,
    serviceOptions,
    serviceCategories,
    bookingVehicleType = null,
    storeUrl,
    updateUrl,
    cancelUrl,
}: {
    card: AdminJobCard | null;
    stages: string[];
    serviceOptions: JobCardServiceOption[];
    serviceCategories: JobCardServiceCategory[];
    bookingVehicleType?: string | null;
    storeUrl: string;
    updateUrl?: string;
    cancelUrl: string;
}) {
    const form = useForm<JobCardFormData>(
        card ? fromJobCard(card) : blankData(stages),
    );
    const { data, setData } = form;
    const [availableServices, setAvailableServices] =
        useState<JobCardServiceOption[]>(serviceOptions);
    const [showQuickCreate, setShowQuickCreate] = useState(false);
    const [newServiceTitle, setNewServiceTitle] = useState<Localized>(empty());
    const [newServiceCategoryId, setNewServiceCategoryId] = useState(
        serviceCategories[0] ? String(serviceCategories[0].id) : '',
    );
    const [newServicePrice, setNewServicePrice] = useState('');
    const [creatingService, setCreatingService] = useState(false);
    const [quickServiceError, setQuickServiceError] = useState<string | null>(
        null,
    );
    const jobCardErrors = form.errors as Record<string, string | undefined>;
    const errorOf = (key: string): string | undefined => {
        const direct = jobCardErrors[key];

        if (direct) {
            return direct;
        }

        if (key.endsWith('.bn') || key.endsWith('.en')) {
            return jobCardErrors[key.slice(0, -3)];
        }

        return undefined;
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (card && updateUrl) {
            form.put(updateUrl);
        } else {
            form.post(storeUrl);
        }
    };

    const updateTask = (index: number, task: Task) => {
        setData(
            'tasks',
            data.tasks.map((item, i) => (i === index ? task : item)),
        );
    };

    const totalCost = data.services.reduce(
        (sum, service) => sum + (Number(service.price) || 0),
        0,
    );

    const addServiceRow = () => {
        setData('services', [
            ...data.services,
            {
                serviceId: '',
                name: empty(),
                price: '',
                vehicleType: bookingVehicleType ?? '',
            },
        ]);
    };

    const updateService = (index: number, service: JobCardServiceFormLine) => {
        setData(
            'services',
            data.services.map((item, i) => (i === index ? service : item)),
        );
    };

    const removeService = (index: number) => {
        setData(
            'services',
            data.services.filter((_, i) => i !== index),
        );
    };

    const handleServiceSelect = (index: number, value: string) => {
        const current = data.services[index];

        if (!current) {
            return;
        }

        if (value === '__create_new__') {
            setShowQuickCreate(true);

            return;
        }

        if (value === '') {
            updateService(index, {
                ...current,
                serviceId: '',
                name: empty(),
                price: '',
                vehicleType: bookingVehicleType ?? current.vehicleType,
            });

            return;
        }

        const option = availableServices.find(
            (service) => String(service.id) === value,
        );

        if (!option) {
            return;
        }

        const vehicleType = bookingVehicleType ?? current.vehicleType;

        updateService(index, {
            ...current,
            serviceId: String(option.id),
            name: { ...option.title },
            price: String(servicePriceFor(option, vehicleType)),
            vehicleType,
        });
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
                    vehicleType: bookingVehicleType,
                }),
            });

            const result = (await response.json().catch(() => null)) as {
                service?: JobCardServiceOption;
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

            setAvailableServices((current) => [...current, created]);
            setData('services', [
                ...data.services,
                {
                    serviceId: String(created.id),
                    name: { ...created.title },
                    price: String(servicePriceFor(created, bookingVehicleType)),
                    vehicleType: bookingVehicleType ?? '',
                },
            ]);
            setNewServiceTitle(empty());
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

    return (
        <form onSubmit={submit} className="space-y-6">
            <Section
                title="Customer & vehicle"
                description="The phone number or registration can be used for public tracking verification."
            >
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <Field
                        label="Job card ID"
                        htmlFor="jc-id"
                        required
                        error={errorOf('jobCardId')}
                    >
                        <input
                            id="jc-id"
                            type="text"
                            value={data.jobCardId}
                            onChange={(e) =>
                                setData('jobCardId', e.target.value)
                            }
                            placeholder="JC-2026-1042"
                            className={`${inputClass} font-mono`}
                        />
                    </Field>
                    <Field
                        label="Customer name"
                        htmlFor="jc-name"
                        required
                        error={errorOf('customerName')}
                    >
                        <input
                            id="jc-name"
                            type="text"
                            value={data.customerName}
                            onChange={(e) =>
                                setData('customerName', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Mobile number"
                        htmlFor="jc-phone"
                        required
                        error={errorOf('phone')}
                    >
                        <input
                            id="jc-phone"
                            type="tel"
                            dir="ltr"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Registration number"
                        htmlFor="jc-reg"
                        required
                        error={errorOf('registration')}
                    >
                        <input
                            id="jc-reg"
                            type="text"
                            value={data.registration}
                            onChange={(e) =>
                                setData('registration', e.target.value)
                            }
                            placeholder="DHAKA METRO-GA-11-2345"
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Vehicle brand"
                        htmlFor="jc-brand"
                        required
                        error={errorOf('vehicleBrand')}
                    >
                        <input
                            id="jc-brand"
                            type="text"
                            value={data.vehicleBrand}
                            onChange={(e) =>
                                setData('vehicleBrand', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Vehicle model"
                        htmlFor="jc-model"
                        required
                        error={errorOf('vehicleModel')}
                    >
                        <input
                            id="jc-model"
                            type="text"
                            value={data.vehicleModel}
                            onChange={(e) =>
                                setData('vehicleModel', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Model year"
                        htmlFor="jc-year"
                        error={errorOf('vehicleYear')}
                    >
                        <input
                            id="jc-year"
                            type="number"
                            min={1980}
                            max={new Date().getFullYear() + 1}
                            value={data.vehicleYear}
                            onChange={(e) =>
                                setData('vehicleYear', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Estimate ID"
                        htmlFor="jc-estimate"
                        hint="Links to /client/estimates/{id}"
                        error={errorOf('estimateId')}
                    >
                        <input
                            id="jc-estimate"
                            type="text"
                            value={data.estimateId}
                            onChange={(e) =>
                                setData('estimateId', e.target.value)
                            }
                            placeholder="EST-8841"
                            className={inputClass}
                        />
                    </Field>
                </div>
            </Section>

            <Section title="Stage & schedule">
                <div className="grid gap-4 md:grid-cols-3">
                    <Field
                        label="Current stage"
                        htmlFor="jc-status"
                        required
                        error={errorOf('status')}
                    >
                        <select
                            id="jc-status"
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            className={inputClass}
                        >
                            {stages.map((stage) => (
                                <option key={stage} value={stage}>
                                    {stage.replace(/_/g, ' ')}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field
                        label="Check-in time"
                        htmlFor="jc-checkin"
                        required
                        error={errorOf('checkInAt')}
                    >
                        <input
                            id="jc-checkin"
                            type="datetime-local"
                            value={data.checkInAt}
                            onChange={(e) =>
                                setData('checkInAt', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Estimated completion"
                        htmlFor="jc-eta"
                        required
                        error={errorOf('eta')}
                    >
                        <input
                            id="jc-eta"
                            type="datetime-local"
                            value={data.eta}
                            onChange={(e) => setData('eta', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                </div>
            </Section>

            <Section title="Service advisor">
                <div className="grid gap-5 xl:grid-cols-2">
                    <LocalizedPair
                        label="Advisor name"
                        value={data.advisorName}
                        onChange={(value) => setData('advisorName', value)}
                        errors={[
                            errorOf('advisorName.bn'),
                            errorOf('advisorName.en'),
                        ]}
                    />
                    <LocalizedPair
                        label="Advisor role"
                        value={data.advisorRole}
                        onChange={(value) => setData('advisorRole', value)}
                        errors={[
                            errorOf('advisorRole.bn'),
                            errorOf('advisorRole.en'),
                        ]}
                    />
                </div>
                <Field
                    label="Advisor phone"
                    htmlFor="jc-advisor-phone"
                    error={errorOf('advisorPhone')}
                >
                    <input
                        id="jc-advisor-phone"
                        type="tel"
                        value={data.advisorPhone}
                        onChange={(e) =>
                            setData('advisorPhone', e.target.value)
                        }
                        className={inputClass}
                    />
                </Field>
            </Section>

            <Section
                title="Services & cost"
                description="The linked booking service is added automatically. Add extra services, adjust prices, or create a new service in the catalog."
            >
                <div className="space-y-4">
                    {data.services.length === 0 ? (
                        <p className="border border-dashed border-line bg-mist/20 px-4 py-4 text-sm text-muted">
                            No services added yet. Use &ldquo;Add service&rdquo;
                            to select an existing service or create a new one.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {data.services.map((service, index) => (
                                <div
                                    key={index}
                                    className="grid gap-3 border border-line bg-mist/30 p-4 md:grid-cols-[minmax(0,1fr)_9rem_auto] md:items-end"
                                >
                                    <Field
                                        label={`Service ${index + 1}`}
                                        error={
                                            errorOf(
                                                `services.${index}.serviceId`,
                                            ) ??
                                            errorOf(`services.${index}.name`)
                                        }
                                    >
                                        <select
                                            value={service.serviceId}
                                            onChange={(e) =>
                                                handleServiceSelect(
                                                    index,
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                        >
                                            <option value="">
                                                Select service
                                            </option>
                                            {availableServices.map((option) => {
                                                const selectedElsewhere =
                                                    data.services.some(
                                                        (
                                                            otherService,
                                                            otherIndex,
                                                        ) =>
                                                            otherIndex !==
                                                                index &&
                                                            otherService.serviceId ===
                                                                String(
                                                                    option.id,
                                                                ),
                                                    );

                                                return (
                                                    <option
                                                        key={option.id}
                                                        value={String(
                                                            option.id,
                                                        )}
                                                        disabled={
                                                            selectedElsewhere
                                                        }
                                                    >
                                                        {serviceOptionLabel(
                                                            option,
                                                        )}
                                                        {selectedElsewhere
                                                            ? ' (already selected)'
                                                            : ''}
                                                    </option>
                                                );
                                            })}
                                            <option value="__create_new__">
                                                + Create new service…
                                            </option>
                                        </select>
                                        {!service.serviceId &&
                                        (service.name.bn || service.name.en) ? (
                                            <p className="mt-1 text-xs text-muted">
                                                {service.name.en ||
                                                    service.name.bn}
                                            </p>
                                        ) : null}
                                    </Field>
                                    <Field
                                        label="Price (৳)"
                                        error={errorOf(
                                            `services.${index}.price`,
                                        )}
                                    >
                                        <input
                                            type="number"
                                            min={0}
                                            value={service.price}
                                            onChange={(e) =>
                                                updateService(index, {
                                                    ...service,
                                                    price: e.target.value,
                                                })
                                            }
                                            className={inputClass}
                                        />
                                    </Field>
                                    <button
                                        type="button"
                                        onClick={() => removeService(index)}
                                        className="h-10 cursor-pointer text-sm font-semibold text-red-600 hover:text-red-800"
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {showQuickCreate ? (
                        <div className="space-y-4 border border-brand/40 bg-brand-soft/20 p-4">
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
                                <Field
                                    label="Category"
                                    htmlFor="jc-new-service-category"
                                >
                                    <select
                                        id="jc-new-service-category"
                                        value={newServiceCategoryId}
                                        onChange={(e) =>
                                            setNewServiceCategoryId(
                                                e.target.value,
                                            )
                                        }
                                        className={inputClass}
                                    >
                                        {serviceCategories.length === 0 ? (
                                            <option value="">
                                                No service categories
                                            </option>
                                        ) : null}
                                        {serviceCategories.map((category) => (
                                            <option
                                                key={category.id}
                                                value={String(category.id)}
                                            >
                                                {category.name.en ||
                                                    category.name.bn}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                                <Field
                                    label="Price (৳)"
                                    htmlFor="jc-new-service-price"
                                >
                                    <input
                                        id="jc-new-service-price"
                                        type="number"
                                        min={0}
                                        value={newServicePrice}
                                        onChange={(e) =>
                                            setNewServicePrice(e.target.value)
                                        }
                                        className={inputClass}
                                    />
                                </Field>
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
                                onClick={() => void createQuickService()}
                                disabled={creatingService}
                                className={btnPrimary}
                            >
                                {creatingService
                                    ? 'Creating…'
                                    : 'Create & add service'}
                            </button>
                        </div>
                    ) : null}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                        <div className="flex flex-wrap items-center gap-4">
                            <button
                                type="button"
                                onClick={addServiceRow}
                                className="cursor-pointer text-sm font-semibold text-brand hover:text-ink"
                            >
                                + Add service
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowQuickCreate(true)}
                                className="cursor-pointer text-sm font-semibold text-brand hover:text-ink"
                            >
                                + Create new service
                            </button>
                        </div>
                        <p className="text-sm text-muted">
                            Total cost:{' '}
                            <span className="headline text-lg text-ink">
                                {formatPrice(totalCost)}
                            </span>
                        </p>
                    </div>
                </div>
            </Section>

            <Section
                title="Job tasks"
                description="Shown to customers on the live tracking page."
            >
                <div className="space-y-4">
                    {data.tasks.map((task, index) => (
                        <div
                            key={index}
                            className="space-y-3 border border-line bg-mist/30 p-4"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <h3 className="text-base font-semibold text-ink">
                                    Task {index + 1}
                                </h3>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData(
                                            'tasks',
                                            data.tasks.filter(
                                                (_, i) => i !== index,
                                            ),
                                        )
                                    }
                                    className="cursor-pointer text-sm font-semibold text-red-600 hover:text-red-800"
                                >
                                    Remove
                                </button>
                            </div>
                            <Field
                                label="Task ID (optional)"
                                error={errorOf(`tasks.${index}.id`)}
                            >
                                <input
                                    type="text"
                                    value={task.id}
                                    onChange={(e) =>
                                        updateTask(index, {
                                            ...task,
                                            id: e.target.value,
                                        })
                                    }
                                    placeholder="oil-change"
                                    className={inputClass}
                                />
                            </Field>
                            <LocalizedPair
                                label="Task name"
                                value={task.name}
                                onChange={(value) =>
                                    updateTask(index, { ...task, name: value })
                                }
                                errors={[
                                    errorOf(`tasks.${index}.name.bn`),
                                    errorOf(`tasks.${index}.name.en`),
                                ]}
                            />
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() =>
                            setData('tasks', [
                                ...data.tasks,
                                { id: '', name: empty() },
                            ])
                        }
                        className="cursor-pointer text-sm font-semibold text-brand hover:text-ink"
                    >
                        + Add task
                    </button>
                </div>
            </Section>

            <Section title="Internal notes">
                <Field
                    label="Notes (not shown publicly)"
                    htmlFor="jc-notes"
                    error={errorOf('notes')}
                >
                    <textarea
                        id="jc-notes"
                        rows={3}
                        value={data.notes}
                        onChange={(e) => setData('notes', e.target.value)}
                        className={inputClass}
                    />
                </Field>
            </Section>

            <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-end gap-3 border border-line bg-white/95 px-5 py-3 backdrop-blur">
                {form.hasErrors ? (
                    <p className="mr-auto text-sm font-semibold text-red-600">
                        Please fix the highlighted fields before saving.
                    </p>
                ) : null}
                <Link href={cancelUrl} className={btnSecondary}>
                    Cancel
                </Link>
                <button
                    type="submit"
                    disabled={form.processing}
                    className={btnPrimary}
                >
                    {form.processing
                        ? 'Saving…'
                        : card
                          ? 'Update job card'
                          : 'Create job card'}
                </button>
            </div>
        </form>
    );
}
