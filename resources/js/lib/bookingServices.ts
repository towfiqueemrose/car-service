import type { PricingRow, ServiceSummary, VehicleId } from '@/lib/serviceTypes';

export function vehicleRowsForServices(
    services: ServiceSummary[],
    slugs: string[],
): PricingRow[] {
    const source =
        slugs.length > 0
            ? services.filter((service) => slugs.includes(service.slug))
            : services;
    const rows = new Map<VehicleId, PricingRow>();

    for (const service of source) {
        for (const row of service.pricingByVehicle) {
            if (!rows.has(row.id)) {
                rows.set(row.id, row);
            }
        }
    }

    return [...rows.values()];
}

export function resolveVehicleType(
    services: ServiceSummary[],
    slugs: string[],
    preferred: VehicleId,
): VehicleId {
    const rows = vehicleRowsForServices(services, slugs);

    if (rows.length === 0 || rows.some((row) => row.id === preferred)) {
        return preferred;
    }

    if (rows.some((row) => row.id === 'sedan')) {
        return 'sedan';
    }

    return rows[0]?.id ?? preferred;
}

export function servicePriceForVehicle(
    service: ServiceSummary,
    vehicleType: VehicleId,
): number {
    return (
        service.pricingByVehicle.find((row) => row.id === vehicleType)?.price ??
        service.priceFrom
    );
}

export function toggleServiceSelection(
    services: ServiceSummary[],
    currentSlugs: string[],
    slug: string,
    currentVehicleType: VehicleId,
): {
    slugs: string[];
    vehicleType: VehicleId;
} {
    const slugs = currentSlugs.includes(slug)
        ? currentSlugs.filter((item) => item !== slug)
        : [...currentSlugs, slug];

    return {
        slugs,
        vehicleType: resolveVehicleType(services, slugs, currentVehicleType),
    };
}
