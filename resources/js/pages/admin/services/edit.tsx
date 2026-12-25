import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import { ServiceForm, type AdminService } from '@/components/admin/ServiceForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Localized } from '@/lib/adminTypes';
import {
    index as servicesIndex,
    store as servicesStore,
    update as servicesUpdate,
} from '@/routes/admin/services';

type Props = {
    service: AdminService;
    categories: { id: number; name: Localized }[];
    serviceOptions: { slug: string; title: Localized; isCurrent: boolean }[];
};

function ServiceEdit({ service, categories, serviceOptions }: Props) {
    return (
        <>
            <Head title={`Edit ${service.title.en} — Admin`} />
            <AdminPageHeader
                eyebrow="Catalog"
                title="Edit service"
                description={`Editing “${service.title.en}” (/${service.slug}).`}
            />
            <ServiceForm
                service={service}
                categories={categories}
                serviceOptions={serviceOptions}
                storeUrl={servicesStore().url}
                updateUrl={servicesUpdate(service.id).url}
                cancelUrl={servicesIndex().url}
            />
        </>
    );
}

ServiceEdit.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default ServiceEdit;
