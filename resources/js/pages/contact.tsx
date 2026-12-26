import { Head, router } from '@inertiajs/react';
import {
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
    ClockIcon,
    MailIcon,
    PhoneIcon,
    PinIcon,
    ShieldIcon,
} from '@/components/icons';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { localizedContactText } from '@/lib/contactSettings';
import { useLanguage } from '@/lib/i18n';
import { isValidBdMobile } from '@/lib/validation';
import { store as contactStore } from '@/routes/contact';

type FormValues = {
    name: string;
    phone: string;
    email: string;
    car: string;
    message: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;
type Submitted = FormValues & { ref: string };

const emptyForm: FormValues = {
    name: '',
    phone: '',
    email: '',
    car: '',
    message: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    const { copy, lang, contact } = useLanguage();
    const scopeRef = useReveal<HTMLDivElement>();
    const [values, setValues] = useState<FormValues>(emptyForm);
    const [errors, setErrors] = useState<FormErrors>({});
    const [processing, setProcessing] = useState(false);
    const [submitted, setSubmitted] = useState<Submitted | null>(null);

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

        if (
            data.email.trim() !== '' &&
            !EMAIL_PATTERN.test(data.email.trim())
        ) {
            next.email = copy.contactPage.errors.email;
        }

        if (data.message.trim().length < 5) {
            next.message = copy.contactPage.errors.message;
        }

        return next;
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const nextErrors = validate(values);

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            const firstInvalid = (
                ['name', 'phone', 'email', 'message'] as const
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
                email: values.email.trim() || null,
                car: values.car.trim() || null,
                message: values.message.trim(),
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
                                    email?: string | null;
                                    car?: string | null;
                                    message?: string | null;
                                };
                            };
                        }
                    ).flash?.contact;

                    if (flash?.reference) {
                        setSubmitted({
                            name: flash.name ?? values.name.trim(),
                            phone: flash.phone ?? values.phone,
                            email: flash.email ?? values.email.trim(),
                            car: flash.car ?? values.car.trim(),
                            message: flash.message ?? values.message.trim(),
                            ref: flash.reference,
                        });
                    }
                },
                onError: (serverErrors) => {
                    setErrors(serverErrors as FormErrors);
                    const firstInvalid = (
                        ['name', 'phone', 'email', 'message'] as const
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

    const successText = submitted
        ? copy.contactPage.successText
              .replace('{name}', submitted.name.split(' ')[0])
              .replace('{phone}', submitted.phone)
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
                <meta
                    name="description"
                    content={localizedContactText(
                        contact.content.metaDescription,
                        lang,
                        copy.contactPage.heroText,
                    )}
                />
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
                                {contact.details.mapEmbedUrl ? (
                                    <iframe
                                        src={contact.details.mapEmbedUrl}
                                        title={copy.contactPage.mapPin}
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        allowFullScreen
                                        className="absolute inset-0 h-full w-full border-0"
                                    />
                                ) : (
                                    <>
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
                                    </>
                                )}

                                <div className="absolute top-4 left-4 max-w-[70%] border border-white/10 bg-ink/85 px-3.5 py-2.5 backdrop-blur-sm">
                                    <p className="text-sm font-semibold text-white">
                                        {copy.contactPage.mapPin}
                                    </p>
                                    <p className="mt-0.5 text-xs leading-relaxed text-white/55">
                                        {copy.contactPage.mapNote}
                                    </p>
                                </div>

                                {contact.details.mapUrl ? (
                                    <a
                                        href={contact.details.mapUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="absolute bottom-4 left-4 inline-flex items-center gap-2 bg-white px-4 py-2.5 text-xs font-semibold tracking-[0.06em] text-ink transition-colors hover:bg-brand hover:text-white"
                                    >
                                        {copy.contactPage.directions}
                                        <ArrowUpRightIcon className="h-4 w-4" />
                                    </a>
                                ) : null}
                            </div>
                        </div>
                    </div>

                    {/* Contact form */}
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
                                                {copy.contactPage.successName}
                                            </dt>
                                            <dd className="mt-1 text-[15px] font-semibold text-ink">
                                                {submitted.name}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted overline">
                                                {copy.contactPage.successPhone}
                                            </dt>
                                            <dd className="mt-1 text-[15px] font-semibold text-ink">
                                                {submitted.phone}
                                            </dd>
                                        </div>
                                        {submitted.email ? (
                                            <div>
                                                <dt className="text-muted overline">
                                                    {
                                                        copy.contactPage
                                                            .successEmail
                                                    }
                                                </dt>
                                                <dd className="mt-1 text-[15px] font-semibold break-words text-ink">
                                                    {submitted.email}
                                                </dd>
                                            </div>
                                        ) : null}
                                    </dl>

                                    {submitted.message ? (
                                        <p className="mt-5 border-b border-line pb-5 text-[15px] leading-relaxed whitespace-pre-line text-muted">
                                            {submitted.message}
                                        </p>
                                    ) : null}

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
                                                htmlFor="email"
                                                className="field-label"
                                            >
                                                {fields.email.label}{' '}
                                                <span className="font-normal text-muted/70">
                                                    ({fields.email.optional})
                                                </span>
                                            </label>
                                            <input
                                                id="email"
                                                name="email"
                                                type="email"
                                                autoComplete="email"
                                                dir="ltr"
                                                value={values.email}
                                                onChange={update('email')}
                                                placeholder={
                                                    fields.email.placeholder
                                                }
                                                aria-invalid={Boolean(
                                                    errors.email,
                                                )}
                                                aria-describedby={
                                                    errors.email
                                                        ? 'email-error'
                                                        : undefined
                                                }
                                                className="field"
                                            />
                                            <FieldError
                                                id="email"
                                                message={errors.email}
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="car"
                                                className="field-label"
                                            >
                                                {fields.car.label}{' '}
                                                <span className="font-normal text-muted/70">
                                                    ({fields.car.optional})
                                                </span>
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

                                        <div className="sm:col-span-2">
                                            <label
                                                htmlFor="message"
                                                className="field-label"
                                            >
                                                {fields.message.label}
                                            </label>
                                            <textarea
                                                id="message"
                                                name="message"
                                                rows={5}
                                                value={values.message}
                                                onChange={update('message')}
                                                placeholder={
                                                    fields.message.placeholder
                                                }
                                                aria-invalid={Boolean(
                                                    errors.message,
                                                )}
                                                aria-describedby={
                                                    errors.message
                                                        ? 'message-error'
                                                        : undefined
                                                }
                                                className="field min-h-32 resize-y"
                                            />
                                            <FieldError
                                                id="message"
                                                message={errors.message}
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
