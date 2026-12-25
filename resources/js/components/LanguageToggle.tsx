import { GlobeIcon } from '@/components/icons';
import { useLanguage } from '@/lib/i18n';

export function LanguageToggle({ className = '' }: { className?: string }) {
    const { lang, toggleLang, copy } = useLanguage();

    return (
        <button
            type="button"
            onClick={toggleLang}
            aria-label={copy.nav.switchLang}
            title={copy.nav.switchLang}
            className={`inline-flex h-9 cursor-pointer items-center gap-1 border border-white/15 px-1.5 text-[11px] leading-none text-white/55 transition-colors hover:border-brand/70 hover:text-white ${className}`}
        >
            <GlobeIcon className="mx-0.5 h-3.5 w-3.5 text-brand" />
            <span
                className={`px-1.5 py-1 transition-colors ${lang === 'bn' ? 'bg-brand text-white' : ''}`}
            >
                বাং
            </span>
            <span
                className={`px-1.5 py-1 font-en tracking-[0.08em] transition-colors ${lang === 'en' ? 'bg-brand text-white' : ''}`}
            >
                EN
            </span>
        </button>
    );
}
