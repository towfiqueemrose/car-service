import { Link, usePage } from '@inertiajs/react';
import { ArrowRightIcon } from '@/components/icons';
import type { ClientUser } from '@/lib/clientTypes';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import { login } from '@/routes';
import { dashboard as clientDashboard } from '@/routes/client';

export function ClientPortalPrompt() {
    const { lang } = useLanguage();
    const t = trackServiceCopy[lang].portal;
    const { props } = usePage<{
        auth?: { user?: ClientUser | null };
    }>();
    const user = props.auth?.user ?? null;

    return (
        <div className="flex flex-col items-start justify-between gap-3 border border-dashed border-line bg-mist/40 px-5 py-4 text-sm text-muted sm:flex-row sm:items-center">
            <span>{t.text}</span>
            <Link
                href={user ? clientDashboard() : login()}
                className="group inline-flex shrink-0 items-center gap-2 font-semibold text-brand transition-colors hover:text-ink"
            >
                {user ? t.ctaAuthenticated : t.cta}
                <ArrowRightIcon
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                />
            </Link>
        </div>
    );
}
