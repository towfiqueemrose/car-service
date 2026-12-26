import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import {
    BookingForm,
    type VehicleTypeOption,
} from '@/components/admin/BookingForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Localized } from '@/lib/adminTypes';
import {
    index as bookingsIndex,
    store as bookingsStore,
} from '@/routes/admin/bookings';

type Props = {
    services: { slug: string; title: Localized }[];
    statuses: string[];
    vehicleTypes: VehicleTypeOption[];
};

function BookingCreate({ services, statuses, vehicleTypes }: Props) {
    return (
        <>
            <Head title="New Booking — Admin" />
            <AdminPageHeader
                eyebrow="Operations"
                title="New booking"
                description="Add a booking manually — for example after a phone call."
            />
            <BookingForm
                booking={null}
                services={services}
                statuses={statuses}
                vehicleTypes={vehicleTypes}
                storeUrl={bookingsStore().url}
                cancelUrl={bookingsIndex().url}
            />
        </>
    );
}

BookingCreate.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default BookingCreate;
