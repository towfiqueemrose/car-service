import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef } from 'react';

const useIsomorphicLayoutEffect =
    typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Choreographed entrance for the home hero: masked word reveal, staggered copy,
 * backdrop settle + slow drift, and floating stat badges. Runs once per mount.
 */
export function useHeroIntro<T extends HTMLElement = HTMLElement>() {
    const scopeRef = useRef<T>(null);

    useIsomorphicLayoutEffect(() => {
        const scope = scopeRef.current;

        if (!scope) {
            return;
        }

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const context = gsap.context(() => {
            const timeline = gsap.timeline({
                defaults: { ease: 'power3.out' },
                delay: 0.1,
            });

            timeline
                // Backdrop: fade in with a gentle zoom-out, then breathe forever.
                .fromTo(
                    '[data-hero="bg"]',
                    { autoAlpha: 0, scale: 1.16 },
                    {
                        autoAlpha: 0.25,
                        scale: 1.05,
                        duration: 2.2,
                        ease: 'power2.out',
                    },
                    0,
                )
                .to(
                    '[data-hero="bg"]',
                    {
                        scale: 1.11,
                        duration: 16,
                        ease: 'sine.inOut',
                        repeat: -1,
                        yoyo: true,
                    },
                    2.2,
                )
                .fromTo(
                    '[data-hero="glow"]',
                    { autoAlpha: 0, scale: 0.7 },
                    {
                        autoAlpha: 1,
                        scale: 1,
                        duration: 1.8,
                        ease: 'power2.out',
                    },
                    0.1,
                )
                .to(
                    '[data-hero="glow"]',
                    {
                        autoAlpha: 0.65,
                        scale: 1.12,
                        duration: 5.5,
                        ease: 'sine.inOut',
                        repeat: -1,
                        yoyo: true,
                    },
                    2,
                )
                // Copy: eyebrow, masked words, description, buttons, live note.
                .fromTo(
                    '[data-hero="eyebrow"]',
                    { autoAlpha: 0, y: 16 },
                    { autoAlpha: 1, y: 0, duration: 0.6 },
                    0.12,
                )
                .fromTo(
                    '[data-hero="word"]',
                    { yPercent: 130 },
                    {
                        yPercent: 0,
                        duration: 1.05,
                        stagger: 0.05,
                        ease: 'expo.out',
                    },
                    0.2,
                )
                .fromTo(
                    '[data-hero="desc"]',
                    { autoAlpha: 0, y: 22 },
                    { autoAlpha: 1, y: 0, duration: 0.7 },
                    0.52,
                )
                .fromTo(
                    '[data-hero="cta"] > *',
                    { autoAlpha: 0, y: 22 },
                    { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1 },
                    0.66,
                )
                .fromTo(
                    '[data-hero="note"]',
                    { autoAlpha: 0, y: 14 },
                    { autoAlpha: 1, y: 0, duration: 0.5 },
                    0.86,
                )
                // 3D wheel stage + floating badges.
                .fromTo(
                    '[data-hero="visual"]',
                    { autoAlpha: 0, scale: 0.86 },
                    {
                        autoAlpha: 1,
                        scale: 1,
                        duration: 1.4,
                        ease: 'expo.out',
                    },
                    0.28,
                )
                .fromTo(
                    '[data-hero="badge"]',
                    { autoAlpha: 0, y: 20, scale: 0.9 },
                    {
                        autoAlpha: 1,
                        y: 0,
                        scale: 1,
                        duration: 0.7,
                        stagger: 0.16,
                        ease: 'back.out(1.5)',
                    },
                    0.92,
                );
        }, scope);

        return () => context.revert();
    }, []);

    return scopeRef;
}
