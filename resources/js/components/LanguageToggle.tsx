import { useEffect, useRef, useState } from 'react';
import { CheckIcon, ChevronDownIcon, GlobeIcon } from '@/components/icons';
import { useLanguage, type Lang } from '@/lib/i18n';

const LANGUAGE_OPTIONS: {
    value: Lang;
    label: string;
    short: string;
    code: string;
}[] = [
    { value: 'bn', label: 'বাংলা', short: 'বাং', code: 'BN' },
    { value: 'en', label: 'English', short: 'EN', code: 'EN' },
];

export function LanguageToggle({ className = '' }: { className?: string }) {
    const { lang, setLang, copy } = useLanguage();
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    const current =
        LANGUAGE_OPTIONS.find((option) => option.value === lang) ??
        LANGUAGE_OPTIONS[0];

    useEffect(() => {
        if (!open) {
            return;
        }

        const onMouseDown = (event: MouseEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener('mousedown', onMouseDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('mousedown', onMouseDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    return (
        <div ref={rootRef} className={`relative ${className}`}>
            <button
                ref={triggerRef}
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-label={copy.nav.switchLang}
                title={copy.nav.switchLang}
                aria-haspopup="menu"
                aria-expanded={open}
                className={`group inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border pr-2.5 pl-1.5 leading-none backdrop-blur-md transition-all duration-300 ${
                    open
                        ? 'border-brand/60 bg-brand/10 text-white shadow-[0_0_0_4px_rgba(255,77,20,0.1)]'
                        : 'border-white/10 bg-white/[0.04] text-white/75 hover:border-white/25 hover:bg-white/[0.08] hover:text-white'
                }`}
            >
                <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                        open
                            ? 'bg-brand text-white'
                            : 'bg-brand/10 text-brand group-hover:bg-brand/20'
                    }`}
                >
                    <GlobeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span
                    className={`text-[11px] font-semibold tracking-[0.08em] ${
                        lang === 'en' ? 'font-en' : ''
                    }`}
                >
                    {current.short}
                </span>
                <ChevronDownIcon
                    className={`h-3.5 w-3.5 shrink-0 text-white/45 transition-transform duration-300 ${
                        open ? 'rotate-180 text-white/80' : ''
                    }`}
                    aria-hidden="true"
                />
            </button>

            {open ? (
                <div
                    role="menu"
                    aria-label={copy.nav.switchLang}
                    className="lang-menu-in absolute top-[calc(100%+10px)] right-0 z-50 w-56 origin-top-right overflow-hidden rounded-2xl border border-white/10 bg-ink-soft/95 p-1.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xl"
                >
                    <p className="px-3 pt-2 pb-1.5 font-en text-[9px] tracking-[0.22em] text-white/35 uppercase">
                        Language
                    </p>
                    {LANGUAGE_OPTIONS.map((option) => {
                        const active = option.value === lang;

                        return (
                            <button
                                key={option.value}
                                type="button"
                                role="menuitemradio"
                                aria-checked={active}
                                onClick={() => {
                                    setLang(option.value);
                                    setOpen(false);
                                }}
                                className={`group/item flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-all duration-200 ${
                                    active
                                        ? 'bg-gradient-to-r from-brand to-brand-strong text-white shadow-lg shadow-brand/25'
                                        : 'text-white/70 hover:bg-white/[0.06] hover:text-white'
                                }`}
                            >
                                <span
                                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-en text-[10px] font-semibold tracking-[0.1em] transition-colors duration-200 ${
                                        active
                                            ? 'bg-white/20 text-white'
                                            : 'bg-white/[0.06] text-white/45 group-hover/item:bg-white/10 group-hover/item:text-white/70'
                                    }`}
                                >
                                    {option.code}
                                </span>
                                <span
                                    className={`flex-1 ${
                                        active ? 'font-medium' : 'font-normal'
                                    } ${
                                        option.value === 'en'
                                            ? 'font-en text-[13px]'
                                            : 'text-sm'
                                    }`}
                                >
                                    {option.label}
                                </span>
                                {active ? (
                                    <CheckIcon
                                        className="h-4 w-4 shrink-0"
                                        aria-hidden="true"
                                    />
                                ) : null}
                            </button>
                        );
                    })}
                </div>
            ) : null}
        </div>
    );
}
