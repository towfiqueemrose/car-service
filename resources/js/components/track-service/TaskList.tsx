import { useLanguage } from '@/lib/i18n';
import { trackServiceCopy } from '@/lib/trackServiceCopy';
import type { PublicTask } from '@/lib/trackService';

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
                            className="flex items-start gap-3 py-3.5 text-[15px] font-medium text-ink"
                        >
                            <span
                                className="mt-1.5 h-2 w-2 shrink-0 bg-slate-400"
                                aria-hidden="true"
                            />
                            {task.name[lang]}
                        </li>
                    ))}
                </ul>
            )}

            <p className="mt-4 text-xs leading-relaxed text-muted">{t.note}</p>
        </section>
    );
}
