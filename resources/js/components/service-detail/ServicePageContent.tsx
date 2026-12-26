import { createContext, useContext, type ReactNode } from 'react';
import type { ServicePageOverrides } from '@/lib/servicePageSettings';

const ServicePageSettingsContext = createContext<ServicePageOverrides>({});

export function ServicePageSettingsProvider({
    settings,
    children,
}: {
    settings?: ServicePageOverrides | null;
    children: ReactNode;
}) {
    const value =
        settings && typeof settings === 'object' && !Array.isArray(settings)
            ? settings
            : {};

    return (
        <ServicePageSettingsContext.Provider value={value}>
            {children}
        </ServicePageSettingsContext.Provider>
    );
}

export function useServicePageSettings(): ServicePageOverrides {
    return useContext(ServicePageSettingsContext);
}
