import { Link } from '@inertiajs/react';
import {
    ArrowRightIcon,
    CheckIcon,
    ClockIcon,
    ShieldIcon,
} from '@/components/icons';
import { formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { serviceDetailCopy } from '@/lib/serviceDetailCopy';
import {
    DEFAULT_TRUST_ICONS,
    localizedText,
    SERVICE_PAGE_ICON_COMPONENTS,
} from '@/lib/servicePageSettings';
import type { PricingRow, ServiceDetail, VehicleId } from '@/lib/serviceTypes';
import { booking } from '@/routes';
import { useServicePageSettings } from './ServicePageContent';

type BookingSidebarProps = {
    service: ServiceDetail;
    rows: PricingRow[];
    selected: VehicleId;
    onSelect: (id: VehicleId) => void;
};

export function BookingSidebar({
    service,
    rows,
    selected,
    onSelect,
}: BookingSidebarProps) {
    const { lang } = useLanguage();
    const settings = useServicePageSettings();
    const copy = serviceDetailCopy[lang];
    const base = copy.sidebar;
    const sidebar = settings.sidebar;
    const t = {
        ...base,
        eyebrow: localizedText(sidebar?.eyebrow, lang, base.eyebrow),
        startingFrom: localizedText(
            sidebar?.startingFrom,
            lang,
            base.startingFrom,
        ),
        warranty: localizedText(sidebar?.warranty, lang, base.warranty),
        vehicleLabel: localizedText(
            sidebar?.vehicleLabel,
            lang,
            base.vehicleLabel,
        ),
        cta: localizedText(sidebar?.cta, lang, base.cta),
        note: localizedText(sidebar?.note, lang, base.note),
    };
    const trustItems = sidebar?.trust?.length
        ? sidebar.trust
              .map((item) => ({
                  icon: item.icon,
                  text: localizedText(item.text, lang, ''),
              }))
              .filter((item) => item.text !== '')
        : base.trust.map((text, index) => ({
              icon: DEFAULT_TRUST_ICONS[index] ?? 'check',
              text,
          }));

    const activeRow = rows.find((row) => row.id === selected) ?? rows[0];
    const price = activeRow?.price ?? service.priceFrom;
    const bookingHref = booking.url({
        query: {
            service: service.slug,
            vehicle_type: activeRow?.id ?? selected,
        },
    });

    return (
        <aside
            aria-label={t.eyebrow}
            className="border border-t-4 border-line border-t-brand bg-white p-6 shadow-[0_24px_60px_-40px_rgba(14,16,19,0.35)] lg:sticky lg:top-[104px]"
            data-reveal
        >
            <p className="text-brand overline">{t.eyebrow}</p>
            <h2 className="headline mt-2 text-xl text-ink sm:text-[1.35rem]">
                {service.title[lang]}
            </h2>

            <div className="mt-5 flex items-end justify-between gap-4 border-y border-line py-4">
                <div>
                    <p className="text-xs text-muted">{t.startingFrom}</p>
                    <p
                        className="headline mt-1 text-3xl text-ink tabular-nums"
                        aria-live="polite"
                    >
                        {formatTaka(price, lang)}
                    </p>
                </div>
                <span className="mb-1 inline-flex items-center gap-1.5 text-xs text-muted">
                    <ClockIcon
                        className="h-3.5 w-3.5 text-brand"
                        aria-hidden="true"
                    />
                    {service.estimatedTime[lang]}
                </span>
            </div>

            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
                <ShieldIcon
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                    aria-hidden="true"
                />
                <span>
                    <span className="font-semibold text-ink">
                        {t.warranty}:
                    </span>{' '}
                    {service.warranty[lang]}
                </span>
            </p>

            <fieldset className="mt-5">
                <legend className="field-label">{t.vehicleLabel}</legend>
                <div className="grid grid-cols-3 gap-1.5">
                    {rows.map((row) => {
                        const active = row.id === activeRow?.id;

                        return (
                            <label
                                key={row.id}
                                className={`relative flex cursor-pointer items-center justify-center border px-2 py-2.5 text-center text-xs leading-snug transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
                                    active
                                        ? 'border-brand bg-brand text-white'
                                        : 'border-line bg-white text-ink hover:border-brand/60'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="vehicle_type"
                                    value={row.id}
                                    checked={active}
                                    onChange={() => onSelect(row.id)}
                                    className="sr-only"
                                />
                                {row.label[lang]}
                            </label>
                        );
                    })}
                </div>
            </fieldset>

            <Link
                href={bookingHref}
                className="btn btn-primary group mt-5 w-full"
            >
                {t.cta}
                <ArrowRightIcon
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                />
            </Link>
            <p className="mt-3 text-center text-xs leading-relaxed text-muted">
                {t.note}
            </p>

            <ul className="mt-5 space-y-2.5 border-t border-line pt-5">
                {trustItems.map((item, index) => {
                    const Icon =
                        SERVICE_PAGE_ICON_COMPONENTS[item.icon] ?? CheckIcon;

                    return (
                        <li
                            key={`${item.icon}-${index}`}
                            className="flex items-start gap-2.5 text-sm text-ink/85"
                        >
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center bg-brand-soft text-brand">
                                <Icon
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                            </span>
                            {item.text}
                        </li>
                    );
                })}
            </ul>
        </aside>
    );
}
