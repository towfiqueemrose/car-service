import { usePage } from '@inertiajs/react';
import { resolveBranding } from '@/lib/branding';

export function LogoMark({
    src,
    className = 'h-12 w-12 shrink-0',
}: {
    src?: string | null;
    className?: string;
}) {
    if (src) {
        return (
            <img src={src} alt="" className={`${className} object-contain`} />
        );
    }

    return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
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
    );
}

export function Logo() {
    const { props } = usePage<{ branding?: unknown }>();
    const branding = resolveBranding(props.branding);

    return (
        <span className="inline-flex items-center">
            <LogoMark
                src={branding.logo}
                className={
                    branding.logo
                        ? 'h-12 w-auto max-w-[220px] shrink-0'
                        : 'h-12 w-12 shrink-0'
                }
            />
        </span>
    );
}
