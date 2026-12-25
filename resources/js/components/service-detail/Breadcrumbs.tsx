import { Link } from '@inertiajs/react';
import { useLanguage } from '@/lib/i18n';
import { serviceDetailCopy } from '@/lib/serviceDetailCopy';
import type { Localized } from '@/lib/serviceTypes';
import { home, services } from '@/routes';

type BreadcrumbsProps = {
    category: Localized;
    title: Localized;
};

export function Breadcrumbs({ category, title }: BreadcrumbsProps) {
    const { lang } = useLanguage();
    const t = serviceDetailCopy[lang].breadcrumb;

    return (
        <nav aria-label={t.aria} className="border-b border-line bg-mist/60">
            <div className="shell py-4">
                <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-muted">
                    <li>
                        <Link
                            href={home()}
                            className="transition-colors hover:text-brand"
                        >
                            {t.home}
                        </Link>
                    </li>
                    <li aria-hidden="true" className="text-muted/40">
                        /
                    </li>
                    <li>
                        <Link
                            href={services()}
                            className="transition-colors hover:text-brand"
                        >
                            {t.services}
                        </Link>
                    </li>
                    <li aria-hidden="true" className="text-muted/40">
                        /
                    </li>
                    <li>
                        <span className="text-ink/70">{category[lang]}</span>
                    </li>
                    <li aria-hidden="true" className="text-muted/40">
                        /
                    </li>
                    <li aria-current="page" className="font-medium text-ink">
                        {title[lang]}
                    </li>
                </ol>
            </div>
        </nav>
    );
}
