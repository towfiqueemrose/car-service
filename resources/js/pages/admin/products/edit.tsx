import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminUi';
import { ProductForm, type AdminProduct } from '@/components/admin/ProductForm';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Localized } from '@/lib/adminTypes';
import {
    index as productsIndex,
    store as productsStore,
    update as productsUpdate,
} from '@/routes/admin/products';

type Props = {
    product: AdminProduct;
    categories: { id: number; name: Localized }[];
    brands: { id: number; name: string }[];
    productOptions: { slug: string; name: Localized; isCurrent: boolean }[];
    pendingStockNotifications?: number;
};

function ProductEdit({
    product,
    categories,
    brands,
    productOptions,
    pendingStockNotifications = 0,
}: Props) {
    return (
        <>
            <Head title={`Edit ${product.name.en} — Admin`} />
            <AdminPageHeader
                eyebrow="Catalog"
                title="Edit product"
                description={`Editing “${product.name.en}” (${product.sku}).`}
            />
            <ProductForm
                product={product}
                categories={categories}
                brands={brands}
                productOptions={productOptions}
                pendingStockNotifications={pendingStockNotifications}
                storeUrl={productsStore().url}
                updateUrl={productsUpdate(product.id).url}
                cancelUrl={productsIndex().url}
            />
        </>
    );
}

ProductEdit.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default ProductEdit;
