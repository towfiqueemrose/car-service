import { Link } from '@inertiajs/react';
import { ArrowRightIcon, PhoneIcon } from '@/components/icons';
import { useLanguage } from '@/lib/i18n';
import { booking } from '@/routes';

export function CTABand() {
    const { copy } = useLanguage();

    return (
        <section className="relative overflow-hidden bg-ink text-white">
            <img
                src="/images/car-camaro.jpg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-40"
            />
            <div
                className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/45"
                aria-hidden="true"
            />
            <div
                className="absolute top-1/2 -right-24 hidden h-[420px] w-[420px] -translate-y-1/2 rounded-full border-[28px] border-brand/20 lg:block"
                aria-hidden="true"
            />
            <div
                className="absolute top-1/2 -right-8 hidden h-[300px] w-[300px] -translate-y-1/2 rounded-full border border-white/10 lg:block"
                aria-hidden="true"
            />

            <div className="shell relative py-20 sm:py-24 lg:py-28">
                <div className="max-w-2xl" data-reveal>
                    <p className="eyebrow">
                        <span className="h-2 w-2 bg-brand" aria-hidden="true" />
                        {copy.cta.eyebrow}
                    </p>
                    <h2 className="headline mt-4 text-[1.8rem] text-balance text-white sm:text-4xl lg:text-[2.9rem]">
                        {copy.cta.title}
                    </h2>
                    <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/70 sm:text-base">
                        {copy.cta.text}
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            href={booking()}
                            className="btn btn-primary group"
                        >
                            {copy.cta.primary}
                            <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                        <a
                            href={`tel:${copy.topbar.phoneHref}`}
                            className="btn btn-outline"
                        >
                            <PhoneIcon className="h-4 w-4" />
                            {copy.cta.secondary}
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
