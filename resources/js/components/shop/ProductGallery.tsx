import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    CloseIcon,
    ZoomInIcon,
} from '@/components/icons';
import { useLanguage } from '@/lib/i18n';
import { productDetailCopy } from '@/lib/productDetailCopy';
import type { ProductImage } from '@/lib/productTypes';

type ProductGalleryProps = {
    images: ProductImage[];
    badge?: string;
};

export function ProductGallery({ images, badge }: ProductGalleryProps) {
    const { lang } = useLanguage();
    const t = productDetailCopy[lang].gallery;

    const [activeIndex, setActiveIndex] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxZoom, setLightboxZoom] = useState(false);
    const [origin, setOrigin] = useState({ x: 50, y: 50 });
    const [hovering, setHovering] = useState(false);
    const closeRef = useRef<HTMLButtonElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    const safeIndex = Math.min(activeIndex, Math.max(images.length - 1, 0));
    const activeImage = images[safeIndex];

    useEffect(() => {
        if (!lightboxOpen) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        closeRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setLightboxOpen(false);
            } else if (event.key === 'ArrowRight' && images.length > 1) {
                setActiveIndex((index) => (index + 1) % images.length);
                setLightboxZoom(false);
            } else if (event.key === 'ArrowLeft' && images.length > 1) {
                setActiveIndex(
                    (index) => (index - 1 + images.length) % images.length,
                );
                setLightboxZoom(false);
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', onKeyDown);
            triggerRef.current?.focus();
        };
    }, [lightboxOpen, images.length]);

    if (!activeImage) {
        return (
            <div className="flex aspect-square w-full items-center justify-center rounded-2xl border border-line bg-mist text-sm text-muted">
                {productDetailCopy[lang].related.empty}
            </div>
        );
    }

    const handleMouseMove = (event: MouseEvent<HTMLButtonElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        setOrigin({
            x: Math.min(100, Math.max(0, x)),
            y: Math.min(100, Math.max(0, y)),
        });
    };

    const goPrev = () => {
        setActiveIndex((index) => (index - 1 + images.length) % images.length);
        setLightboxZoom(false);
    };

    const goNext = () => {
        setActiveIndex((index) => (index + 1) % images.length);
        setLightboxZoom(false);
    };

    return (
        <div>
            <div className="relative">
                <button
                    ref={triggerRef}
                    type="button"
                    onClick={() => {
                        setLightboxZoom(false);
                        setLightboxOpen(true);
                    }}
                    onMouseEnter={() => setHovering(true)}
                    onMouseLeave={() => setHovering(false)}
                    onMouseMove={handleMouseMove}
                    aria-label={t.openZoom}
                    className="relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-2xl border border-line bg-mist"
                >
                    <img
                        src={activeImage.src}
                        alt={activeImage.alt[lang]}
                        width={1000}
                        height={1000}
                        fetchPriority="high"
                        style={{ transformOrigin: `${origin.x}% ${origin.y}%` }}
                        className={`h-full w-full object-cover transition-transform duration-200 ease-out ${
                            hovering ? 'scale-[1.75]' : 'scale-100'
                        }`}
                    />
                    <span
                        className="pointer-events-none absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center bg-white/90 text-ink"
                        aria-hidden="true"
                    >
                        <ZoomInIcon className="h-4 w-4" />
                    </span>
                </button>

                {badge ? (
                    <span className="pointer-events-none absolute top-4 left-4 bg-brand px-3 py-1.5 text-xs font-semibold text-white">
                        {badge}
                    </span>
                ) : null}
            </div>

            {images.length > 1 ? (
                <div
                    className="mt-4 flex gap-2.5 overflow-x-auto pb-1"
                    role="group"
                    aria-label={t.aria}
                >
                    {images.map((image, index) => (
                        <button
                            key={image.src}
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            aria-label={t.thumbLabel.replace(
                                '{n}',
                                String(index + 1),
                            )}
                            aria-pressed={index === safeIndex}
                            className={`h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 bg-mist transition-colors sm:h-24 sm:w-24 ${
                                index === safeIndex
                                    ? 'border-brand'
                                    : 'border-line hover:border-ink/40'
                            }`}
                        >
                            <img
                                src={image.src}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            ) : null}

            <p className="mt-3 flex items-center gap-2 text-xs text-muted">
                <ZoomInIcon
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                />
                {t.zoomHint}
            </p>

            {lightboxOpen ? (
                <div
                    className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-ink/95 p-4 sm:p-8"
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeImage.alt[lang]}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setLightboxOpen(false);
                        }
                    }}
                >
                    <button
                        ref={closeRef}
                        type="button"
                        onClick={() => setLightboxOpen(false)}
                        aria-label={t.close}
                        className="absolute top-4 right-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center border border-white/20 text-white transition-colors hover:border-brand hover:bg-brand sm:top-6 sm:right-6"
                    >
                        <CloseIcon className="h-5 w-5" aria-hidden="true" />
                    </button>

                    {images.length > 1 ? (
                        <>
                            <button
                                type="button"
                                onClick={goPrev}
                                aria-label={t.prev}
                                className="absolute left-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center border border-white/20 text-white transition-colors hover:border-brand hover:bg-brand sm:left-6"
                            >
                                <ChevronLeftIcon
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </button>
                            <button
                                type="button"
                                onClick={goNext}
                                aria-label={t.next}
                                className="absolute right-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center border border-white/20 text-white transition-colors hover:border-brand hover:bg-brand sm:right-6"
                            >
                                <ChevronRightIcon
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </button>
                        </>
                    ) : null}

                    <button
                        type="button"
                        onClick={() => setLightboxZoom((zoom) => !zoom)}
                        aria-label={lightboxZoom ? t.zoomOut : t.zoomIn}
                        aria-pressed={lightboxZoom}
                        className={`max-h-full max-w-full cursor-zoom-in overflow-hidden rounded-xl border border-white/10 bg-white transition-transform duration-300 outline-none ${
                            lightboxZoom ? 'scale-[1.7] cursor-zoom-out' : ''
                        }`}
                    >
                        <img
                            src={activeImage.src}
                            alt={activeImage.alt[lang]}
                            className="max-h-[82vh] w-auto max-w-[88vw] object-contain"
                        />
                    </button>

                    <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-4 text-xs text-white/75 sm:bottom-6">
                        <span className="font-en tracking-[0.14em]">
                            {t.counter
                                .replace('{current}', String(safeIndex + 1))
                                .replace('{total}', String(images.length))}
                        </span>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
