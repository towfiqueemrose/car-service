import { Head, Link, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import { ClientCard } from '@/components/client/ClientUi';
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    ClockIcon,
    MailIcon,
    PhoneIcon,
    UserIcon,
    WrenchIcon,
} from '@/components/icons';
import { ClientLayout } from '@/layouts/ClientLayout';
import {
    resolveVehicleType,
    servicePriceForVehicle,
    toggleServiceSelection,
    vehicleRowsForServices,
} from '@/lib/bookingServices';
import { clientCopy } from '@/lib/clientCopy';
import type { ClientVehicle } from '@/lib/clientTypes';
import { formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { bookingCopy, serviceDetailCopy } from '@/lib/serviceDetailCopy';
import {
    vehicleIds,
    type ServiceSummary,
    type VehicleId,
} from '@/lib/serviceTypes';
import { isValidBdMobile } from '@/lib/validation';
import {
    index as bookingsIndex,
    store as bookingStore,
} from '@/routes/client/bookings';
import { index as vehiclesIndex } from '@/routes/client/vehicles';

type Props = {
    services: ServiceSummary[];
    selectedService: string;
    selectedServices: string[];
    selectedVehicle: VehicleId;
    vehicles: ClientVehicle[];
    prefill: {
        name: string;
        phone: string;
        email: string;
        car: string;
    };
};

type FormValues = {
    name: string;
    phone: string;
    vehicleId: string;
    car: string;
    services: string[];
    vehicleType: VehicleId;
    date: string;
    slot: string;
    notes: string;
};

type BookingField =
    | 'name'
    | 'phone'
    | 'vehicleId'
    | 'car'
    | 'services'
    | 'vehicleType'
    | 'date'
    | 'slot'
    | 'notes';

type FormErrors = Partial<Record<BookingField, string>>;

const FIELD_ORDER: BookingField[] = [
    'name',
    'phone',
    'vehicleId',
    'car',
    'services',
    'vehicleType',
    'date',
    'slot',
    'notes',
];

function fieldId(field: BookingField): string {
    if (field === 'vehicleId') {
        return 'client-booking-vehicle-select';
    }

    if (field === 'services') {
        return 'client-booking-services';
    }

    return field === 'vehicleType'
        ? 'client-booking-vehicle'
        : `client-booking-${field}`;
}

function FieldError({ id, message }: { id: string; message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-600">
            {message}
        </p>
    );
}

function RequiredMark() {
    return (
        <span className="ml-0.5 text-brand" aria-hidden="true">
            *
        </span>
    );
}

function CreateBooking({
    services,
    selectedService,
    selectedServices,
    selectedVehicle,
    vehicles,
    prefill,
}: Props) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang];
    const newCopy = copy.bookings.new;
    const form = bookingCopy[lang];
    const detail = serviceDetailCopy[lang];
    const fields = form.fields;

    const initialServices = (
        selectedServices.length > 0 ? selectedServices : [selectedService]
    ).filter((slug) => services.some((service) => service.slug === slug));

    const prefilledCar = prefill.car.trim().toLowerCase();
    const initialVehicle =
        (prefilledCar !== ''
            ? (vehicles.find(
                  (vehicle) =>
                      vehicle.car.trim().toLowerCase() === prefilledCar &&
                      vehicle.vehicleType === selectedVehicle,
              ) ??
              vehicles.find(
                  (vehicle) =>
                      vehicle.car.trim().toLowerCase() === prefilledCar,
              ))
            : undefined) ?? null;

    const [values, setValues] = useState<FormValues>(() => ({
        name: prefill.name,
        phone: prefill.phone,
        vehicleId: initialVehicle ? String(initialVehicle.id) : '',
        car: prefill.car,
        services: initialServices,
        vehicleType: selectedVehicle,
        date: '',
        slot: '',
        notes: '',
    }));
    const [errors, setErrors] = useState<FormErrors>({});
    const [processing, setProcessing] = useState(false);

    const today = useMemo(() => {
        const now = new Date();

        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }, []);

    const clearError = (field: BookingField) => {
        setErrors((current) => {
            if (!current[field]) {
                return current;
            }

            const next = { ...current };
            delete next[field];

            return next;
        });
    };

    const update =
        (field: keyof FormValues) =>
        (
            event: ChangeEvent<
                HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >,
        ) => {
            const { value } = event.target;

            setValues((current) => ({ ...current, [field]: value }));
            clearError(field as BookingField);
        };

    const handleServiceToggle = (slug: string) => {
        const result = toggleServiceSelection(
            services,
            values.services,
            slug,
            values.vehicleType,
        );

        setValues((current) => ({
            ...current,
            services: result.slugs,
            vehicleType: result.vehicleType,
        }));
        clearError('services');
        clearError('vehicleType');
    };

    const handleSavedVehicleChange = (
        event: ChangeEvent<HTMLSelectElement>,
    ) => {
        const vehicleId = event.target.value;

        if (vehicleId === '') {
            setValues((current) => ({ ...current, vehicleId: '' }));
            clearError('vehicleId');

            return;
        }

        const vehicle = vehicles.find((item) => String(item.id) === vehicleId);

        if (!vehicle) {
            return;
        }

        const resolvedType =
            values.services.length > 0
                ? resolveVehicleType(
                      services,
                      values.services,
                      vehicle.vehicleType,
                  )
                : vehicle.vehicleType;

        setValues((current) => ({
            ...current,
            vehicleId,
            car: vehicle.car,
            vehicleType: resolvedType,
        }));
        clearError('vehicleId');
        clearError('car');
        clearError('vehicleType');
    };

    const handleCarChange = (event: ChangeEvent<HTMLInputElement>) => {
        const car = event.target.value;
        setValues((current) => ({ ...current, car, vehicleId: '' }));
        clearError('car');
        clearError('vehicleId');
    };

    const handleVehicleTypeChange = (event: ChangeEvent<HTMLSelectElement>) => {
        const vehicleType = event.target.value;
        setValues((current) => ({ ...current, vehicleType, vehicleId: '' }));
        clearError('vehicleType');
        clearError('vehicleId');
    };

    const validate = (data: FormValues): FormErrors => {
        const next: FormErrors = {};

        if (data.name.trim().length < 2) {
            next.name = form.errors.name;
        }

        if (!isValidBdMobile(data.phone)) {
            next.phone = form.errors.phone;
        }

        if (data.car.trim().length < 2) {
            next.car = form.errors.car;
        }

        if (data.services.length === 0) {
            next.services = form.errors.service;
        }

        if (!data.vehicleType) {
            next.vehicleType = form.errors.vehicleType;
        }

        if (!data.date || data.date < today) {
            next.date = form.errors.date;
        }

        if (!data.slot) {
            next.slot = form.errors.slot;
        }

        if (data.notes.length > 1500) {
            next.notes = form.errors.notes;
        }

        return next;
    };

    const focusFirstInvalid = (fieldErrors: FormErrors) => {
        const firstInvalid = FIELD_ORDER.find((field) =>
            Boolean(fieldErrors[field]),
        );

        if (!firstInvalid) {
            return;
        }

        const element = document.getElementById(fieldId(firstInvalid));

        window.requestAnimationFrame(() => {
            element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            element?.focus({ preventScroll: true });
        });
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (processing) {
            return;
        }

        const nextErrors = validate(values);

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            focusFirstInvalid(nextErrors);

            return;
        }

        setProcessing(true);

        router.post(
            bookingStore().url,
            {
                name: values.name.trim(),
                phone: values.phone,
                vehicleId: values.vehicleId === '' ? null : values.vehicleId,
                car: values.car.trim(),
                services: values.services,
                vehicleType: values.vehicleType,
                date: values.date,
                slot: values.slot,
                notes: values.notes.trim(),
            },
            {
                preserveScroll: true,
                preserveState: true,
                onError: (serverErrors) => {
                    const raw = serverErrors as Record<string, string>;
                    const fieldErrors: FormErrors = {
                        ...(raw as FormErrors),
                    };
                    const servicesError =
                        raw.services ??
                        raw.service ??
                        Object.entries(raw).find(([key]) =>
                            key.startsWith('services.'),
                        )?.[1];

                    if (servicesError) {
                        fieldErrors.services = servicesError;
                    }

                    setErrors(fieldErrors);
                    focusFirstInvalid(fieldErrors);
                },
                onFinish: () => setProcessing(false),
            },
        );
    };

    const activeServices = values.services
        .map((slug) => services.find((service) => service.slug === slug))
        .filter((service): service is ServiceSummary => Boolean(service));
    const activeService = activeServices[0] ?? null;
    const availableVehicleRows = vehicleRowsForServices(
        services,
        values.services,
    );
    const vehicleOptions = (
        availableVehicleRows.length > 0
            ? availableVehicleRows
            : vehicleIds.map((id) => ({
                  id,
                  label: {
                      bn: detail.vehicleTypes[id] ?? id,
                      en: detail.vehicleTypes[id] ?? id,
                  },
              }))
    ).map((row) => ({ id: row.id, label: row.label[lang] }));
    const selectedVehicleRow =
        availableVehicleRows.find((row) => row.id === values.vehicleType) ??
        activeServices
            .map((service) =>
                service.pricingByVehicle.find(
                    (row) => row.id === values.vehicleType,
                ),
            )
            .find(Boolean);
    const selectedVehicleLabel =
        selectedVehicleRow?.label[lang] ??
        detail.vehicleTypes[values.vehicleType] ??
        values.vehicleType;
    const totalPrice = activeServices.reduce(
        (total, service) =>
            total + servicePriceForVehicle(service, values.vehicleType),
        0,
    );
    const hasErrors = Object.keys(errors).length > 0;

    return (
        <>
            <Head title={newCopy.metaTitle}>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="space-y-5">
                <Link
                    href={bookingsIndex()}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:text-ink"
                >
                    <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                    {copy.bookings.details.back}
                </Link>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="grid gap-6 lg:grid-cols-12"
                >
                    <div className="space-y-6 lg:col-span-8">
                        <ClientCard className="p-5 sm:p-6">
                            <p className="text-brand overline">
                                {newCopy.detailsEyebrow}
                            </p>
                            <h2 className="headline mt-1.5 text-xl text-ink sm:text-2xl">
                                {newCopy.detailsTitle}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                {newCopy.detailsNote}
                            </p>

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="client-booking-name"
                                        className="field-label"
                                    >
                                        {fields.name.label}
                                        <RequiredMark />
                                    </label>
                                    <div className="relative">
                                        <span
                                            className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-muted"
                                            aria-hidden="true"
                                        >
                                            <UserIcon className="h-[18px] w-[18px]" />
                                        </span>
                                        <input
                                            id="client-booking-name"
                                            name="name"
                                            type="text"
                                            value={values.name}
                                            onChange={update('name')}
                                            placeholder={
                                                fields.name.placeholder
                                            }
                                            autoComplete="name"
                                            aria-invalid={Boolean(errors.name)}
                                            aria-describedby={
                                                errors.name
                                                    ? 'client-booking-name-error'
                                                    : undefined
                                            }
                                            className="field pl-11"
                                        />
                                    </div>
                                    <FieldError
                                        id="client-booking-name"
                                        message={errors.name}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="client-booking-phone"
                                        className="field-label"
                                    >
                                        {fields.phone.label}
                                        <RequiredMark />
                                    </label>
                                    <div className="relative">
                                        <span
                                            className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-muted"
                                            aria-hidden="true"
                                        >
                                            <PhoneIcon className="h-[18px] w-[18px]" />
                                        </span>
                                        <input
                                            id="client-booking-phone"
                                            name="phone"
                                            type="tel"
                                            value={values.phone}
                                            onChange={update('phone')}
                                            placeholder={
                                                fields.phone.placeholder
                                            }
                                            autoComplete="tel"
                                            inputMode="tel"
                                            dir="ltr"
                                            aria-invalid={Boolean(errors.phone)}
                                            aria-describedby={
                                                errors.phone
                                                    ? 'client-booking-phone-error'
                                                    : undefined
                                            }
                                            className="field pl-11"
                                        />
                                    </div>
                                    <FieldError
                                        id="client-booking-phone"
                                        message={errors.phone}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label
                                        htmlFor="client-booking-email"
                                        className="field-label"
                                    >
                                        {newCopy.emailLabel}
                                    </label>
                                    <div className="relative">
                                        <span
                                            className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-muted"
                                            aria-hidden="true"
                                        >
                                            <MailIcon className="h-[18px] w-[18px]" />
                                        </span>
                                        <input
                                            id="client-booking-email"
                                            name="email"
                                            type="email"
                                            value={prefill.email}
                                            readOnly
                                            tabIndex={-1}
                                            dir="ltr"
                                            aria-describedby="client-booking-email-hint"
                                            className="field cursor-not-allowed bg-mist/50 pl-11 text-muted"
                                        />
                                    </div>
                                    <p
                                        id="client-booking-email-hint"
                                        className="mt-1.5 text-xs text-muted"
                                    >
                                        {newCopy.emailHint}
                                    </p>
                                </div>
                            </div>
                        </ClientCard>

                        <ClientCard className="p-5 sm:p-6">
                            <p className="text-brand overline">
                                {newCopy.serviceEyebrow}
                            </p>
                            <h2 className="headline mt-1.5 text-xl text-ink sm:text-2xl">
                                {newCopy.serviceTitle}
                            </h2>

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label
                                        htmlFor="client-booking-vehicle-select"
                                        className="field-label"
                                    >
                                        {newCopy.vehicleSelectLabel}
                                    </label>
                                    <select
                                        id="client-booking-vehicle-select"
                                        value={values.vehicleId}
                                        onChange={handleSavedVehicleChange}
                                        aria-invalid={Boolean(errors.vehicleId)}
                                        aria-describedby={
                                            errors.vehicleId
                                                ? 'client-booking-vehicle-select-error'
                                                : 'client-booking-vehicle-select-hint'
                                        }
                                        className="field"
                                    >
                                        <option value="">
                                            {newCopy.vehicleSelectPlaceholder}
                                        </option>
                                        {vehicles.map((vehicle) => (
                                            <option
                                                key={vehicle.id}
                                                value={String(vehicle.id)}
                                            >
                                                {vehicle.registration} —{' '}
                                                {vehicle.car}
                                            </option>
                                        ))}
                                    </select>
                                    <FieldError
                                        id="client-booking-vehicle-select"
                                        message={errors.vehicleId}
                                    />
                                    {vehicles.length === 0 ? (
                                        <p
                                            id="client-booking-vehicle-select-hint"
                                            className="mt-1.5 text-xs leading-relaxed text-muted"
                                        >
                                            {newCopy.vehicleSelectEmpty}{' '}
                                            <Link
                                                href={vehiclesIndex()}
                                                className="font-semibold text-brand underline decoration-brand/40 underline-offset-2 transition-colors hover:text-ink"
                                            >
                                                {newCopy.manageVehicles}
                                            </Link>
                                        </p>
                                    ) : (
                                        <p
                                            id="client-booking-vehicle-select-hint"
                                            className="mt-1.5 text-xs leading-relaxed text-muted"
                                        >
                                            {newCopy.vehicleSelectHint}
                                        </p>
                                    )}
                                </div>

                                <fieldset
                                    id="client-booking-services"
                                    tabIndex={-1}
                                    aria-invalid={Boolean(errors.services)}
                                    aria-describedby={
                                        errors.services
                                            ? 'client-booking-services-error'
                                            : 'client-booking-services-hint'
                                    }
                                    className="sm:col-span-2"
                                >
                                    <legend className="field-label">
                                        {fields.service.label}
                                        <RequiredMark />
                                    </legend>
                                    <p
                                        id="client-booking-services-hint"
                                        className="mt-1 text-xs leading-relaxed text-muted"
                                    >
                                        {newCopy.servicesHint}
                                    </p>
                                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                                        {services.map((service) => {
                                            const checked =
                                                values.services.includes(
                                                    service.slug,
                                                );

                                            return (
                                                <label
                                                    key={service.slug}
                                                    className={`flex items-start gap-3 border p-3 transition-colors ${
                                                        checked
                                                            ? 'cursor-pointer border-brand bg-brand-soft/50'
                                                            : 'cursor-pointer border-line bg-white hover:border-brand/60'
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        name="services"
                                                        value={service.slug}
                                                        checked={checked}
                                                        onChange={() =>
                                                            handleServiceToggle(
                                                                service.slug,
                                                            )
                                                        }
                                                        className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
                                                    />
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block text-sm font-semibold text-ink">
                                                            {
                                                                service.title[
                                                                    lang
                                                                ]
                                                            }
                                                        </span>
                                                        <span className="mt-1 block text-xs text-muted">
                                                            {
                                                                service
                                                                    .category[
                                                                    lang
                                                                ]
                                                            }{' '}
                                                            ·{' '}
                                                            {
                                                                service
                                                                    .estimatedTime[
                                                                    lang
                                                                ]
                                                            }
                                                        </span>
                                                        <span className="mt-1 block text-sm font-semibold text-ink tabular-nums">
                                                            {formatTaka(
                                                                servicePriceForVehicle(
                                                                    service,
                                                                    values.vehicleType,
                                                                ),
                                                                lang,
                                                            )}
                                                        </span>
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                    <FieldError
                                        id="client-booking-services"
                                        message={errors.services}
                                    />
                                </fieldset>

                                <div>
                                    <label
                                        htmlFor="client-booking-vehicle"
                                        className="field-label"
                                    >
                                        {form.vehicleLabel}
                                        <RequiredMark />
                                    </label>
                                    <select
                                        id="client-booking-vehicle"
                                        name="vehicleType"
                                        value={values.vehicleType}
                                        onChange={handleVehicleTypeChange}
                                        aria-invalid={Boolean(
                                            errors.vehicleType,
                                        )}
                                        aria-describedby={
                                            errors.vehicleType
                                                ? 'client-booking-vehicle-error'
                                                : undefined
                                        }
                                        className="field"
                                    >
                                        {vehicleOptions.map((option) => (
                                            <option
                                                key={option.id}
                                                value={option.id}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                    <FieldError
                                        id="client-booking-vehicle"
                                        message={errors.vehicleType}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="client-booking-car"
                                        className="field-label"
                                    >
                                        {fields.car.label}
                                        <RequiredMark />
                                    </label>
                                    <input
                                        id="client-booking-car"
                                        name="car"
                                        type="text"
                                        value={values.car}
                                        onChange={handleCarChange}
                                        placeholder={fields.car.placeholder}
                                        autoComplete="off"
                                        aria-invalid={Boolean(errors.car)}
                                        aria-describedby={
                                            errors.car
                                                ? 'client-booking-car-error'
                                                : undefined
                                        }
                                        className="field"
                                    />
                                    <FieldError
                                        id="client-booking-car"
                                        message={errors.car}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="client-booking-date"
                                        className="field-label"
                                    >
                                        {fields.date.label}
                                        <RequiredMark />
                                    </label>
                                    <input
                                        id="client-booking-date"
                                        name="date"
                                        type="date"
                                        min={today}
                                        value={values.date}
                                        onChange={update('date')}
                                        aria-invalid={Boolean(errors.date)}
                                        aria-describedby={
                                            errors.date
                                                ? 'client-booking-date-error'
                                                : undefined
                                        }
                                        className="field"
                                    />
                                    <FieldError
                                        id="client-booking-date"
                                        message={errors.date}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="client-booking-slot"
                                        className="field-label"
                                    >
                                        {fields.slot.label}
                                        <RequiredMark />
                                    </label>
                                    <select
                                        id="client-booking-slot"
                                        name="slot"
                                        value={values.slot}
                                        onChange={update('slot')}
                                        aria-invalid={Boolean(errors.slot)}
                                        aria-describedby={
                                            errors.slot
                                                ? 'client-booking-slot-error'
                                                : undefined
                                        }
                                        className="field"
                                    >
                                        <option value="">
                                            {fields.slot.placeholder}
                                        </option>
                                        {fields.slot.options.map((slot) => (
                                            <option key={slot} value={slot}>
                                                {slot}
                                            </option>
                                        ))}
                                    </select>
                                    <FieldError
                                        id="client-booking-slot"
                                        message={errors.slot}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label
                                        htmlFor="client-booking-notes"
                                        className="field-label"
                                    >
                                        {fields.notes.label}{' '}
                                        <span className="font-normal text-muted">
                                            ({fields.notes.optional})
                                        </span>
                                    </label>
                                    <textarea
                                        id="client-booking-notes"
                                        name="notes"
                                        rows={4}
                                        value={values.notes}
                                        onChange={update('notes')}
                                        placeholder={fields.notes.placeholder}
                                        aria-invalid={Boolean(errors.notes)}
                                        aria-describedby={
                                            errors.notes
                                                ? 'client-booking-notes-error'
                                                : undefined
                                        }
                                        className="field resize-y"
                                    />
                                    <FieldError
                                        id="client-booking-notes"
                                        message={errors.notes}
                                    />
                                </div>
                            </div>

                            {hasErrors ? (
                                <div
                                    role="alert"
                                    className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                >
                                    {newCopy.fixErrors}
                                </div>
                            ) : null}

                            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    aria-busy={processing}
                                    className="btn btn-primary group h-12"
                                >
                                    {processing ? (
                                        <>
                                            <span
                                                className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white motion-reduce:animate-none"
                                                aria-hidden="true"
                                            />
                                            {newCopy.submitting}
                                        </>
                                    ) : (
                                        <>
                                            {newCopy.submit}
                                            <ArrowRightIcon
                                                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                                aria-hidden="true"
                                            />
                                        </>
                                    )}
                                </button>
                                <Link
                                    href={bookingsIndex()}
                                    className="btn h-12 border border-line bg-white px-6 text-ink hover:border-brand hover:text-brand"
                                >
                                    {newCopy.cancel}
                                </Link>
                            </div>
                        </ClientCard>
                    </div>

                    <aside className="lg:col-span-4">
                        <ClientCard className="p-5 sm:p-6 lg:sticky lg:top-24">
                            <p className="text-brand overline">
                                {newCopy.summaryEyebrow}
                            </p>
                            <h2 className="headline mt-1.5 text-xl text-ink sm:text-2xl">
                                {newCopy.summaryTitle}
                            </h2>

                            {activeServices.length > 0 && activeService ? (
                                <>
                                    <figure className="mt-4 overflow-hidden rounded-lg border border-line bg-mist">
                                        <img
                                            src={activeService.bannerImage}
                                            alt={activeService.bannerAlt[lang]}
                                            className="aspect-[16/9] w-full object-cover"
                                        />
                                    </figure>

                                    <ul className="mt-4 divide-y divide-line border-y border-line">
                                        {activeServices.map((service) => (
                                            <li
                                                key={service.slug}
                                                className="flex items-start justify-between gap-3 py-3"
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-ink">
                                                        {service.title[lang]}
                                                    </p>
                                                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
                                                        <ClockIcon
                                                            className="h-3.5 w-3.5 text-brand"
                                                            aria-hidden="true"
                                                        />
                                                        {
                                                            service
                                                                .estimatedTime[
                                                                lang
                                                            ]
                                                        }
                                                    </p>
                                                </div>
                                                <span className="shrink-0 text-sm font-semibold text-ink tabular-nums">
                                                    {formatTaka(
                                                        servicePriceForVehicle(
                                                            service,
                                                            values.vehicleType,
                                                        ),
                                                        lang,
                                                    )}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>

                                    <dl className="mt-4 divide-y divide-line border-b border-line">
                                        <div className="flex items-center justify-between gap-4 py-3">
                                            <dt className="text-sm text-muted">
                                                {form.totalLabel}
                                            </dt>
                                            <dd className="headline text-xl text-ink tabular-nums">
                                                {formatTaka(totalPrice, lang)}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between gap-4 py-3">
                                            <dt className="text-sm text-muted">
                                                {form.vehicleLabel}
                                            </dt>
                                            <dd className="text-sm font-medium text-ink">
                                                {selectedVehicleLabel}
                                            </dd>
                                        </div>
                                    </dl>
                                </>
                            ) : (
                                <div className="mt-4 border border-dashed border-line bg-mist/40 px-4 py-6 text-center">
                                    <span className="mx-auto flex h-10 w-10 items-center justify-center border border-line bg-white text-brand">
                                        <WrenchIcon
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <p className="headline mt-3 text-base text-ink">
                                        {form.noServiceTitle}
                                    </p>
                                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                                        {form.noServiceText}
                                    </p>
                                </div>
                            )}

                            <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
                                {newCopy.contactNote}
                            </p>
                        </ClientCard>
                    </aside>
                </form>
            </div>
        </>
    );
}

CreateBooking.layout = (page: ReactNode) => (
    <ClientLayout active="book">{page}</ClientLayout>
);

export default CreateBooking;
