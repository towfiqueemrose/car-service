type DetailHeadingProps = {
    id?: string;
    eyebrow: string;
    title: string;
    description?: string;
    className?: string;
};

export function DetailHeading({
    id,
    eyebrow,
    title,
    description,
    className = '',
}: DetailHeadingProps) {
    return (
        <div className={className} data-reveal>
            <p className="text-brand overline">{eyebrow}</p>
            <h2
                id={id}
                className="headline mt-2.5 text-2xl text-ink sm:text-[1.75rem]"
            >
                {title}
            </h2>
            {description ? (
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
                    {description}
                </p>
            ) : null}
        </div>
    );
}
