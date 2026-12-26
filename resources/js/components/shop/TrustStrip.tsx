import { ShieldIcon } from '@/components/icons';
import { SERVICE_PAGE_ICON_COMPONENTS } from '@/lib/servicePageSettings';
import { useProductPageCopy } from './ProductPageContent';

export function TrustStrip() {
    const items = useProductPageCopy().trust.items;

    return (
        <ul className="grid gap-6 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, index) => {
                const Icon =
                    SERVICE_PAGE_ICON_COMPONENTS[item.icon] ?? ShieldIcon;

                return (
                    <li
                        key={`${item.icon}-${index}`}
                        className="flex items-start gap-3.5"
                    >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-brand-soft text-brand">
                            <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span>
                            <span className="block text-sm font-semibold text-ink">
                                {item.title}
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-muted">
                                {item.text}
                            </span>
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}
