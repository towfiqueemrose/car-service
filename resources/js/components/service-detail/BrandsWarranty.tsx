import { CheckIcon } from '@/components/icons';
import { useLanguage } from '@/lib/i18n';
import { serviceDetailCopy } from '@/lib/serviceDetailCopy';
import { localizedText } from '@/lib/servicePageSettings';
import type { WarrantyPolicy } from '@/lib/serviceTypes';
import { useServicePageSettings } from './ServicePageContent';

type BrandsWarrantyProps = {
    brands: string[];
    policy: WarrantyPolicy;
};

export function BrandsWarranty({ brands, policy }: BrandsWarrantyProps) {
    const { lang } = useLanguage();
    const settings = useServicePageSettings();
    const t = serviceDetailCopy[lang].brands;
    const warrantyNote = localizedText(
        settings.brands?.warrantyNote,
        lang,
        t.warrantyNote,
    );

    return (
        <section aria-labelledby="brands-title">
            <div className="grid gap-5 lg:grid-cols-12">
                <div
                    className="border border-line bg-white p-6 sm:p-7 lg:col-span-7"
                    data-reveal
                >
                    <p className="text-brand overline">{t.eyebrow}</p>
                    <h2
                        id="brands-title"
                        className="headline mt-2.5 text-2xl text-ink sm:text-[1.75rem]"
                    >
                        {t.title}
                    </h2>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted">
                        {t.subtitle}
                    </p>

                    <ul className="mt-6 flex flex-wrap gap-2.5">
                        {brands.map((brand) => (
                            <li
                                key={brand}
                                className="inline-flex h-11 items-center border border-line bg-mist/60 px-4 font-en text-[12px] tracking-[0.08em] text-ink uppercase"
                            >
                                {brand}
                            </li>
                        ))}
                    </ul>
                </div>

                <aside
                    aria-label={t.warrantyEyebrow}
                    className="border border-l-4 border-brand/25 border-l-brand bg-brand-soft p-6 sm:p-7 lg:col-span-5"
                    data-reveal
                    data-reveal-delay="0.08"
                >
                    <p className="text-brand overline">{t.warrantyEyebrow}</p>
                    <h3 className="headline mt-2.5 text-xl text-ink sm:text-2xl">
                        {policy.title[lang]}
                    </h3>
                    <ul className="mt-5 space-y-3">
                        {policy.points.map((point) => (
                            <li
                                key={point[lang]}
                                className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/85"
                            >
                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center bg-brand text-white">
                                    <CheckIcon
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                </span>
                                {point[lang]}
                            </li>
                        ))}
                    </ul>
                    <p className="mt-5 text-xs leading-relaxed text-muted">
                        {warrantyNote}
                    </p>
                </aside>
            </div>
        </section>
    );
}
