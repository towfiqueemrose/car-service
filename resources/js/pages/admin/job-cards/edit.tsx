import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import {
    JobCardForm,
    type AdminJobCard,
    type JobCardServiceCategory,
    type JobCardServiceOption,
} from '@/components/admin/JobCardForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import {
    index as jobCardsIndex,
    store as jobCardsStore,
    update as jobCardsUpdate,
} from '@/routes/admin/job-cards';

type Props = {
    jobCard: AdminJobCard;
    stages: string[];
    serviceOptions: JobCardServiceOption[];
    serviceCategories: JobCardServiceCategory[];
    bookingVehicleType: string | null;
};

function JobCardEdit({
    jobCard,
    stages,
    serviceOptions,
    serviceCategories,
    bookingVehicleType,
}: Props) {
    return (
        <>
            <Head title={`${jobCard.jobCardId} — Admin`} />
            <AdminPageHeader
                eyebrow="Workshop"
                title={`Job card ${jobCard.jobCardId}`}
                description="Update stage, schedule, advisor and tasks for live tracking."
            />
            <JobCardForm
                card={jobCard}
                stages={stages}
                serviceOptions={serviceOptions}
                serviceCategories={serviceCategories}
                bookingVehicleType={bookingVehicleType}
                storeUrl={jobCardsStore().url}
                updateUrl={jobCardsUpdate(jobCard.id).url}
                cancelUrl={jobCardsIndex().url}
            />
        </>
    );
}

JobCardEdit.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default JobCardEdit;
