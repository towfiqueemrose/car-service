import { useLanguage } from '@/lib/i18n';

type StatsRowProps = {
    dark?: boolean;
    className?: string;
};

export function StatsRow({ dark = false, className = '' }: StatsRowProps) {
    const { copy } = useLanguage();

    return (
        <dl
            className={`grid grid-cols-2 gap-x-6 gap-y-8 sm:gap-x-10 lg:grid-cols-4 ${className}`}
        >
            {copy.stats.map((stat, index) => (
                <div
                    key={stat.label}
                    data-reveal
                    data-reveal-delay={String((index % 4) * 0.07)}
                    className={`flex flex-col border-l-2 pl-5 ${
                        dark ? 'border-white/15' : 'border-line'
                    }`}
                >
                    <dt
                        className={`order-2 mt-2 text-sm ${
                            dark ? 'text-white/55' : 'text-muted'
                        }`}
                    >
                        {stat.label}
                    </dt>
                    <dd
                        className={`headline order-1 text-4xl sm:text-5xl ${
                            dark ? 'text-white' : 'text-ink'
                        }`}
                    >
                        <span
                            data-count={stat.value}
                            data-decimals={stat.decimals ?? 0}
                        >
                            0
                        </span>
                        <span className="text-brand">{stat.suffix}</span>
                    </dd>
                </div>
            ))}
        </dl>
    );
}
