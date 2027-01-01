import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import {
    JobCardForm,
    type JobCardServiceOption,
} from '@/components/admin/JobCardForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import {
    index as jobCardsIndex,
    store as jobCardsStore,
} from '@/routes/admin/job-cards';

type Props = {
    stages: string[];
    serviceOptions: JobCardServiceOption[];
    bookingVehicleType: string | null;
};

function JobCardCreate({ stages, serviceOptions, bookingVehicleType }: Props) {
    return (
        <>
            <Head title="New Job Card — Admin" />
            <AdminPageHeader
                eyebrow="Workshop"
                title="New job card"
                description="Open a new job card for service tracking."
            />
            <JobCardForm
                card={null}
                stages={stages}
                serviceOptions={serviceOptions}
                bookingVehicleType={bookingVehicleType}
                storeUrl={jobCardsStore().url}
                cancelUrl={jobCardsIndex().url}
            />
        </>
    );
}

JobCardCreate.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default JobCardCreate;
