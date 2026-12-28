import { Head, Link, router } from '@inertiajs/react';
import {
    useMemo,
    useState,
    type ChangeEvent,
    type FormEvent,
    type ReactNode,
} from 'react';
import { PageHero } from '@/components/PageHero';
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    CheckIcon,
    ChevronDownIcon,
    ClockIcon,
    MailIcon,
    PhoneIcon,
    ShieldIcon,
} from '@/components/icons';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { bookingCopy, serviceDetailCopy } from '@/lib/serviceDetailCopy';
import {
    vehicleIds,
    type ServiceSummary,
    type VehicleId,
} from '@/lib/serviceTypes';
import { services as servicesRoute } from '@/routes';
import { store as bookingStore } from '@/routes/booking';

type BookingPageProps = {
    services: ServiceSummary[];
    selectedService: string;
    selectedVehicle: VehicleId;
};

type FormValues = {
    name: string;
    phone: string;
    car: string;
    registration: string;
    service: string;
    vehicleType: VehicleId;
    date: string;
    slot: string;
    notes: string;
};

const SLOT_KEYS = ['morning', 'afternoon', 'evening', 'anytime'] as const;

type BookingField =
    | 'name'
    | 'phone'
    | 'car'
    | 'service'
    | 'vehicleType'
    | 'date'
    | 'slot'
    | 'notes';

type FormErrors = Partial<Record<BookingField, string>>;

const BOOKING_FIELD_ORDER: BookingField[] = [
    'name',
    'phone',
    'car',
    'service',
    'vehicleType',
    'date',
    'slot',
    'notes',
];

function bookingFieldId(field: BookingField): string {
    return field === 'vehicleType' ? 'booking-vehicle' : `booking-${field}`;
}

type Submitted = FormValues & { ref: string; jobCardId: string };

const banglaDigits = '০১২৩৪৫৬৭৮৯';

function normalisePhone(value: string): string {
    return value
        .replace(/[০-৯]/g, (digit) => String(banglaDigits.indexOf(digit)))
        .replace(/\D/g, '');
}

function isValidBdMobile(value: string): boolean {
    const digits = normalisePhone(value);
    const local = digits.startsWith('880') ? `0${digits.slice(3)}` : digits;

    return /^01[3-9]\d{8}$/.test(local);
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

function Booking({
    services,
    selectedService,
    selectedVehicle,
}: BookingPageProps) {
    const { lang, copy } = useLanguage();
    const scopeRef = useReveal<HTMLDivElement>();
    const t = bookingCopy[lang];
    const detail = serviceDetailCopy[lang];
    const emailText = copy.contactPage.emailText;
    const fields = t.fields;

    const initialService = services.some(
        (service) => service.slug === selectedService,
    )
        ? selectedService
        : '';

    const [values, setValues] = useState<FormValues>(() => ({
        name: '',
        phone: '',
        car: '',
        registration: '',
        service: initialService,
        vehicleType: selectedVehicle,
        date: '',
        slot: '',
        notes: '',
    }));
    const [errors, setErrors] = useState<FormErrors>({});
    const [processing, setProcessing] = useState(false);
    const [submitted, setSubmitted] = useState<Submitted | null>(null);

    const today = useMemo(() => {
        const now = new Date();

        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }, []);

    const update =
        (field: keyof FormValues) =>
        (
            event: ChangeEvent<
                HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >,
        ) => {
            const { value } = event.target;
            setValues((current) => ({ ...current, [field]: value }));
            setErrors((current) => {
                if (!current[field as keyof FormErrors]) {
                    return current;
                }

                const next = { ...current };
                delete next[field as keyof FormErrors];

                return next;
            });
        };

    const handleServiceChange = (event: ChangeEvent<HTMLSelectElement>) => {
        const serviceSlug = event.target.value;
        const nextService = services.find(
            (service) => service.slug === serviceSlug,
        );
        const rows = nextService?.pricingByVehicle ?? [];
        const nextVehicle = rows.some((row) => row.id === values.vehicleType)
            ? values.vehicleType
            : (rows[0]?.id ?? values.vehicleType);

        setValues((current) => ({
            ...current,
            service: serviceSlug,
            vehicleType: nextVehicle,
        }));
        setErrors((current) => {
            if (!current.service) {
                return current;
            }

            const next = { ...current };
            delete next.service;

            return next;
        });
    };

    const validate = (data: FormValues): FormErrors => {
        const next: FormErrors = {};

        if (data.name.trim().length < 2) {
            next.name = t.errors.name;
        }

        if (!isValidBdMobile(data.phone)) {
            next.phone = t.errors.phone;
        }

        if (data.car.trim().length < 2) {
            next.car = t.errors.car;
        }

        if (!data.service) {
            next.service = t.errors.service;
        }

        if (!data.vehicleType) {
            next.vehicleType = t.errors.vehicleType;
        }

        if (!data.date) {
            next.date = t.errors.date;
        }

        if (!data.slot) {
            next.slot = t.errors.slot;
        }

        if (data.notes.length > 1500) {
            next.notes = t.errors.notes;
        }

        return next;
    };

    const focusFirstInvalid = (fieldErrors: FormErrors) => {
        const firstInvalid = BOOKING_FIELD_ORDER.find((field) =>
            Boolean(fieldErrors[field]),
        );

        if (!firstInvalid) {
            return;
        }

        window.requestAnimationFrame(() => {
            const element = document.getElementById(
                bookingFieldId(firstInvalid),
            );

            element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            element?.focus({ preventScroll: true });
        });
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const nextErrors = validate(values);

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            focusFirstInvalid(nextErrors);

            return;
        }

        if (processing) {
            return;
        }

        setProcessing(true);

        router.post(
            bookingStore().url,
            {
                name: values.name.trim(),
                phone: values.phone,
                car: values.car.trim(),
                registration: values.registration.trim() || null,
                service: values.service,
                vehicleType: values.vehicleType,
                date: values.date,
                slot: values.slot,
                slotKey:
                    SLOT_KEYS[fields.slot.options.indexOf(values.slot)] ?? null,
                notes: values.notes,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: (page) => {
                    const flash = (
                        page.props as {
                            flash?: {
                                booking?: {
                                    reference?: string;
                                    jobCardId?: string | null;
                                    name?: string;
                                    phone?: string;
                                    car?: string;
                                    service?: string;
                                    vehicleType?: VehicleId;
                                    date?: string;
                                    slot?: string;
                                    notes?: string | null;
                                };
                            };
                        }
                    ).flash?.booking;

                    if (flash?.reference) {
                        setSubmitted({
                            name: flash.name ?? values.name.trim(),
                            phone: flash.phone ?? values.phone,
                            car: flash.car ?? values.car.trim(),
                            registration: values.registration.trim(),
                            service: flash.service ?? values.service,
                            vehicleType:
                                flash.vehicleType ?? values.vehicleType,
                            date: flash.date ?? values.date,
                            slot: flash.slot ?? values.slot,
                            notes: flash.notes ?? values.notes,
                            ref: flash.reference,
                            jobCardId: flash.jobCardId ?? '',
                        });
                    }
                },
                onError: (serverErrors) => {
                    const fieldErrors = serverErrors as FormErrors;

                    setErrors(fieldErrors);
                    focusFirstInvalid(fieldErrors);
                },
                onFinish: () => setProcessing(false),
            },
        );
    };

    const resetForm = () => {
        setValues({
            name: '',
            phone: '',
            car: '',
            registration: '',
            service: initialService,
            vehicleType: selectedVehicle,
            date: '',
            slot: '',
            notes: '',
        });
        setErrors({});
        setSubmitted(null);
    };

    const formatDate = (value: string) => {
        const parsed = new Date(`${value}T00:00:00`);

        if (Number.isNaN(parsed.getTime())) {
            return value;
        }

        return parsed.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const activeService =
        services.find((service) => service.slug === values.service) ?? null;
    const activeVehicleRow =
        activeService?.pricingByVehicle.find(
            (row) => row.id === values.vehicleType,
        ) ?? null;
    const activePrice = activeService
        ? (activeVehicleRow?.price ?? activeService.priceFrom)
        : null;
    const vehicleOptions = (
        activeService?.pricingByVehicle?.length
            ? activeService.pricingByVehicle
            : vehicleIds.map((id) => ({
                  id,
                  label: {
                      bn: detail.vehicleTypes[id] ?? id,
                      en: detail.vehicleTypes[id] ?? id,
                  },
              }))
    ).map((row) => ({ id: row.id, label: row.label[lang] }));

    const submittedService = submitted
        ? services.find((service) => service.slug === submitted.service)
        : null;
    const submittedVehicleLabel = submitted
        ? (submittedService?.pricingByVehicle.find(
              (row) => row.id === submitted.vehicleType,
          )?.label[lang] ??
          detail.vehicleTypes[submitted.vehicleType] ??
          submitted.vehicleType)
        : '';

    const successText = submitted
        ? t.successText
              .replace('{name}', submitted.name.split(' ')[0] ?? submitted.name)
              .replace('{phone}', submitted.phone)
        : '';

    return (
        <div ref={scopeRef}>
            <Head title={t.metaTitle}>
                <meta name="description" content={t.text} />
            </Head>

            <PageHero
                eyebrow={t.eyebrow}
                title={t.title}
                description={t.text}
            />

            <section className="py-12 sm:py-16 lg:py-20">
                <div className="shell grid gap-8 lg:grid-cols-12 lg:gap-10">
                    {/* Summary */}
                    <aside className="lg:col-span-5" data-reveal>
                        <div className="border border-t-4 border-line border-t-brand bg-white p-6 sm:p-8 lg:sticky lg:top-[104px]">
                            <p className="text-brand overline">
                                {t.summaryEyebrow}
                            </p>

                            {activeService ? (
                                <>
                                    <figure className="mt-5 overflow-hidden rounded-xl border border-line bg-mist">
                                        <img
                                            src={activeService.bannerImage}
                                            alt={activeService.bannerAlt[lang]}
                                            width={1200}
                                            height={900}
                                            className="aspect-[16/9] h-full w-full object-cover"
                                        />
                                    </figure>
                                    <p className="mt-5 text-muted overline">
                                        {activeService.category[lang]}
                                    </p>
                                    <h2 className="headline mt-2 text-xl text-ink sm:text-2xl">
                                        {activeService.title[lang]}
                                    </h2>

                                    <dl className="mt-5 grid grid-cols-2 gap-5 border-y border-line py-4">
                                        <div>
                                            <dt className="text-xs text-muted">
                                                {t.priceLabel}
                                            </dt>
                                            <dd className="headline mt-1 text-2xl text-ink tabular-nums">
                                                {formatTaka(
                                                    activePrice ??
                                                        activeService.priceFrom,
                                                    lang,
                                                )}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-muted">
                                                {t.durationLabel}
                                            </dt>
                                            <dd className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-ink">
                                                <ClockIcon
                                                    className="h-4 w-4 text-brand"
                                                    aria-hidden="true"
                                                />
                                                {
                                                    activeService.estimatedTime[
                                                        lang
                                                    ]
                                                }
                                            </dd>
                                        </div>
                                        <div className="col-span-2">
                                            <dt className="text-xs text-muted">
                                                {t.vehicleLabel}
                                            </dt>
                                            <dd className="mt-1.5 inline-flex border border-line bg-mist/60 px-3 py-1.5 text-sm font-medium text-ink">
                                                {activeVehicleRow?.label[
                                                    lang
                                                ] ??
                                                    detail.vehicleTypes[
                                                        values.vehicleType
                                                    ] ??
                                                    values.vehicleType}
                                            </dd>
                                        </div>
                                    </dl>
                                </>
                            ) : (
                                <>
                                    <h2 className="headline mt-4 text-xl text-ink sm:text-2xl">
                                        {t.noServiceTitle}
                                    </h2>
                                    <p className="mt-3 text-[15px] leading-relaxed text-muted">
                                        {t.noServiceText}
                                    </p>
                                    <p className="mt-4 text-xs text-muted">
                                        {t.chooseServiceNote}
                                    </p>
                                </>
                            )}

                            <div className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
                                <a
                                    href={`tel:${copy.topbar.phoneHref}`}
                                    className="flex items-center gap-2.5 font-medium text-ink transition-colors hover:text-brand"
                                >
                                    <PhoneIcon
                                        className="h-4 w-4 text-brand"
                                        aria-hidden="true"
                                    />
                                    <span dir="ltr">{copy.topbar.phone}</span>
                                </a>
                                <a
                                    href={`mailto:${emailText}`}
                                    className="flex items-center gap-2.5 text-muted transition-colors hover:text-brand"
                                >
                                    <MailIcon
                                        className="h-4 w-4 text-brand"
                                        aria-hidden="true"
                                    />
                                    <span dir="ltr">{emailText}</span>
                                </a>
                                <Link
                                    href={servicesRoute()}
                                    className="inline-flex items-center gap-2 font-semibold text-brand transition-colors hover:text-ink"
                                >
                                    {t.viewServices}
                                    <ArrowUpRightIcon
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>
                        </div>
                    </aside>

                    {/* Form */}
                    <div
                        className="lg:col-span-7"
                        data-reveal
                        data-reveal-delay="0.08"
                    >
                        <div className="border border-t-4 border-line border-t-brand bg-white p-6 shadow-[0_30px_70px_-45px_rgba(14,16,19,0.45)] sm:p-8 lg:p-10">
                            {submitted ? (
                                <div aria-live="polite">
                                    <span className="flex h-14 w-14 items-center justify-center bg-brand text-white">
                                        <CheckIcon
                                            className="h-7 w-7"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <h2 className="headline mt-6 text-2xl text-ink sm:text-3xl">
                                        {t.successTitle}
                                    </h2>
                                    <p className="mt-3 text-[15px] leading-relaxed text-muted">
                                        {successText}
                                    </p>

                                    <dl className="mt-7 grid gap-5 border-y border-line py-6 sm:grid-cols-2">
                                        <div>
                                            <dt className="text-muted overline">
                                                {t.successRef}
                                            </dt>
                                            <dd className="mt-1 font-en text-lg text-brand">
                                                {submitted.ref}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted overline">
                                                {t.successJobCard}
                                            </dt>
                                            <dd className="mt-1 font-en text-lg font-semibold text-ink">
                                                {submitted.jobCardId || '—'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted overline">
                                                {t.successPhone}
                                            </dt>
                                            <dd
                                                className="mt-1 text-[15px] font-semibold text-ink"
                                                dir="ltr"
                                            >
                                                {submitted.phone}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted overline">
                                                {t.successService}
                                            </dt>
                                            <dd className="mt-1 text-[15px] font-semibold text-ink">
                                                {submittedService
                                                    ? submittedService.title[
                                                          lang
                                                      ]
                                                    : fields.service.other}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted overline">
                                                {t.successVehicle}
                                            </dt>
                                            <dd className="mt-1 text-[15px] font-semibold text-ink">
                                                {submittedVehicleLabel}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted overline">
                                                {t.successName}
                                            </dt>
                                            <dd className="mt-1 text-[15px] font-semibold text-ink">
                                                {submitted.name}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted overline">
                                                {t.successSchedule}
                                            </dt>
                                            <dd className="mt-1 text-[15px] font-semibold text-ink">
                                                {formatDate(submitted.date)} ·{' '}
                                                {submitted.slot}
                                            </dd>
                                        </div>
                                    </dl>

                                    <div className="mt-8 flex flex-wrap gap-3">
                                        {submitted.jobCardId ? (
                                            <Link
                                                href={`/track-service?jc=${encodeURIComponent(submitted.jobCardId)}&c=${encodeURIComponent(submitted.phone)}`}
                                                className="btn btn-primary group w-full sm:w-auto"
                                            >
                                                {t.successTrack}
                                                <ArrowRightIcon
                                                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        ) : null}
                                        <button
                                            type="button"
                                            onClick={resetForm}
                                            className="btn btn-dark group w-full sm:w-auto"
                                        >
                                            {t.another}
                                            <ArrowRightIcon
                                                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <h2 className="headline text-2xl text-ink sm:text-3xl">
                                        {t.formTitle}
                                    </h2>
                                    <p className="mt-2 text-[15px] leading-relaxed text-muted">
                                        {t.formText}
                                    </p>

                                    <form
                                        onSubmit={handleSubmit}
                                        noValidate
                                        className="mt-8 grid gap-5 sm:grid-cols-2"
                                    >
                                        <div>
                                            <label
                                                htmlFor="booking-name"
                                                className="field-label"
                                            >
                                                {fields.name.label}
                                            </label>
                                            <input
                                                id="booking-name"
                                                name="name"
                                                type="text"
                                                autoComplete="name"
                                                value={values.name}
                                                onChange={update('name')}
                                                placeholder={
                                                    fields.name.placeholder
                                                }
                                                aria-invalid={Boolean(
                                                    errors.name,
                                                )}
                                                aria-describedby={
                                                    errors.name
                                                        ? 'booking-name-error'
                                                        : undefined
                                                }
                                                className="field"
                                            />
                                            <FieldError
                                                id="booking-name"
                                                message={errors.name}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="booking-phone"
                                                className="field-label"
                                            >
                                                {fields.phone.label}
                                            </label>
                                            <input
                                                id="booking-phone"
                                                name="phone"
                                                type="tel"
                                                inputMode="tel"
                                                autoComplete="tel"
                                                dir="ltr"
                                                value={values.phone}
                                                onChange={update('phone')}
                                                placeholder={
                                                    fields.phone.placeholder
                                                }
                                                aria-invalid={Boolean(
                                                    errors.phone,
                                                )}
                                                aria-describedby={
                                                    errors.phone
                                                        ? 'booking-phone-error'
                                                        : undefined
                                                }
                                                className="field"
                                            />
                                            <FieldError
                                                id="booking-phone"
                                                message={errors.phone}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="booking-car"
                                                className="field-label"
                                            >
                                                {fields.car.label}
                                            </label>
                                            <input
                                                id="booking-car"
                                                name="car"
                                                type="text"
                                                value={values.car}
                                                onChange={update('car')}
                                                placeholder={
                                                    fields.car.placeholder
                                                }
                                                aria-invalid={Boolean(
                                                    errors.car,
                                                )}
                                                aria-describedby={
                                                    errors.car
                                                        ? 'booking-car-error'
                                                        : undefined
                                                }
                                                className="field"
                                            />
                                            <FieldError
                                                id="booking-car"
                                                message={errors.car}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="booking-registration"
                                                className="field-label"
                                            >
                                                {fields.registration.label}{' '}
                                                <span className="font-normal text-muted/70">
                                                    (
                                                    {
                                                        fields.registration
                                                            .optional
                                                    }
                                                    )
                                                </span>
                                            </label>
                                            <input
                                                id="booking-registration"
                                                name="registration"
                                                type="text"
                                                value={values.registration}
                                                onChange={update(
                                                    'registration',
                                                )}
                                                placeholder={
                                                    fields.registration
                                                        .placeholder
                                                }
                                                className="field uppercase"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="booking-service"
                                                className="field-label"
                                            >
                                                {t.serviceLabel}
                                            </label>
                                            <div className="relative">
                                                <select
                                                    id="booking-service"
                                                    name="service"
                                                    value={values.service}
                                                    onChange={
                                                        handleServiceChange
                                                    }
                                                    aria-invalid={Boolean(
                                                        errors.service,
                                                    )}
                                                    aria-describedby={
                                                        errors.service
                                                            ? 'booking-service-error'
                                                            : undefined
                                                    }
                                                    className={`field appearance-none pr-10 ${
                                                        values.service
                                                            ? ''
                                                            : 'text-muted/70'
                                                    }`}
                                                >
                                                    <option value="" disabled>
                                                        {
                                                            fields.service
                                                                .placeholder
                                                        }
                                                    </option>
                                                    {services.map((service) => (
                                                        <option
                                                            key={service.slug}
                                                            value={service.slug}
                                                        >
                                                            {
                                                                service.title[
                                                                    lang
                                                                ]
                                                            }
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDownIcon
                                                    className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <FieldError
                                                id="booking-service"
                                                message={errors.service}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="booking-vehicle"
                                                className="field-label"
                                            >
                                                {t.vehicleLabel}
                                            </label>
                                            <div className="relative">
                                                <select
                                                    id="booking-vehicle"
                                                    name="vehicle_type"
                                                    value={values.vehicleType}
                                                    onChange={update(
                                                        'vehicleType',
                                                    )}
                                                    aria-invalid={Boolean(
                                                        errors.vehicleType,
                                                    )}
                                                    aria-describedby={
                                                        errors.vehicleType
                                                            ? 'booking-vehicle-error'
                                                            : undefined
                                                    }
                                                    className="field appearance-none pr-10"
                                                >
                                                    {vehicleOptions.map(
                                                        (option) => (
                                                            <option
                                                                key={option.id}
                                                                value={
                                                                    option.id
                                                                }
                                                            >
                                                                {option.label}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                                <ChevronDownIcon
                                                    className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <FieldError
                                                id="booking-vehicle"
                                                message={errors.vehicleType}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="booking-date"
                                                className="field-label"
                                            >
                                                {fields.date.label}
                                            </label>
                                            <input
                                                id="booking-date"
                                                name="date"
                                                type="date"
                                                min={today}
                                                value={values.date}
                                                onChange={update('date')}
                                                aria-invalid={Boolean(
                                                    errors.date,
                                                )}
                                                aria-describedby={
                                                    errors.date
                                                        ? 'booking-date-error'
                                                        : undefined
                                                }
                                                className="field"
                                            />
                                            <FieldError
                                                id="booking-date"
                                                message={errors.date}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="booking-slot"
                                                className="field-label"
                                            >
                                                {fields.slot.label}
                                            </label>
                                            <div className="relative">
                                                <select
                                                    id="booking-slot"
                                                    name="slot"
                                                    value={values.slot}
                                                    onChange={update('slot')}
                                                    aria-invalid={Boolean(
                                                        errors.slot,
                                                    )}
                                                    aria-describedby={
                                                        errors.slot
                                                            ? 'booking-slot-error'
                                                            : undefined
                                                    }
                                                    className={`field appearance-none pr-10 ${
                                                        values.slot
                                                            ? ''
                                                            : 'text-muted/70'
                                                    }`}
                                                >
                                                    <option value="" disabled>
                                                        {
                                                            fields.slot
                                                                .placeholder
                                                        }
                                                    </option>
                                                    {fields.slot.options.map(
                                                        (option) => (
                                                            <option
                                                                key={option}
                                                                value={option}
                                                            >
                                                                {option}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                                <ChevronDownIcon
                                                    className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <FieldError
                                                id="booking-slot"
                                                message={errors.slot}
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label
                                                htmlFor="booking-notes"
                                                className="field-label"
                                            >
                                                {fields.notes.label}{' '}
                                                <span className="font-normal text-muted/70">
                                                    ({fields.notes.optional})
                                                </span>
                                            </label>
                                            <textarea
                                                id="booking-notes"
                                                name="notes"
                                                rows={4}
                                                value={values.notes}
                                                onChange={update('notes')}
                                                placeholder={
                                                    fields.notes.placeholder
                                                }
                                                aria-invalid={Boolean(
                                                    errors.notes,
                                                )}
                                                aria-describedby={
                                                    errors.notes
                                                        ? 'booking-notes-error'
                                                        : undefined
                                                }
                                                className="field min-h-28 resize-y"
                                            />
                                            <FieldError
                                                id="booking-notes"
                                                message={errors.notes}
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            {Object.keys(errors).length > 0 ? (
                                                <p
                                                    role="alert"
                                                    className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                                                >
                                                    {t.fixErrors}
                                                </p>
                                            ) : null}
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                aria-busy={processing}
                                                className="btn btn-primary group w-full sm:w-auto"
                                            >
                                                {t.submit}
                                                <ArrowRightIcon
                                                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                                                    aria-hidden="true"
                                                />
                                            </button>
                                            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
                                                <ShieldIcon
                                                    className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                                                    aria-hidden="true"
                                                />
                                                {t.privacy}
                                            </p>
                                        </div>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

Booking.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default Booking;
