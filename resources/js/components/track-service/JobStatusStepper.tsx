import { CheckIcon } from '@/components/icons';
import { formatDateTime } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import {
    JOB_STAGES,
    getStageIndex,
    getStageTone,
    type JobStageKey,
    type PublicJob,
    type StageTone,
} from '@/lib/trackService';
import { toneDot } from './toneStyles';

type StageState = 'done' | 'current' | 'upcoming';

type StageMeta = {
    state: StageState;
    tone: StageTone;
};

const nodeClass: Record<'done' | 'upcoming' | StageTone, string> = {
    done: 'border-emerald-600 bg-emerald-600 text-white',
    upcoming: 'border-line bg-white font-en text-[11px] text-muted/70',
    indigo: 'border-indigo-600 bg-white text-indigo-700 ring-4 ring-indigo-100',
    amber: 'border-amber-500 bg-amber-50 text-amber-700 ring-4 ring-amber-100',
    emerald:
        'border-emerald-600 bg-emerald-600 text-white ring-4 ring-emerald-100',
    red: 'border-red-600 bg-red-50 text-red-700 ring-4 ring-red-100',
};

const toneTextClass: Record<StageTone, string> = {
    indigo: 'text-indigo-700',
    amber: 'text-amber-700',
    emerald: 'text-emerald-700',
    red: 'text-red-700',
};

function stageMeta(job: PublicJob, index: number): StageMeta {
    const currentIndex = getStageIndex(job.status);

    if (index < currentIndex) {
        return { state: 'done', tone: 'emerald' };
    }

    if (index > currentIndex) {
        return { state: 'upcoming', tone: 'emerald' };
    }

    return { state: 'current', tone: getStageTone(job.status) };
}

export function JobStatusStepper({ job }: { job: PublicJob }) {
    const { lang } = useLanguage();
    const copy = trackServiceCopy[lang];
    const t = copy.result;
    const currentIndex = getStageIndex(job.status);
    const lastIndex = JOB_STAGES.length - 1;

    if (job.status === 'cancelled') {
        return (
            <section
                aria-labelledby="timeline-title"
                className="border border-red-200 bg-red-50 p-6 sm:p-7"
            >
                <p className="text-red-700 overline">{t.timelineTitle}</p>
                <h2 id="timeline-title" className="sr-only">
                    {t.timelineTitle}
                </h2>
                <p className="mt-3 text-base font-semibold text-red-800">
                    {copy.status.cancelled}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-red-700">
                    {t.cancelledNotice}
                </p>
                {job.cancelReason ? (
                    <p className="mt-2 text-sm text-red-700/80">
                        {job.cancelReason}
                    </p>
                ) : null}
            </section>
        );
    }

    const nodeFor = (stage: JobStageKey, index: number, meta: StageMeta) => {
        if (meta.state === 'done') {
            return <CheckIcon className="h-4 w-4" aria-hidden="true" />;
        }

        if (meta.state === 'current' && meta.tone === 'emerald') {
            return <CheckIcon className="h-4 w-4" aria-hidden="true" />;
        }

        if (meta.state === 'current') {
            return (
                <span
                    className={`h-2 w-2 rounded-full ${toneDot[meta.tone]} animate-pulse motion-reduce:animate-none`}
                    aria-hidden="true"
                />
            );
        }

        return index + 1;
    };

    const nodeClassName = (meta: StageMeta) =>
        meta.state === 'upcoming'
            ? nodeClass.upcoming
            : meta.state === 'done'
              ? nodeClass.done
              : nodeClass[meta.tone];

    const stateText = (stage: JobStageKey, meta: StageMeta) => {
        const timestamp = job.timestamps[stage]
            ? formatDateTime(job.timestamps[stage] as string, lang)
            : '';

        if (meta.state === 'done') {
            return {
                text: timestamp || copy.stageStates.done,
                className: 'text-muted',
            };
        }

        if (meta.state === 'current') {
            const chip =
                meta.tone === 'amber'
                    ? copy.stageStates.approval
                    : copy.stageStates.current;

            return {
                text: timestamp ? `${chip} · ${timestamp}` : chip,
                className: `${toneTextClass[meta.tone]} font-semibold`,
            };
        }

        return { text: copy.stageStates.upcoming, className: 'text-muted/70' };
    };

    const labelClass = (meta: StageMeta) =>
        meta.state === 'upcoming'
            ? 'text-muted'
            : meta.state === 'current'
              ? 'font-semibold text-ink'
              : 'text-ink/85';

    return (
        <section
            aria-labelledby="timeline-title"
            className="border border-line bg-white p-6 sm:p-7"
        >
            <p className="text-brand overline">{t.timelineTitle}</p>
            <h2 id="timeline-title" className="sr-only">
                {t.timelineTitle}
            </h2>

            {/* Desktop horizontal stepper */}
            <ol
                aria-label={t.timelineAria}
                className="mt-6 hidden md:grid md:grid-cols-8"
            >
                {JOB_STAGES.map((stage, index) => {
                    const meta = stageMeta(job, index);
                    const status = stateText(stage, meta);

                    return (
                        <li
                            key={stage}
                            aria-current={
                                meta.state === 'current' ? 'step' : undefined
                            }
                            className="relative pr-3"
                        >
                            {index < lastIndex ? (
                                <span
                                    className={`absolute top-[17px] right-0 left-[44px] h-[2px] ${
                                        index < currentIndex
                                            ? 'bg-emerald-500/70'
                                            : 'bg-line'
                                    }`}
                                    aria-hidden="true"
                                />
                            ) : null}

                            <span
                                className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 ${nodeClassName(meta)}`}
                            >
                                {nodeFor(stage, index, meta)}
                            </span>

                            <p
                                className={`mt-3 text-[13px] leading-snug ${labelClass(meta)}`}
                            >
                                {copy.status[stage]}
                            </p>
                            <p
                                className={`mt-1 text-[11px] leading-snug ${status.className}`}
                            >
                                {status.text}
                            </p>
                        </li>
                    );
                })}
            </ol>

            {/* Mobile vertical timeline */}
            <ol aria-label={t.timelineAria} className="mt-6 md:hidden">
                {JOB_STAGES.map((stage, index) => {
                    const meta = stageMeta(job, index);
                    const status = stateText(stage, meta);

                    return (
                        <li
                            key={stage}
                            aria-current={
                                meta.state === 'current' ? 'step' : undefined
                            }
                            className="relative flex gap-4 pb-6 last:pb-0"
                        >
                            {index < lastIndex ? (
                                <span
                                    className={`absolute top-9 bottom-0 left-[17px] w-[2px] ${
                                        index < currentIndex
                                            ? 'bg-emerald-500/70'
                                            : 'bg-line'
                                    }`}
                                    aria-hidden="true"
                                />
                            ) : null}

                            <span
                                className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${nodeClassName(meta)}`}
                            >
                                {nodeFor(stage, index, meta)}
                            </span>

                            <div className="min-w-0 pt-1">
                                <p
                                    className={`text-sm leading-snug ${labelClass(meta)}`}
                                >
                                    {copy.status[stage]}
                                </p>
                                <p
                                    className={`mt-1 text-xs leading-snug ${status.className}`}
                                >
                                    {status.text}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
