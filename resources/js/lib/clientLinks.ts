import type { ClientBookingSummary } from '@/lib/clientTypes';
import { create as bookingCreate } from '@/routes/client/bookings';

export function rebookUrl(
    source: Pick<
        ClientBookingSummary,
        'serviceSlug' | 'serviceSlugs' | 'vehicleType' | 'car'
    >,
): string {
    const serviceSlugs =
        source.serviceSlugs.length > 0
            ? source.serviceSlugs
            : source.serviceSlug
              ? [source.serviceSlug]
              : [];

    return bookingCreate.url({
        query: {
            ...(serviceSlugs.length > 0 ? { services: serviceSlugs } : {}),
            vehicle_type: source.vehicleType,
            car: source.car,
        },
    });
}
