import { Link, usePage } from '@inertiajs/react';
import { AlertIcon, ArrowRightIcon } from '@/components/icons';
import type { ClientUser } from '@/lib/clientTypes';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import type { PublicJob } from '@/lib/trackService';
import { login } from '@/routes';
import { dashboard as clientDashboard } from '@/routes/client';

type ApprovalAlertProps = {
    job: PublicJob;
};

export function ApprovalAlert({ job }: ApprovalAlertProps) {
    const { lang } = useLanguage();
    const t = trackServiceCopy[lang].approval;
    const { props } = usePage<{
        auth?: { user?: ClientUser | null };
    }>();
    const user = props.auth?.user ?? null;

    if (!job.pendingApproval) {
        return null;
    }

    return (
        <section
            aria-labelledby="approval-alert-title"
            className="flex flex-col gap-5 border border-l-4 border-amber-200 border-l-amber-500 bg-amber-50 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between"
        >
            <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-amber-100 text-amber-700">
                    <AlertIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                    <p className="text-amber-700 overline">{t.eyebrow}</p>
                    <h2
                        id="approval-alert-title"
                        className="headline mt-1.5 text-lg text-amber-950 sm:text-xl"
                    >
                        {t.title}
                    </h2>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-amber-900/80">
                        {t.text}
                    </p>
                </div>
            </div>

            <Link
                href={user ? clientDashboard() : login()}
                className="inline-flex shrink-0 items-center justify-center gap-2 bg-amber-500 px-5 py-3 text-sm font-semibold text-amber-950 transition-colors hover:bg-amber-400"
            >
                {user ? t.ctaAuthenticated : t.cta}
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
        </section>
    );
}
