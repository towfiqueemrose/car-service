import { Head, router } from '@inertiajs/react';
import {
    useMemo,
    useState,
    type ChangeEvent,
    type FormEvent,
    type ReactNode,
} from 'react';
import { CTABand } from '@/components/CTABand';
import { PageHero } from '@/components/PageHero';
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    CheckIcon,
    ChevronDownIcon,
    ClockIcon,
    MailIcon,
    PhoneIcon,
    PinIcon,
    ShieldIcon,
} from '@/components/icons';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { useLanguage } from '@/lib/i18n';
import { isValidBdMobile, normalisePhone } from '@/lib/validation';
import { store as contactStore } from '@/routes/contact';

type FormValues = {
    name: string;
    phone: string;
    car: string;
    service: string;
    date: string;
    slot: string;
    notes: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;
type Submitted = FormValues & { ref: string };

const emptyForm: FormValues = {
    name: '',
    phone: '',
    car: '',
    service: '',
    date: '',
    slot: '',
    notes: '',
};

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

function Contact() {
    const { copy, lang } = useLanguage();
    const scopeRef = useReveal<HTMLDivElement>();
    const [values, setValues] = useState<FormValues>(emptyForm);
    const [errors, setErrors] = useState<FormErrors>({});
    const [processing, setProcessing] = useState(false);
    const [submitted, setSubmitted] = useState<Submitted | null>(null);

    const today = useMemo(() => {
        const now = new Date();

        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }, []);

    const fields = copy.contactPage.fields;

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
                if (!current[field]) {
                    return current;
                }

                const next = { ...current };
                delete next[field];

                return next;
            });
        };

    const validate = (data: FormValues): FormErrors => {
        const next: FormErrors = {};

        if (data.name.trim().length < 2) {
            next.name = copy.contactPage.errors.name;
        }

        if (!isValidBdMobile(data.phone)) {
            next.phone = copy.contactPage.errors.phone;
        }

        if (data.car.trim().length < 2) {
            next.car = copy.contactPage.errors.car;
        }

        if (!data.service) {
            next.service = copy.contactPage.errors.service;
        }

        if (!data.date) {
            next.date = copy.contactPage.errors.date;
        }

        if (!data.slot) {
            next.slot = copy.contactPage.errors.slot;
        }

        return next;
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const nextErrors = validate(values);

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            const firstInvalid = (
                ['name', 'phone', 'car', 'service', 'date', 'slot'] as const
            ).find((field) => nextErrors[field]);

            if (firstInvalid) {
                window.requestAnimationFrame(() =>
                    document.getElementById(firstInvalid)?.focus(),
                );
            }

            return;
        }

        if (processing) {
            return;
        }

        setProcessing(true);

        router.post(
            contactStore().url,
            {
                name: values.name.trim(),
                phone: values.phone,
                car: values.car.trim(),
                service: values.service,
                date: values.date,
                slot: values.slot,
                notes: values.notes,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: (page) => {
                    const flash = (
                        page.props as {
                            flash?: {
                                contact?: {
                                    reference?: string;
                                    name?: string;
                                    phone?: string;
                                    car?: string;
                                    service?: string;
                                    date?: string;
                                    slot?: string;
                                    notes?: string | null;
                                };
                            };
                        }
                    ).flash?.contact;

                    if (flash?.reference) {
                        setSubmitted({
                            name: flash.name ?? values.name.trim(),
                            phone: flash.phone ?? values.phone,
                            car: flash.car ?? values.car.trim(),
                            service: flash.service ?? values.service,
                            date: flash.date ?? values.date,
                            slot: flash.slot ?? values.slot,
                            notes: flash.notes ?? values.notes,
                            ref: flash.reference,
                        });
                    }
                },
                onError: (serverErrors) => {
                    setErrors(serverErrors as FormErrors);
                    const firstInvalid = (
                        [
                            'name',
                            'phone',
                            'car',
                            'service',
                            'date',
                            'slot',
                        ] as const
                    ).find((field) => Boolean(serverErrors[field]));

                    if (firstInvalid) {
                        window.requestAnimationFrame(() =>
                            document.getElementById(firstInvalid)?.focus(),
                        );
                    }
                },
                onFinish: () => setProcessing(false),
            },
        );
    };

    const resetForm = () => {
        setValues(emptyForm);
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

    const successText = submitted
        ? copy.contactPage.successText
              .replace('{name}', submitted.name.split(' ')[0])
              .replace('{phone}', submitted.phone)
        : '';

    const submittedService = submitted
        ? (copy.services.find((service) => service.id === submitted.service)
              ?.title ?? fields.service.other)
        : '';

    const infoCards = [
        {
            Icon: PhoneIcon,
            title: copy.contactPage.callTitle,
            text: copy.contactPage.callText,
            href: `tel:${copy.topbar.phoneHref}`,
            ltr: true,
            pre: false,
        },
        {
            Icon: MailIcon,
            title: copy.contactPage.emailTitle,
            text: copy.contactPage.emailText,
            href: `mailto:${copy.contactPage.emailText}`,
            ltr: true,
            pre: false,
        },
        {
            Icon: PinIcon,
            title: copy.contactPage.addressTitle,
            text: copy.contactPage.addressText,
            ltr: false,
            pre: false,
        },
        {
            Icon: ClockIcon,
            title: copy.contactPage.hoursTitle,
            text: copy.contactPage.hoursText,
            ltr: false,
            pre: true,
        },
    ];

    return (
        <div ref={scopeRef}>
            <Head title={copy.meta.contactTitle}>
                <meta name="description" content={copy.contactPage.heroText} />
            </Head>

            <PageHero
                eyebrow={copy.contactPage.heroEyebrow}
                title={copy.contactPage.heroTitle}
                description={copy.contactPage.heroText}
            />

            <section className="py-16 sm:py-20 lg:py-24">
                <div className="shell grid gap-8 lg:grid-cols-12 lg:gap-10">
                    {/* Contact details + map */}
                    <div className="lg:col-span-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            {infoCards.map((card) => {
                                const Icon = card.Icon;

                                return (
                                    <div
                                        key={card.title}
                                        data-reveal
                                        className="border border-line bg-white p-5"
                                    >
                                        <span className="flex h-10 w-10 items-center justify-center bg-brand-soft text-brand">
                                            <Icon className="h-5 w-5" />
                                        </span>
                                        <h2 className="mt-4 text-muted overline">
                                            {card.title}
                                        </h2>
                                        {card.href ? (
                                            <a
                                                href={card.href}
                                                dir={
                                                    card.ltr ? 'ltr' : undefined
                                                }
                                                className="mt-1.5 block text-[15px] font-semibold break-words text-ink transition-colors hover:text-brand"
                                            >
                                                {card.text}
                                            </a>
                                        ) : (
                                            <p
                                                className={`mt-1.5 text-ink ${
                                                    card.pre
                                                        ? 'text-sm leading-relaxed font-medium whitespace-pre-line'
                                                        : 'text-[15px] leading-relaxed font-semibold'
                                                }`}
                                            >
                                                {card.text}
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div
                            className="relative mt-4 overflow-hidden bg-ink text-white"
                            data-reveal
                            data-reveal-delay="0.08"
                        >
                            <div className="relative h-64">
                                <div
                                    className="grid-lines absolute inset-0 opacity-70"
                                    aria-hidden="true"
                                />
                                <svg
                                    className="absolute inset-0 h-full w-full"
                                    viewBox="0 0 400 260"
                                    preserveAspectRatio="xMidYMid slice"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M-20 190 C 80 150, 150 170, 220 120 S 330 60, 430 80"
                                        stroke="#2b3038"
                                        strokeWidth="20"
                                    />
                                    <path
                                        d="M-20 190 C 80 150, 150 170, 220 120 S 330 60, 430 80"
                                        stroke="#ff4d14"
                                        strokeWidth="2"
                                        strokeDasharray="8 8"
                                        opacity="0.8"
                                    />
                                    <path
                                        d="M90 -20 C 120 60, 160 110, 150 280"
                                        stroke="#232830"
                                        strokeWidth="12"
                                    />
                                    <path
                                        d="M280 -20 C 260 70, 300 150, 360 280"
                                        stroke="#232830"
                                        strokeWidth="10"
                                    />
                                    <path
                                        d="M-20 60 C 70 90, 140 40, 240 70 S 360 180, 430 170"
                                        stroke="#1f242b"
                                        strokeWidth="6"
                                    />
                                </svg>

                                <div className="absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2">
                                    <span
                                        className="absolute -inset-4 animate-ping rounded-full bg-brand/30 motion-reduce:animate-none"
                                        aria-hidden="true"
                                    />
                                    <span className="relative flex h-12 w-12 items-center justify-center bg-brand text-white shadow-[0_10px_30px_rgba(255,77,20,0.5)]">
                                        <PinIcon className="h-6 w-6" />
                                    </span>
                                </div>

                                <div className="absolute top-4 left-4 max-w-[70%] border border-white/10 bg-ink/85 px-3.5 py-2.5 backdrop-blur-sm">
                                    <p className="text-sm font-semibold text-white">
                                        {copy.contactPage.mapPin}
                                    </p>
                                    <p className="mt-0.5 text-xs leading-relaxed text-white/55">
                                        {copy.contactPage.mapNote}
                                    </p>
                                </div>

                                <a
                                    href="https://www.google.com/maps/search/?api=1&query=Dhanmondi+27+Dhaka"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="absolute bottom-4 left-4 inline-flex items-center gap-2 bg-white px-4 py-2.5 text-xs font-semibold tracking-[0.06em] text-ink transition-colors hover:bg-brand hover:text-white"
                                >
                                    {copy.contactPage.directions}
                                    <ArrowUpRightIcon className="h-4 w-4" />
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Booking form */}
                    <div className="lg:col-span-7">
                        <div
                            className="relative border border-t-4 border-line border-t-brand bg-white p-6 shadow-[0_30px_70px_-45px_rgba(14,16,19,0.45)] sm:p-8 lg:p-10"
                            data-reveal
                            data-reveal-delay="0.08"
                        >
                            {submitted ? (
                                <div aria-live="polite">
                                    <span className="flex h-14 w-14 items-center justify-center bg-brand text-white">
                                        <CheckIcon className="h-7 w-7" />
                                    </span>
                                    <h2 className="headline mt-6 text-2xl text-ink sm:text-3xl">
                                        {copy.contactPage.successTitle}
                                    </h2>
                                    <p className="mt-3 text-[15px] leading-relaxed text-muted">
                                        {successText}
                                    </p>

                                    <dl className="mt-7 grid gap-5 border-y border-line py-6 sm:grid-cols-2">
                                        <div>
                                            <dt className="text-muted overline">
                                                {copy.contactPage.successRef}
                                            </dt>
                                            <dd className="mt-1 font-en text-lg text-brand">
                                                {submitted.ref}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted overline">
                                                {
                                                    copy.contactPage
                                                        .successService
                                                }
                                            </dt>
                                            <dd className="mt-1 text-[15px] font-semibold text-ink">
                                                {submittedService}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted overline">
                                                {copy.contactPage.successName}
                                            </dt>
                                            <dd className="mt-1 text-[15px] font-semibold text-ink">
                                                {submitted.name}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted overline">
                                                {
                                                    copy.contactPage
                                                        .successSchedule
                                                }
                                            </dt>
                                            <dd className="mt-1 text-[15px] font-semibold text-ink">
                                                {formatDate(submitted.date)} ·{' '}
                                                {submitted.slot}
                                            </dd>
                                        </div>
                                    </dl>

                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className="btn btn-dark group mt-8 w-full sm:w-auto"
                                    >
                                        {copy.contactPage.another}
                                        <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <h2 className="headline text-2xl text-ink sm:text-3xl">
                                        {copy.contactPage.formTitle}
                                    </h2>
                                    <p className="mt-2 text-[15px] leading-relaxed text-muted">
                                        {copy.contactPage.formText}
                                    </p>

                                    <form
                                        onSubmit={handleSubmit}
                                        noValidate
                                        className="mt-8 grid gap-5 sm:grid-cols-2"
                                    >
                                        <div>
                                            <label
                                                htmlFor="name"
                                                className="field-label"
                                            >
                                                {fields.name.label}
                                            </label>
                                            <input
                                                id="name"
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
                                                        ? 'name-error'
                                                        : undefined
                                                }
                                                className="field"
                                            />
                                            <FieldError
                                                id="name"
                                                message={errors.name}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="phone"
                                                className="field-label"
                                            >
                                                {fields.phone.label}
                                            </label>
                                            <input
                                                id="phone"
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
                                                        ? 'phone-error'
                                                        : undefined
                                                }
                                                className="field"
                                            />
                                            <FieldError
                                                id="phone"
                                                message={errors.phone}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="car"
                                                className="field-label"
                                            >
                                                {fields.car.label}
                                            </label>
                                            <input
                                                id="car"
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
                                                        ? 'car-error'
                                                        : undefined
                                                }
                                                className="field"
                                            />
                                            <FieldError
                                                id="car"
                                                message={errors.car}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="service"
                                                className="field-label"
                                            >
                                                {fields.service.label}
                                            </label>
                                            <div className="relative">
                                                <select
                                                    id="service"
                                                    name="service"
                                                    value={values.service}
                                                    onChange={update('service')}
                                                    aria-invalid={Boolean(
                                                        errors.service,
                                                    )}
                                                    aria-describedby={
                                                        errors.service
                                                            ? 'service-error'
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
                                                    {copy.services.map(
                                                        (service) => (
                                                            <option
                                                                key={service.id}
                                                                value={
                                                                    service.id
                                                                }
                                                            >
                                                                {service.title}
                                                            </option>
                                                        ),
                                                    )}
                                                    <option value="other">
                                                        {fields.service.other}
                                                    </option>
                                                </select>
                                                <ChevronDownIcon
                                                    className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <FieldError
                                                id="service"
                                                message={errors.service}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="date"
                                                className="field-label"
                                            >
                                                {fields.date.label}
                                            </label>
                                            <input
                                                id="date"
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
                                                        ? 'date-error'
                                                        : undefined
                                                }
                                                className="field"
                                            />
                                            <FieldError
                                                id="date"
                                                message={errors.date}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="slot"
                                                className="field-label"
                                            >
                                                {fields.slot.label}
                                            </label>
                                            <div className="relative">
                                                <select
                                                    id="slot"
                                                    name="slot"
                                                    value={values.slot}
                                                    onChange={update('slot')}
                                                    aria-invalid={Boolean(
                                                        errors.slot,
                                                    )}
                                                    aria-describedby={
                                                        errors.slot
                                                            ? 'slot-error'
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
                                                id="slot"
                                                message={errors.slot}
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label
                                                htmlFor="notes"
                                                className="field-label"
                                            >
                                                {fields.notes.label}{' '}
                                                <span className="font-normal text-muted/70">
                                                    ({fields.notes.optional})
                                                </span>
                                            </label>
                                            <textarea
                                                id="notes"
                                                name="notes"
                                                rows={4}
                                                value={values.notes}
                                                onChange={update('notes')}
                                                placeholder={
                                                    fields.notes.placeholder
                                                }
                                                className="field min-h-28 resize-y"
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                aria-busy={processing}
                                                className="btn btn-primary group w-full sm:w-auto"
                                            >
                                                {copy.contactPage.submit}
                                                <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                            </button>
                                            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
                                                <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                                                {copy.contactPage.privacy}
                                            </p>
                                        </div>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <CTABand />
        </div>
    );
}

Contact.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default Contact;
