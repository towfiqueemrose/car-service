import { formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { serviceDetailCopy } from '@/lib/serviceDetailCopy';
import { localizedText } from '@/lib/servicePageSettings';
import type { PricingRow, VehicleId } from '@/lib/serviceTypes';
import { DetailHeading } from './DetailHeading';
import { useServicePageSettings } from './ServicePageContent';

type PricingTableProps = {
    rows: PricingRow[];
    selected: VehicleId;
    onSelect: (id: VehicleId) => void;
};

export function PricingTable({ rows, selected, onSelect }: PricingTableProps) {
    const { lang } = useLanguage();
    const settings = useServicePageSettings();
    const t = serviceDetailCopy[lang].pricing;
    const disclaimer = localizedText(
        settings.pricing?.disclaimer,
        lang,
        t.disclaimer,
    );

    if (rows.length === 0) {
        return null;
    }

    return (
        <section aria-labelledby="pricing-title">
            <DetailHeading
                id="pricing-title"
                eyebrow={t.eyebrow}
                title={t.title}
                description={t.subtitle}
            />

            <div
                className="mt-7 max-w-full overflow-x-auto border border-line bg-white"
                data-reveal
                data-reveal-delay="0.06"
            >
                <table className="w-full border-collapse text-left sm:min-w-[600px]">
                    <caption className="sr-only">{t.caption}</caption>
                    <thead className="bg-mist/80">
                        <tr>
                            <th scope="col" className="px-3 py-3.5 sm:px-5">
                                <span className="text-muted overline">
                                    {t.vehicle}
                                </span>
                            </th>
                            <th
                                scope="col"
                                className="hidden px-5 py-3.5 sm:table-cell"
                            >
                                <span className="text-muted overline">
                                    {t.examples}
                                </span>
                            </th>
                            <th
                                scope="col"
                                className="px-3 py-3.5 text-right sm:px-5"
                            >
                                <span className="text-muted overline">
                                    {t.startingAt}
                                </span>
                            </th>
                            <th scope="col" className="px-3 py-3.5 sm:px-5">
                                <span className="sr-only">{t.select}</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                        {rows.map((row) => {
                            const active = row.id === selected;

                            return (
                                <tr
                                    key={row.id}
                                    className={`transition-colors ${
                                        active
                                            ? 'bg-brand-soft/70'
                                            : 'bg-white hover:bg-mist/50'
                                    }`}
                                >
                                    <th
                                        scope="row"
                                        className="px-3 py-4 align-middle sm:px-5"
                                    >
                                        <span className="flex items-center gap-2.5 text-sm font-semibold text-ink sm:text-[15px]">
                                            <span
                                                className={`h-2 w-2 shrink-0 ${
                                                    active
                                                        ? 'bg-brand'
                                                        : 'bg-line'
                                                }`}
                                                aria-hidden="true"
                                            />
                                            {row.label[lang]}
                                        </span>
                                        <span className="mt-1 block pl-[18px] text-xs font-normal text-muted sm:hidden">
                                            {row.examples[lang]}
                                        </span>
                                    </th>
                                    <td className="hidden px-5 py-4 align-middle text-sm text-muted sm:table-cell">
                                        {row.examples[lang]}
                                    </td>
                                    <td className="px-3 py-4 text-right align-middle whitespace-nowrap sm:px-5">
                                        <span className="headline text-base text-ink tabular-nums sm:text-xl">
                                            {formatTaka(row.price, lang)}
                                        </span>
                                    </td>
                                    <td className="px-3 py-4 text-right align-middle sm:px-5">
                                        <button
                                            type="button"
                                            onClick={() => onSelect(row.id)}
                                            aria-pressed={active}
                                            aria-label={`${t.select} ${row.label[lang]}`}
                                            className={`inline-flex min-w-[78px] cursor-pointer items-center justify-center border px-2.5 py-2 transition-colors sm:min-w-[104px] sm:px-3.5 ${
                                                active
                                                    ? 'border-brand bg-brand text-white'
                                                    : 'border-ink/15 bg-white text-ink hover:border-brand hover:text-brand'
                                            }`}
                                        >
                                            <span className="overline">
                                                {active ? t.selected : t.select}
                                            </span>
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-muted" data-reveal>
                {disclaimer}
            </p>
        </section>
    );
}
