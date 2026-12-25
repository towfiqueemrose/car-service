import {
    ChatIcon,
    CreditCardIcon,
    RotateCcwIcon,
    ShieldIcon,
} from '@/components/icons';
import { useLanguage } from '@/lib/i18n';
import { productDetailCopy } from '@/lib/productDetailCopy';

const icons = [ShieldIcon, ChatIcon, RotateCcwIcon, CreditCardIcon];

export function TrustStrip() {
    const { lang } = useLanguage();
    const items = productDetailCopy[lang].trust.items;

    return (
        <ul className="grid gap-6 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, index) => {
                const Icon = icons[index] ?? ShieldIcon;

                return (
                    <li key={item.title} className="flex items-start gap-3.5">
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
