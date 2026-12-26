import {
    AwardIcon,
    BoltIcon,
    BrakeIcon,
    CarIcon,
    ChatIcon,
    CheckIcon,
    ClockIcon,
    CreditCardIcon,
    DiagnosticsIcon,
    FileTextIcon,
    GearIcon,
    HeartIcon,
    OilIcon,
    PhoneIcon,
    PinIcon,
    RotateCcwIcon,
    ShieldIcon,
    SparkleIcon,
    StarIcon,
    TireIcon,
    TruckIcon,
    UserIcon,
    WrenchIcon,
} from '@/components/icons';
import type { Lang } from '@/lib/i18n';
import { serviceDetailCopy } from '@/lib/serviceDetailCopy';
import type { Localized } from '@/lib/serviceTypes';

export const SERVICE_PAGE_ICON_OPTIONS = [
    { value: 'shield', label: 'Shield', Icon: ShieldIcon },
    { value: 'check', label: 'Check', Icon: CheckIcon },
    { value: 'clock', label: 'Clock', Icon: ClockIcon },
    { value: 'wrench', label: 'Wrench', Icon: WrenchIcon },
    { value: 'car', label: 'Car', Icon: CarIcon },
    { value: 'sparkle', label: 'Sparkle', Icon: SparkleIcon },
    { value: 'award', label: 'Award', Icon: AwardIcon },
    { value: 'oil', label: 'Oil', Icon: OilIcon },
    { value: 'diagnostics', label: 'Diagnostics', Icon: DiagnosticsIcon },
    { value: 'gear', label: 'Gear', Icon: GearIcon },
    { value: 'brake', label: 'Brake', Icon: BrakeIcon },
    { value: 'tire', label: 'Tire', Icon: TireIcon },
    { value: 'bolt', label: 'Bolt', Icon: BoltIcon },
    { value: 'star', label: 'Star', Icon: StarIcon },
    { value: 'heart', label: 'Heart', Icon: HeartIcon },
    { value: 'truck', label: 'Truck', Icon: TruckIcon },
    { value: 'credit-card', label: 'Credit card', Icon: CreditCardIcon },
    { value: 'phone', label: 'Phone', Icon: PhoneIcon },
    { value: 'chat', label: 'Chat', Icon: ChatIcon },
    { value: 'user', label: 'User', Icon: UserIcon },
    { value: 'file-text', label: 'File text', Icon: FileTextIcon },
    { value: 'pin', label: 'Pin', Icon: PinIcon },
    { value: 'rotate-ccw', label: 'Return', Icon: RotateCcwIcon },
] as const;

export type ServicePageIcon =
    (typeof SERVICE_PAGE_ICON_OPTIONS)[number]['value'];

export const SERVICE_PAGE_ICONS = SERVICE_PAGE_ICON_OPTIONS.map(
    (option) => option.value,
) as ServicePageIcon[];

export const SERVICE_PAGE_ICON_COMPONENTS = Object.fromEntries(
    SERVICE_PAGE_ICON_OPTIONS.map((option) => [option.value, option.Icon]),
) as Record<ServicePageIcon, typeof ShieldIcon>;

export type ServicePageTrustItem = {
    icon: ServicePageIcon;
    text: Localized;
};

export type ServicePageOverrides = {
    sidebar?: {
        eyebrow?: Localized;
        startingFrom?: Localized;
        warranty?: Localized;
        vehicleLabel?: Localized;
        cta?: Localized;
        note?: Localized;
        trust?: ServicePageTrustItem[];
    };
    pricing?: { disclaimer?: Localized };
    brands?: { warrantyNote?: Localized };
    reviews?: { verified?: Localized };
};

export type ServicePageFormData = {
    sidebar: {
        eyebrow: Localized;
        startingFrom: Localized;
        warranty: Localized;
        vehicleLabel: Localized;
        cta: Localized;
        note: Localized;
        trust: ServicePageTrustItem[];
    };
    pricing: { disclaimer: Localized };
    brands: { warrantyNote: Localized };
    reviews: { verified: Localized };
};

export const DEFAULT_TRUST_ICONS: ServicePageIcon[] = [
    'shield',
    'check',
    'clock',
];

function pair(bn: string, en: string): Localized {
    return { bn, en };
}

export function localizedText(
    value: Localized | null | undefined,
    lang: Lang,
    fallback: string,
): string {
    if (!value || typeof value !== 'object') {
        return fallback;
    }

    const own = typeof value[lang] === 'string' ? value[lang] : '';

    if (own.trim() !== '') {
        return own;
    }

    const otherLang: Lang = lang === 'bn' ? 'en' : 'bn';
    const other = typeof value[otherLang] === 'string' ? value[otherLang] : '';

    return other.trim() !== '' ? other : fallback;
}

export function defaultServicePageForm(): ServicePageFormData {
    const bn = serviceDetailCopy.bn;
    const en = serviceDetailCopy.en;

    return {
        sidebar: {
            eyebrow: pair(bn.sidebar.eyebrow, en.sidebar.eyebrow),
            startingFrom: pair(
                bn.sidebar.startingFrom,
                en.sidebar.startingFrom,
            ),
            warranty: pair(bn.sidebar.warranty, en.sidebar.warranty),
            vehicleLabel: pair(
                bn.sidebar.vehicleLabel,
                en.sidebar.vehicleLabel,
            ),
            cta: pair(bn.sidebar.cta, en.sidebar.cta),
            note: pair(bn.sidebar.note, en.sidebar.note),
            trust: bn.sidebar.trust.map((text, index) => ({
                icon: DEFAULT_TRUST_ICONS[index] ?? 'check',
                text: pair(text, en.sidebar.trust[index] ?? text),
            })),
        },
        pricing: {
            disclaimer: pair(bn.pricing.disclaimer, en.pricing.disclaimer),
        },
        brands: {
            warrantyNote: pair(bn.brands.warrantyNote, en.brands.warrantyNote),
        },
        reviews: {
            verified: pair(bn.reviews.verified, en.reviews.verified),
        },
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function rawPair(value: unknown): Localized | null {
    if (!isRecord(value)) {
        return null;
    }

    return {
        bn: typeof value.bn === 'string' ? value.bn : '',
        en: typeof value.en === 'string' ? value.en : '',
    };
}

function savedPair(value: unknown, fallback: Localized): Localized {
    return rawPair(value) ?? { ...fallback };
}

function isServicePageIcon(value: unknown): value is ServicePageIcon {
    return (
        typeof value === 'string' &&
        (SERVICE_PAGE_ICONS as readonly string[]).includes(value)
    );
}

export function servicePageFormFromSaved(saved: unknown): ServicePageFormData {
    const defaults = defaultServicePageForm();

    if (!isRecord(saved)) {
        return defaults;
    }

    const sidebar = isRecord(saved.sidebar) ? saved.sidebar : {};
    const pricing = isRecord(saved.pricing) ? saved.pricing : {};
    const brands = isRecord(saved.brands) ? saved.brands : {};
    const reviews = isRecord(saved.reviews) ? saved.reviews : {};
    const savedTrust = Array.isArray(sidebar.trust) ? sidebar.trust : null;
    const fallbackTrust = defaults.sidebar.trust;

    const trust =
        savedTrust && savedTrust.length > 0
            ? savedTrust.map((item, index) => {
                  const row = isRecord(item) ? item : {};
                  const fallback = fallbackTrust[index] ?? {
                      icon: 'check' as ServicePageIcon,
                      text: pair('', ''),
                  };
                  const text = rawPair(row.text);

                  return {
                      icon: isServicePageIcon(row.icon)
                          ? row.icon
                          : fallback.icon,
                      text: text ?? { ...fallback.text },
                  };
              })
            : fallbackTrust;

    return {
        sidebar: {
            eyebrow: savedPair(sidebar.eyebrow, defaults.sidebar.eyebrow),
            startingFrom: savedPair(
                sidebar.startingFrom,
                defaults.sidebar.startingFrom,
            ),
            warranty: savedPair(sidebar.warranty, defaults.sidebar.warranty),
            vehicleLabel: savedPair(
                sidebar.vehicleLabel,
                defaults.sidebar.vehicleLabel,
            ),
            cta: savedPair(sidebar.cta, defaults.sidebar.cta),
            note: savedPair(sidebar.note, defaults.sidebar.note),
            trust,
        },
        pricing: {
            disclaimer: savedPair(
                pricing.disclaimer,
                defaults.pricing.disclaimer,
            ),
        },
        brands: {
            warrantyNote: savedPair(
                brands.warrantyNote,
                defaults.brands.warrantyNote,
            ),
        },
        reviews: {
            verified: savedPair(reviews.verified, defaults.reviews.verified),
        },
    };
}
