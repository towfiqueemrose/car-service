import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import { ServiceForm } from '@/components/admin/ServiceForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Localized } from '@/lib/adminTypes';
import {
    index as servicesIndex,
    store as servicesStore,
} from '@/routes/admin/services';

type Props = {
    categories: { id: number; name: Localized }[];
    serviceOptions: { slug: string; title: Localized; isCurrent: boolean }[];
};

function ServiceCreate({ categories, serviceOptions }: Props) {
    return (
        <>
            <Head title="Add Service — Admin" />
            <AdminPageHeader
                eyebrow="Catalog"
                title="Add service"
                description="Create a service page with pricing, process steps and FAQs."
            />
            <ServiceForm
                service={null}
                categories={categories}
                serviceOptions={serviceOptions}
                storeUrl={servicesStore().url}
                cancelUrl={servicesIndex().url}
            />
        </>
    );
}

ServiceCreate.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default ServiceCreate;
