import { Link } from '@inertiajs/react';
import { ChatIcon, PhoneIcon, WrenchIcon } from '@/components/icons';
import { contactWhatsAppHref } from '@/lib/contactSettings';
import { useLanguage } from '@/lib/i18n';
import type { ProductDetail } from '@/lib/productTypes';
import { contact } from '@/routes';
import { useProductPageCopy } from './ProductPageContent';

export function FitmentCallout({ product }: { product: ProductDetail }) {
    const { lang, copy: siteCopy, contact: contactSettings } = useLanguage();
    const t = useProductPageCopy().fitment;

    const whatsappText = t.whatsappText
        .replace('{product}', product.name[lang])
        .replace('{sku}', product.sku);
    const whatsappHref = contactWhatsAppHref(
        contactSettings.details.phone,
        whatsappText,
    );

    return (
        <section
            aria-labelledby="fitment-title"
            className="flex flex-col gap-6 border border-line bg-mist/40 p-6 sm:p-7 lg:flex-row lg:items-center lg:justify-between"
        >
            <div className="flex items-start gap-4">
                <span className="hidden h-11 w-11 shrink-0 items-center justify-center bg-brand-soft text-brand sm:flex">
                    <WrenchIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                    <p className="text-brand overline">{t.eyebrow}</p>
                    <h2
                        id="fitment-title"
                        className="headline mt-2 text-xl text-ink sm:text-2xl"
                    >
                        {t.title}
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                        {t.text}
                    </p>
                </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2.5 lg:justify-end">
                <Link
                    href={contact()}
                    className="inline-flex h-11 items-center justify-center gap-2 bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
                >
                    {t.contact}
                </Link>
                <a
                    href={`tel:${siteCopy.topbar.phoneHref}`}
                    className="inline-flex h-11 items-center justify-center gap-2 border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                >
                    <PhoneIcon
                        className="h-4 w-4 text-brand"
                        aria-hidden="true"
                    />
                    {t.call}
                </a>
                <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-2 border border-ink/15 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                >
                    <ChatIcon
                        className="h-4 w-4 text-brand"
                        aria-hidden="true"
                    />
                    {t.whatsapp}
                </a>
            </div>
        </section>
    );
}
