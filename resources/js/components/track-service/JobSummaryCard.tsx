import { ClockIcon, PhoneIcon, ShieldIcon } from '@/components/icons';
import { formatDateTime } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import type { PublicJob } from '@/lib/trackService';

export function JobSummaryCard({ job }: { job: PublicJob }) {
    const { lang } = useLanguage();
    const t = trackServiceCopy[lang].summary;

    const vehicleLabel = `${job.vehicle.brand} ${job.vehicle.model}`;

    return (
        <aside
            aria-labelledby="job-summary-title"
            className="border border-t-4 border-line border-t-brand bg-white p-6 sm:p-7"
        >
            <p className="text-brand overline">{t.eyebrow}</p>
            <h2
                id="job-summary-title"
                className="headline mt-2 text-xl text-ink sm:text-[1.35rem]"
            >
                {t.title}
            </h2>

            <dl className="mt-5 divide-y divide-line border-y border-line">
                <div className="py-3.5">
                    <dt className="text-muted overline">{t.vehicle}</dt>
                    <dd className="mt-1.5 text-[15px] font-semibold text-ink">
                        {vehicleLabel}
                    </dd>
                </div>

                <div className="py-3.5">
                    <dt className="text-muted overline">{t.registration}</dt>
                    <dd className="mt-1.5 font-en text-sm font-semibold tracking-[0.06em] text-ink">
                        {job.vehicle.registration}
                    </dd>
                </div>

                <div className="py-3.5">
                    <dt className="text-muted overline">{t.phone}</dt>
                    <dd className="mt-1.5 font-en text-[15px] font-semibold text-ink">
                        {job.maskedPhone}
                    </dd>
                </div>

                <div className="grid gap-4 py-3.5 sm:grid-cols-2">
                    <div>
                        <dt className="text-muted overline">{t.checkIn}</dt>
                        <dd className="mt-1.5 text-sm font-medium text-ink">
                            {formatDateTime(job.checkInAt, lang)}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-muted overline">{t.eta}</dt>
                        <dd className="mt-1.5 inline-flex items-center gap-2 text-sm font-semibold text-ink">
                            <ClockIcon
                                className="h-4 w-4 shrink-0 text-brand"
                                aria-hidden="true"
                            />
                            {job.eta ? formatDateTime(job.eta, lang) : '—'}
                        </dd>
                    </div>
                </div>

                <div className="py-3.5">
                    <dt className="text-muted overline">{t.advisor}</dt>
                    <dd className="mt-1.5">
                        <p className="text-[15px] font-semibold text-ink">
                            {job.advisor.name[lang]}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                            {job.advisor.role[lang]}
                        </p>
                        <a
                            href={`tel:${job.advisor.phone}`}
                            className="mt-3 inline-flex items-center gap-2 border border-line bg-white px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                        >
                            <PhoneIcon
                                className="h-3.5 w-3.5 text-brand"
                                aria-hidden="true"
                            />
                            {t.callAdvisor}
                        </a>
                    </dd>
                </div>
            </dl>

            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
                <ShieldIcon
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                    aria-hidden="true"
                />
                {t.privacyNote}
            </p>
        </aside>
    );
}
