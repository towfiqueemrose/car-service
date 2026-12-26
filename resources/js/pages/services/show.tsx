import { Deferred, Head } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { Breadcrumbs } from '@/components/service-detail/Breadcrumbs';
import { BookingSidebar } from '@/components/service-detail/BookingSidebar';
import { BrandsWarranty } from '@/components/service-detail/BrandsWarranty';
import { FaqAccordion } from '@/components/service-detail/FaqAccordion';
import { IncludedChecklist } from '@/components/service-detail/IncludedChecklist';
import { PricingTable } from '@/components/service-detail/PricingTable';
import { ProcessTimeline } from '@/components/service-detail/ProcessTimeline';
import { RelatedServices } from '@/components/service-detail/RelatedServices';
import { ReviewsSection } from '@/components/service-detail/ReviewsSection';
import { ServiceHero } from '@/components/service-detail/ServiceHero';
import { ServicePageSettingsProvider } from '@/components/service-detail/ServicePageContent';
import {
    RelatedSkeleton,
    ReviewsSkeleton,
} from '@/components/service-detail/Skeletons';
import { useReveal } from '@/hooks/useReveal';
import { SiteLayout } from '@/layouts/SiteLayout';
import { useLanguage } from '@/lib/i18n';
import type { ServicePageOverrides } from '@/lib/servicePageSettings';
import type {
    RelatedService,
    ReviewItem,
    ServiceDetail,
    VehicleId,
} from '@/lib/serviceTypes';
import { booking } from '@/routes';

type ServiceShowProps = {
    service: ServiceDetail;
    pageSettings?: ServicePageOverrides;
    reviews?: ReviewItem[];
    relatedServices?: RelatedService[];
};

function ServiceShow({
    service,
    pageSettings,
    reviews,
    relatedServices,
}: ServiceShowProps) {
    const { lang } = useLanguage();
    const scopeRef = useReveal<HTMLDivElement>();
    const [vehicleType, setVehicleType] = useState<VehicleId>(
        () => service.pricingByVehicle[0]?.id ?? 'sedan',
    );

    const activeRow =
        service.pricingByVehicle.find((row) => row.id === vehicleType) ??
        service.pricingByVehicle[0];

    const bookingHref = booking.url({
        query: {
            service: service.slug,
            vehicle_type: activeRow?.id ?? vehicleType,
        },
    });

    return (
        <ServicePageSettingsProvider settings={pageSettings}>
            <div ref={scopeRef}>
                <Head title={service.metaTitle[lang]}>
                    <meta
                        name="description"
                        content={service.metaDescription[lang]}
                    />
                </Head>

                <Breadcrumbs
                    category={service.category}
                    title={service.title}
                />

                <ServiceHero service={service} bookingHref={bookingHref} />

                <div className="border-t border-line bg-mist/30">
                    <div className="shell grid gap-10 py-12 lg:grid-cols-12 lg:gap-12 lg:py-16">
                        <div className="order-2 min-w-0 space-y-14 lg:order-1 lg:col-span-8 lg:space-y-16">
                            <IncludedChecklist items={service.includedItems} />

                            <PricingTable
                                rows={service.pricingByVehicle}
                                selected={vehicleType}
                                onSelect={setVehicleType}
                            />

                            <ProcessTimeline steps={service.processSteps} />

                            <BrandsWarranty
                                brands={service.brands}
                                policy={service.warrantyPolicy}
                            />

                            <FaqAccordion faqs={service.faqs} />

                            <Deferred
                                data="reviews"
                                fallback={<ReviewsSkeleton />}
                            >
                                {() => (
                                    <ReviewsSection
                                        reviews={reviews ?? []}
                                        rating={service.rating}
                                    />
                                )}
                            </Deferred>
                        </div>

                        <div className="order-1 min-w-0 lg:order-2 lg:col-span-4">
                            <BookingSidebar
                                service={service}
                                rows={service.pricingByVehicle}
                                selected={vehicleType}
                                onSelect={setVehicleType}
                            />
                        </div>
                    </div>
                </div>

                <div className="border-t border-line bg-white py-14 sm:py-16 lg:py-20">
                    <div className="shell">
                        <Deferred
                            data="relatedServices"
                            fallback={<RelatedSkeleton />}
                        >
                            {() => (
                                <RelatedServices
                                    services={relatedServices ?? []}
                                />
                            )}
                        </Deferred>
                    </div>
                </div>
            </div>
        </ServicePageSettingsProvider>
    );
}

ServiceShow.layout = (page: ReactNode) => <SiteLayout>{page}</SiteLayout>;

export default ServiceShow;
