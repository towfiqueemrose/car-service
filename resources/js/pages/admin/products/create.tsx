import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import { ProductForm } from '@/components/admin/ProductForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Localized } from '@/lib/adminTypes';
import {
    index as productsIndex,
    store as productsStore,
} from '@/routes/admin/products';

type Props = {
    categories: { id: number; name: Localized }[];
    brands: { id: number; name: string }[];
    productOptions: { slug: string; name: Localized; isCurrent: boolean }[];
    pendingStockNotifications?: number;
};

function ProductCreate({
    categories,
    brands,
    productOptions,
    pendingStockNotifications = 0,
}: Props) {
    return (
        <>
            <Head title="Add Product — Admin" />
            <AdminPageHeader
                eyebrow="Catalog"
                title="Add product"
                description="Create a new product for the shop with bilingual content."
            />
            <ProductForm
                product={null}
                categories={categories}
                brands={brands}
                productOptions={productOptions}
                pendingStockNotifications={pendingStockNotifications}
                storeUrl={productsStore().url}
                cancelUrl={productsIndex().url}
            />
        </>
    );
}

ProductCreate.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default ProductCreate;
