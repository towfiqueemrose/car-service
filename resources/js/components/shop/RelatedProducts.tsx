import { DetailHeading } from '@/components/service-detail/DetailHeading';
import { EmptyState } from '@/components/service-detail/EmptyState';
import { useLanguage } from '@/lib/i18n';
import { productDetailCopy } from '@/lib/productDetailCopy';
import type { ProductSummary } from '@/lib/productTypes';
import { ProductCard } from './ProductCard';

export function RelatedProducts({ products }: { products: ProductSummary[] }) {
    const { lang } = useLanguage();
    const t = productDetailCopy[lang].related;

    return (
        <section aria-labelledby="related-products-title">
            <DetailHeading
                id="related-products-title"
                eyebrow={t.eyebrow}
                title={t.title}
                description={t.subtitle}
            />

            {products.length === 0 ? (
                <EmptyState text={t.empty} />
            ) : (
                <div
                    className={`mt-8 grid gap-5 sm:grid-cols-2 ${
                        products.length >= 4
                            ? 'lg:grid-cols-4'
                            : 'lg:grid-cols-3'
                    }`}
                >
                    {products.map((product) => (
                        <ProductCard key={product.slug} product={product} />
                    ))}
                </div>
            )}
        </section>
    );
}
