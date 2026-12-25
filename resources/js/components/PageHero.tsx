type PageHeroProps = {
    eyebrow: string;
    title: string;
    description: string;
};

export function PageHero({ eyebrow, title, description }: PageHeroProps) {
    return (
        <section className="relative overflow-hidden bg-ink text-white">
            <div
                className="grid-lines absolute inset-0 opacity-60"
                aria-hidden="true"
            />
            <div
                className="absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full border-[36px] border-brand/15"
                aria-hidden="true"
            />
            <div
                className="absolute -top-20 -right-20 h-[360px] w-[360px] rounded-full border-[10px] border-white/5"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-brand/10 blur-[100px]"
                aria-hidden="true"
            />

            <div className="shell relative pt-14 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
                <div className="max-w-3xl" data-reveal>
                    <p className="eyebrow">
                        <span className="h-2 w-2 bg-brand" aria-hidden="true" />
                        {eyebrow}
                    </p>
                    <h1 className="headline mt-5 text-[2.1rem] text-balance text-white sm:text-5xl lg:text-[3.4rem]">
                        {title}
                    </h1>
                    <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-white/65 sm:text-base">
                        {description}
                    </p>
                </div>
            </div>

            <div className="hazard h-1.5 w-full" aria-hidden="true" />
        </section>
    );
}
