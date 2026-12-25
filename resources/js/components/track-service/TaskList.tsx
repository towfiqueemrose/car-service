import { CheckIcon } from '@/components/icons';
import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import type { PublicTask } from '@/lib/trackService';
import { taskBadge, taskDot } from './toneStyles';

export function TaskList({ tasks }: { tasks: PublicTask[] }) {
    const { lang } = useLanguage();
    const t = trackServiceCopy[lang].tasks;

    return (
        <section
            aria-labelledby="tasks-title"
            className="border border-line bg-white p-6 sm:p-7"
        >
            <p className="text-brand overline">{t.eyebrow}</p>
            <h2
                id="tasks-title"
                className="headline mt-2 text-xl text-ink sm:text-2xl"
            >
                {t.title}
            </h2>

            {tasks.length === 0 ? (
                <p className="mt-5 border border-dashed border-line bg-mist/40 px-5 py-6 text-center text-sm text-muted">
                    {t.empty}
                </p>
            ) : (
                <ul className="mt-5 divide-y divide-line border-t border-line">
                    {tasks.map((task) => (
                        <li
                            key={task.id}
                            className="flex items-center justify-between gap-4 py-3.5"
                        >
                            <span className="flex items-start gap-3 text-[15px] font-medium text-ink">
                                <span
                                    className={`mt-1.5 h-2 w-2 shrink-0 ${taskDot[task.status]}`}
                                    aria-hidden="true"
                                />
                                {task.name[lang]}
                            </span>

                            <span
                                className={`inline-flex shrink-0 items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold sm:text-xs ${taskBadge[task.status]}`}
                            >
                                {task.status === 'done' ? (
                                    <CheckIcon
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                ) : task.status === 'in_progress' ? (
                                    <span
                                        className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-600 motion-reduce:animate-none"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <span
                                        className="h-1.5 w-1.5 rounded-full bg-slate-400"
                                        aria-hidden="true"
                                    />
                                )}
                                {t.status[task.status]}
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            <p className="mt-4 text-xs leading-relaxed text-muted">{t.note}</p>
        </section>
    );
}
