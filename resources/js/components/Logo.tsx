import { useLanguage } from '@/lib/i18n';

export function Logo() {
    const { copy } = useLanguage();

    return (
        <span className="flex items-center gap-3">
            <svg
                viewBox="0 0 40 40"
                className="h-9 w-9 shrink-0"
                aria-hidden="true"
            >
                <path
                    d="M20 2.5 35.2 11v18L20 37.5 4.8 29V11L20 2.5Z"
                    fill="#ff4d14"
                />
                <path
                    d="M20 9.5 29.5 15v10L20 30.5 10.5 25V15L20 9.5Z"
                    fill="#0e1013"
                />
                <path
                    d="M22.8 12.5 15 21.6h4.6L17.2 28l7.8-9.4h-4.8l2.6-6.1Z"
                    fill="#ffffff"
                />
            </svg>
            <span className="flex flex-col leading-none">
                <span className="font-en text-[19px] font-normal tracking-[0.18em] text-white uppercase">
                    {copy.brand.name}
                </span>
                <span className="brand-tagline mt-1.5 hidden text-[9px] font-medium text-white/50 sm:block">
                    {copy.brand.tagline}
                </span>
            </span>
        </span>
    );
}
