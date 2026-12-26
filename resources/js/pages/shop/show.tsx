import { Deferred, Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { FitmentCallout } from '@/components/shop/FitmentCallout';
import { FrequentlyBought } from '@/components/shop/FrequentlyBought';
import { ProductGallery } from '@/components/shop/ProductGallery';
import { ProductPageSettingsProvider } from '@/components/shop/ProductPageContent';
import { ProductSummary as ProductPurchasePanel } from '@/components/shop/ProductSummary';
import { ProductTabs } from '@/components/shop/ProductTabs';
import { RelatedProducts } from '@/components/shop/RelatedProducts';
import { ReviewsSection } from '@/components/shop/ReviewsSection';
import {
    FbtSkeleton,
    RelatedSkeleton,
    ReviewsSkeleton,
} from '@/components/shop/Skeletons';
import { TrustStrip } from '@/components/shop/TrustStrip';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { formatNumber } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import { productDetailCopy } from '@/lib/productDetailCopy';
import type { ProductPageOverrides } from '@/lib/productPageSettings';
import {
    discountPercent,
    effectivePrice,
    type ProductDetail,
    type ProductReview,
    type ProductSummary,
} from '@/lib/productTypes';
import { home } from '@/routes';
import { index as shopIndex, show as shopShow } from '@/routes/shop';

type ShopShowProps = {
    product: ProductDetail;
    pageSettings?: ProductPageOverrides;
    reviews?: ProductReview[];
    relatedProducts?: ProductSummary[];
    frequentlyBought?: ProductSummary[];
};

function ShopShow({
    product,
    pageSettings,
    reviews,
    relatedProducts,
    frequentlyBought,
}: ShopShowProps) {
    const { lang } = useLanguage();
    const copy = productDetailCopy[lang];
    const scopeRef = useReveal<HTMLDivElement>();
    const percent = discountPercent(product);
    const price = effectivePrice(product);

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name[lang],
        sku: product.sku,
        brand: { '@type': 'Brand', name: product.brand },
        image: product.images.map((image) => image.src),
        description: product.shortDescription[lang],
        offers: {
            '@type': 'Offer',
            priceCurrency: 'BDT',
            price,
            availability:
                product.stockStatus === 'out_of_stock'
                    ? 'https://schema.org/OutOfStock'
                    : 'https://schema.org/InStock',
            url: shopShow(product.slug).url,
        },
        aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating.average,
            reviewCount: product.rating.count,
        },
    };

    return (
        <ProductPageSettingsProvider settings={pageSettings}>
            <div ref={scopeRef}>
                <Head title={product.metaTitle[lang]}>
                    <meta
                        name="description"
                        content={product.metaDescription[lang]}
                    />
                    <meta
                        property="og:title"
                        content={product.metaTitle[lang]}
                    />
                    <meta
                        property="og:description"
                        content={product.metaDescription[lang]}
                    />
                    <meta property="og:type" content="product" />
                    <script
                        type="application/ld+json"
                        dangerouslySetInnerHTML={{
                            __html: JSON.stringify(jsonLd),
                        }}
                    />
                </Head>

                <nav
                    aria-label={copy.breadcrumb.aria}
                    className="border-b border-line bg-mist/60"
                >
                    <div className="shell py-4">
                        <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-muted">
                            <li>
                                <Link
                                    href={home()}
                                    className="transition-colors hover:text-brand"
                                >
                                    {copy.breadcrumb.home}
                                </Link>
                            </li>
                            <li aria-hidden="true" className="text-muted/40">
                                /
                            </li>
                            <li>
                                <Link
                                    href={shopIndex()}
                                    className="transition-colors hover:text-brand"
                                >
                                    {copy.breadcrumb.shop}
                                </Link>
                            </li>
                            <li aria-hidden="true" className="text-muted/40">
                                /
                            </li>
                            <li>
                                <span className="text-ink/70">
                                    {product.category[lang]}
                                </span>
                            </li>
                            <li aria-hidden="true" className="text-muted/40">
                                /
                            </li>
                            <li
                                aria-current="page"
                                className="font-medium text-ink"
                            >
                                {product.name[lang]}
                            </li>
                        </ol>
                    </div>
                </nav>

                <section className="py-8 sm:py-10 lg:py-12">
                    <div className="shell grid gap-8 lg:grid-cols-12 lg:gap-12">
                        <div className="min-w-0 lg:col-span-7" data-reveal>
                            <ProductGallery
                                images={product.images}
                                badge={
                                    product.discountPrice
                                        ? `-${formatNumber(percent, lang)}%`
                                        : undefined
                                }
                            />
                        </div>
                        <div
                            className="min-w-0 lg:col-span-5"
                            data-reveal
                            data-reveal-delay="0.08"
                        >
                            <ProductPurchasePanel product={product} />
                        </div>
                    </div>

                    <div className="shell mt-8 lg:mt-10">
                        <FitmentCallout product={product} />
                    </div>
                </section>

                <section className="border-t border-line bg-mist/30 py-10 lg:py-14">
                    <div className="shell">
                        <ProductTabs product={product} />
                    </div>
                </section>

                <section className="py-12 sm:py-14 lg:py-16">
                    <div className="shell space-y-14 lg:space-y-16">
                        <Deferred
                            data="reviews"
                            fallback={
                                <ReviewsSkeleton label={copy.loading.reviews} />
                            }
                        >
                            {() => (
                                <ReviewsSection
                                    product={product}
                                    reviews={reviews ?? []}
                                />
                            )}
                        </Deferred>

                        <Deferred
                            data="frequentlyBought"
                            fallback={<FbtSkeleton label={copy.loading.fbt} />}
                        >
                            {() => (
                                <FrequentlyBought
                                    product={product}
                                    items={frequentlyBought ?? []}
                                />
                            )}
                        </Deferred>

                        <Deferred
                            data="relatedProducts"
                            fallback={
                                <RelatedSkeleton label={copy.loading.related} />
                            }
                        >
                            {() => (
                                <RelatedProducts
                                    products={relatedProducts ?? []}
                                />
                            )}
                        </Deferred>

                        <TrustStrip />
                    </div>
                </section>
            </div>
        </ProductPageSettingsProvider>
    );
}

ShopShow.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default ShopShow;
