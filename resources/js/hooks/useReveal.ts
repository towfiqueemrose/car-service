import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/lib/i18n';

if (typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
}

/**
 * Scroll-triggered reveals + number counters for the current page.
 * Elements opt in with `data-reveal` (optional `data-reveal-delay`)
 * and `data-count` (optional `data-decimals`).
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>() {
    const scopeRef = useRef<T>(null);
    const { lang } = useLanguage();

    useEffect(() => {
        const scope = scopeRef.current;

        if (!scope) {
            return;
        }

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const context = gsap.context(() => {
            scope
                .querySelectorAll<HTMLElement>('[data-reveal]')
                .forEach((element) => {
                    const delay = Number(element.dataset.revealDelay ?? 0);

                    gsap.fromTo(
                        element,
                        { autoAlpha: 0, y: 28 },
                        {
                            autoAlpha: 1,
                            y: 0,
                            duration: 0.8,
                            delay,
                            ease: 'power3.out',
                            scrollTrigger: {
                                trigger: element,
                                start: 'top 88%',
                                once: true,
                            },
                        },
                    );
                });

            scope
                .querySelectorAll<HTMLElement>('[data-count]')
                .forEach((element) => {
                    const target = Number(element.dataset.count ?? 0);
                    const decimals = Number(element.dataset.decimals ?? 0);
                    const counter = { value: 0 };

                    gsap.to(counter, {
                        value: target,
                        duration: 1.6,
                        ease: 'power2.out',
                        scrollTrigger: {
                            trigger: element,
                            start: 'top 92%',
                            once: true,
                        },
                        onUpdate: () => {
                            element.textContent =
                                counter.value.toFixed(decimals);
                        },
                    });
                });
        }, scope);

        return () => context.revert();
    }, []);

    // Copy length and deferred content change layout, so keep trigger positions fresh.
    useEffect(() => {
        let frame = 0;

        const scheduleRefresh = () => {
            window.cancelAnimationFrame(frame);
            frame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
        };

        scheduleRefresh();
        window.addEventListener('load', scheduleRefresh);

        const observer = new ResizeObserver(scheduleRefresh);
        observer.observe(document.body);

        return () => {
            window.cancelAnimationFrame(frame);
            window.removeEventListener('load', scheduleRefresh);
            observer.disconnect();
        };
    }, [lang]);

    return scopeRef;
}
