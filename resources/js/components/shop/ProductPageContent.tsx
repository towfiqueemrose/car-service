import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useLanguage } from '@/lib/i18n';
import { productDetailCopy } from '@/lib/productDetailCopy';
import {
    mergeProductPageCopy,
    type ProductPageOverrides,
    type ResolvedProductPageCopy,
} from '@/lib/productPageSettings';

const ProductPageSettingsContext = createContext<ProductPageOverrides>({});

export function ProductPageSettingsProvider({
    settings,
    children,
}: {
    settings?: ProductPageOverrides | null;
    children: ReactNode;
}) {
    const value =
        settings && typeof settings === 'object' && !Array.isArray(settings)
            ? settings
            : {};

    return (
        <ProductPageSettingsContext.Provider value={value}>
            {children}
        </ProductPageSettingsContext.Provider>
    );
}

export function useProductPageCopy(): ResolvedProductPageCopy {
    const { lang } = useLanguage();
    const settings = useContext(ProductPageSettingsContext);

    return useMemo(
        () => mergeProductPageCopy(productDetailCopy[lang], settings, lang),
        [lang, settings],
    );
}

export function useProductPageSettings(): ProductPageOverrides {
    return useContext(ProductPageSettingsContext);
}
