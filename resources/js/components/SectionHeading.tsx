type SectionHeadingProps = {
    eyebrow: string;
    title: string;
    description?: string;
    align?: 'left' | 'center';
    dark?: boolean;
    className?: string;
};

export function SectionHeading({
    eyebrow,
    title,
    description,
    align = 'left',
    dark = false,
    className = '',
}: SectionHeadingProps) {
    const centered = align === 'center';

    return (
        <div
            className={`${centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}
        >
            <p className="eyebrow" data-reveal>
                <span className="h-2 w-2 bg-brand" aria-hidden="true" />
                {eyebrow}
            </p>
            <h2
                className={`headline mt-4 text-[1.7rem] text-balance sm:text-4xl lg:text-[2.65rem] ${
                    dark ? 'text-white' : 'text-ink'
                }`}
                data-reveal
                data-reveal-delay="0.06"
            >
                {title}
            </h2>
            {description ? (
                <p
                    className={`mt-4 text-[15px] leading-relaxed sm:text-base ${
                        dark ? 'text-white/60' : 'text-muted'
                    }`}
                    data-reveal
                    data-reveal-delay="0.12"
                >
                    {description}
                </p>
            ) : null}
        </div>
    );
}
