import type { Lang } from '@/lib/i18n';

export function formatTaka(amount: number, lang: Lang): string {
    const formatted = new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
        maximumFractionDigits: 0,
    }).format(amount);

    return `৳${formatted}`;
}

export function formatNumber(value: number, lang: Lang): string {
    return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US').format(
        value,
    );
}

export function formatDateTime(
    iso: string | null | undefined,
    lang: Lang,
): string {
    if (!iso) {
        return '—';
    }

    const date = new Date(iso);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    }).format(date);
}

export function formatDate(iso: string, lang: Lang): string {
    const date = new Date(iso);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(date);
}
