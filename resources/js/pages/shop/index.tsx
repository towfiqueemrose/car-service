import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PageHero } from '@/components/PageHero';
import { ProductCard } from '@/components/shop/ProductCard';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { useLanguage } from '@/lib/i18n';
import { productDetailCopy } from '@/lib/productDetailCopy';
import type { ProductSummary } from '@/lib/productTypes';

type ShopIndexProps = {
    products: ProductSummary[];
};

function ShopIndex({ products }: ShopIndexProps) {
    const { lang } = useLanguage();
    const t = productDetailCopy[lang].shopIndex;
    const scopeRef = useReveal<HTMLDivElement>();

    return (
        <div ref={scopeRef}>
            <Head title={t.metaTitle}>
                <meta name="description" content={t.metaDescription} />
            </Head>

            <PageHero
                eyebrow={t.eyebrow}
                title={t.title}
                description={t.subtitle}
            />

            <section className="py-14 sm:py-16 lg:py-20">
                <div className="shell">
                    {products.length === 0 ? (
                        <p className="border border-dashed border-line bg-mist/40 px-5 py-10 text-center text-sm text-muted">
                            {t.empty}
                        </p>
                    ) : (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {products.map((product, index) => (
                                <div
                                    key={product.slug}
                                    className="h-full"
                                    data-reveal
                                    data-reveal-delay={String(
                                        (index % 3) * 0.06,
                                    )}
                                >
                                    <ProductCard product={product} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

ShopIndex.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default ShopIndex;
