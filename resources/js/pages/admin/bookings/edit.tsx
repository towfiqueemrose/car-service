import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import {
    BookingForm,
    type AdminBooking,
    type VehicleTypeOption,
} from '@/components/admin/BookingForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Localized } from '@/lib/adminTypes';
import {
    index as bookingsIndex,
    store as bookingsStore,
    update as bookingsUpdate,
} from '@/routes/admin/bookings';

type Props = {
    booking: AdminBooking & { id: number; reference: string };
    services: { slug: string; title: Localized }[];
    statuses: string[];
    vehicleTypes: VehicleTypeOption[];
};

function BookingEdit({ booking, services, statuses, vehicleTypes }: Props) {
    return (
        <>
            <Head title={`Booking ${booking.reference} — Admin`} />
            <AdminPageHeader
                eyebrow="Operations"
                title={`Booking ${booking.reference}`}
                description="Update schedule, status and internal notes."
            />
            <BookingForm
                booking={booking}
                services={services}
                statuses={statuses}
                vehicleTypes={vehicleTypes}
                storeUrl={bookingsStore().url}
                updateUrl={bookingsUpdate(booking.id).url}
                cancelUrl={bookingsIndex().url}
            />
        </>
    );
}

BookingEdit.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default BookingEdit;
