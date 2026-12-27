import type { Dict, Lang } from '@/lib/i18n';
import type { Localized } from '@/lib/serviceTypes';

export type ContactDetails = {
    phone: string;
    email: string;
    location: Localized;
    address: Localized;
    hours: Localized;
    hoursFull: Localized;
    mapUrl: string;
    mapEmbedUrl: string;
    facebook: string;
    instagram: string;
    youtube: string;
};

export type ContactPageContent = {
    metaTitle: Localized;
    metaDescription: Localized;
    heroEyebrow: Localized;
    heroTitle: Localized;
    heroText: Localized;
    callTitle: Localized;
    emailTitle: Localized;
    addressTitle: Localized;
    hoursTitle: Localized;
    mapPin: Localized;
    mapNote: Localized;
    directions: Localized;
    formTitle: Localized;
    formText: Localized;
    fields: {
        name: { label: Localized; placeholder: Localized };
        phone: { label: Localized; placeholder: Localized };
        email: {
            label: Localized;
            placeholder: Localized;
            optional: Localized;
        };
        car: { label: Localized; placeholder: Localized; optional: Localized };
        message: { label: Localized; placeholder: Localized };
    };
    submit: Localized;
    privacy: Localized;
    errors: {
        name: Localized;
        phone: Localized;
        email: Localized;
        message: Localized;
    };
    successTitle: Localized;
    successText: Localized;
    successRef: Localized;
    successName: Localized;
    successPhone: Localized;
    successEmail: Localized;
    another: Localized;
};

export type ContactPageSettings = {
    details: ContactDetails;
    content: ContactPageContent;
};

const BANGLA_DIGITS = '০১২৩৪৫৬৭৮৯';

function pair(bn: string, en: string): Localized {
    return { bn, en };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function defaultContactDetailsFromCopy(
    bn: Dict,
    en: Dict,
): ContactDetails {
    return {
        phone: en.topbar.phone,
        email: en.contactPage.emailText,
        location: pair(bn.topbar.location, en.topbar.location),
        address: pair(bn.contactPage.addressText, en.contactPage.addressText),
        hours: pair(bn.topbar.hours, en.topbar.hours),
        hoursFull: pair(bn.contactPage.hoursText, en.contactPage.hoursText),
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=Dhanmondi+27+Dhaka',
        mapEmbedUrl: '',
        facebook: 'https://www.facebook.com/',
        instagram: 'https://www.instagram.com/',
        youtube: 'https://www.youtube.com/',
    };
}

export function defaultContactPageContentFromCopy(
    bn: Dict,
    en: Dict,
): ContactPageContent {
    const bnPage = bn.contactPage;
    const enPage = en.contactPage;

    return {
        metaTitle: pair(bn.meta.contactTitle, en.meta.contactTitle),
        metaDescription: pair(bnPage.heroText, enPage.heroText),
        heroEyebrow: pair(bnPage.heroEyebrow, enPage.heroEyebrow),
        heroTitle: pair(bnPage.heroTitle, enPage.heroTitle),
        heroText: pair(bnPage.heroText, enPage.heroText),
        callTitle: pair(bnPage.callTitle, enPage.callTitle),
        emailTitle: pair(bnPage.emailTitle, enPage.emailTitle),
        addressTitle: pair(bnPage.addressTitle, enPage.addressTitle),
        hoursTitle: pair(bnPage.hoursTitle, enPage.hoursTitle),
        mapPin: pair(bnPage.mapPin, enPage.mapPin),
        mapNote: pair(bnPage.mapNote, enPage.mapNote),
        directions: pair(bnPage.directions, enPage.directions),
        formTitle: pair(bnPage.formTitle, enPage.formTitle),
        formText: pair(bnPage.formText, enPage.formText),
        fields: {
            name: {
                label: pair(bnPage.fields.name.label, enPage.fields.name.label),
                placeholder: pair(
                    bnPage.fields.name.placeholder,
                    enPage.fields.name.placeholder,
                ),
            },
            phone: {
                label: pair(
                    bnPage.fields.phone.label,
                    enPage.fields.phone.label,
                ),
                placeholder: pair(
                    bnPage.fields.phone.placeholder,
                    enPage.fields.phone.placeholder,
                ),
            },
            email: {
                label: pair(
                    bnPage.fields.email.label,
                    enPage.fields.email.label,
                ),
                placeholder: pair(
                    bnPage.fields.email.placeholder,
                    enPage.fields.email.placeholder,
                ),
                optional: pair(
                    bnPage.fields.email.optional,
                    enPage.fields.email.optional,
                ),
            },
            car: {
                label: pair(bnPage.fields.car.label, enPage.fields.car.label),
                placeholder: pair(
                    bnPage.fields.car.placeholder,
                    enPage.fields.car.placeholder,
                ),
                optional: pair(
                    bnPage.fields.car.optional,
                    enPage.fields.car.optional,
                ),
            },
            message: {
                label: pair(
                    bnPage.fields.message.label,
                    enPage.fields.message.label,
                ),
                placeholder: pair(
                    bnPage.fields.message.placeholder,
                    enPage.fields.message.placeholder,
                ),
            },
        },
        submit: pair(bnPage.submit, enPage.submit),
        privacy: pair(bnPage.privacy, enPage.privacy),
        errors: {
            name: pair(bnPage.errors.name, enPage.errors.name),
            phone: pair(bnPage.errors.phone, enPage.errors.phone),
            email: pair(bnPage.errors.email, enPage.errors.email),
            message: pair(bnPage.errors.message, enPage.errors.message),
        },
        successTitle: pair(bnPage.successTitle, enPage.successTitle),
        successText: pair(bnPage.successText, enPage.successText),
        successRef: pair(bnPage.successRef, enPage.successRef),
        successName: pair(bnPage.successName, enPage.successName),
        successPhone: pair(bnPage.successPhone, enPage.successPhone),
        successEmail: pair(bnPage.successEmail, enPage.successEmail),
        another: pair(bnPage.another, enPage.another),
    };
}

export function defaultContactSettingsFromCopy(
    bn: Dict,
    en: Dict,
): ContactPageSettings {
    return {
        details: defaultContactDetailsFromCopy(bn, en),
        content: defaultContactPageContentFromCopy(bn, en),
    };
}

function mergeValue(defaultValue: unknown, savedValue: unknown): unknown {
    if (isRecord(defaultValue)) {
        const keys = Object.keys(defaultValue);

        if (keys.length === 2 && keys.includes('bn') && keys.includes('en')) {
            const fallback = defaultValue as Localized;
            const saved = isRecord(savedValue) ? savedValue : {};

            return {
                bn: typeof saved.bn === 'string' ? saved.bn : fallback.bn,
                en: typeof saved.en === 'string' ? saved.en : fallback.en,
            };
        }

        const saved = isRecord(savedValue) ? savedValue : {};
        const result: Record<string, unknown> = {};

        for (const key of keys) {
            result[key] = mergeValue(defaultValue[key], saved[key]);
        }

        return result;
    }

    return typeof savedValue === 'string' ? savedValue : defaultValue;
}

export function normalizeContactSettings(
    saved: unknown,
    defaults: ContactPageSettings,
): ContactPageSettings {
    return mergeValue(defaults, saved) as ContactPageSettings;
}

export function normalizeContactDetails(
    saved: unknown,
    defaults: ContactDetails,
): ContactDetails {
    return mergeValue(defaults, saved) as ContactDetails;
}

export function normalizeContactPageContent(
    saved: unknown,
    defaults: ContactPageContent,
): ContactPageContent {
    return mergeValue(defaults, saved) as ContactPageContent;
}

export function localizedContactText(
    value: Localized | null | undefined,
    lang: Lang,
    fallback = '',
): string {
    if (!value) {
        return fallback;
    }

    const own = typeof value[lang] === 'string' ? value[lang] : '';

    if (own.trim() !== '') {
        return own;
    }

    const other =
        typeof value[lang === 'bn' ? 'en' : 'bn'] === 'string'
            ? value[lang === 'bn' ? 'en' : 'bn']
            : '';

    return other.trim() !== '' ? other : fallback;
}

export function localizeDigits(value: string, lang: Lang): string {
    if (lang !== 'bn') {
        return value;
    }

    return value.replace(/[0-9]/g, (digit) => BANGLA_DIGITS[Number(digit)]);
}

function normalizedPhoneDigits(phone: string): string {
    let digits = phone
        .replace(/[০-৯]/g, (digit) => String(BANGLA_DIGITS.indexOf(digit)))
        .replace(/\D/g, '');

    if (digits.startsWith('00')) {
        digits = digits.slice(2);
    }

    if (digits.startsWith('0') && digits.length === 11) {
        digits = `880${digits.slice(1)}`;
    }

    return digits;
}

export function contactPhoneHref(phone: string): string {
    const digits = normalizedPhoneDigits(phone);

    return digits ? `+${digits}` : '';
}

export function contactWhatsAppHref(phone: string, text?: string): string {
    const digits = normalizedPhoneDigits(phone);

    if (!digits) {
        return '';
    }

    const base = `https://wa.me/${digits}`;

    return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function applyContactSettingsToCopy(
    base: Dict,
    settings: ContactPageSettings,
    lang: Lang,
): Dict {
    const { details, content } = settings;
    const text = (value: Localized | undefined, fallback: string) =>
        localizedContactText(value, lang, fallback);
    const page = base.contactPage;
    const phoneDisplay = localizeDigits(details.phone, lang).trim();
    const phoneHref = contactPhoneHref(details.phone);

    return {
        ...base,
        meta: {
            ...base.meta,
            contactTitle: text(content.metaTitle, base.meta.contactTitle),
        },
        topbar: {
            ...base.topbar,
            location: text(details.location, base.topbar.location),
            hours: text(details.hours, base.topbar.hours),
            phone: phoneDisplay || base.topbar.phone,
            phoneHref: phoneHref || base.topbar.phoneHref,
        },
        contactPage: {
            ...page,
            heroEyebrow: text(content.heroEyebrow, page.heroEyebrow),
            heroTitle: text(content.heroTitle, page.heroTitle),
            heroText: text(content.heroText, page.heroText),
            callTitle: text(content.callTitle, page.callTitle),
            callText: phoneDisplay || page.callText,
            emailTitle: text(content.emailTitle, page.emailTitle),
            emailText: details.email.trim() || page.emailText,
            addressTitle: text(content.addressTitle, page.addressTitle),
            addressText: text(details.address, page.addressText),
            hoursTitle: text(content.hoursTitle, page.hoursTitle),
            hoursText: text(details.hoursFull, page.hoursText),
            mapPin: text(content.mapPin, page.mapPin),
            mapNote: text(content.mapNote, page.mapNote),
            directions: text(content.directions, page.directions),
            formTitle: text(content.formTitle, page.formTitle),
            formText: text(content.formText, page.formText),
            fields: {
                name: {
                    label: text(
                        content.fields.name.label,
                        page.fields.name.label,
                    ),
                    placeholder: text(
                        content.fields.name.placeholder,
                        page.fields.name.placeholder,
                    ),
                },
                phone: {
                    label: text(
                        content.fields.phone.label,
                        page.fields.phone.label,
                    ),
                    placeholder: text(
                        content.fields.phone.placeholder,
                        page.fields.phone.placeholder,
                    ),
                },
                email: {
                    label: text(
                        content.fields.email.label,
                        page.fields.email.label,
                    ),
                    placeholder: text(
                        content.fields.email.placeholder,
                        page.fields.email.placeholder,
                    ),
                    optional: text(
                        content.fields.email.optional,
                        page.fields.email.optional,
                    ),
                },
                car: {
                    label: text(
                        content.fields.car.label,
                        page.fields.car.label,
                    ),
                    placeholder: text(
                        content.fields.car.placeholder,
                        page.fields.car.placeholder,
                    ),
                    optional: text(
                        content.fields.car.optional,
                        page.fields.car.optional,
                    ),
                },
                message: {
                    label: text(
                        content.fields.message.label,
                        page.fields.message.label,
                    ),
                    placeholder: text(
                        content.fields.message.placeholder,
                        page.fields.message.placeholder,
                    ),
                },
            },
            submit: text(content.submit, page.submit),
            privacy: text(content.privacy, page.privacy),
            errors: {
                name: text(content.errors.name, page.errors.name),
                phone: text(content.errors.phone, page.errors.phone),
                email: text(content.errors.email, page.errors.email),
                message: text(content.errors.message, page.errors.message),
            },
            successTitle: text(content.successTitle, page.successTitle),
            successText: text(content.successText, page.successText),
            successRef: text(content.successRef, page.successRef),
            successName: text(content.successName, page.successName),
            successPhone: text(content.successPhone, page.successPhone),
            successEmail: text(content.successEmail, page.successEmail),
            another: text(content.another, page.another),
        },
    };
}
