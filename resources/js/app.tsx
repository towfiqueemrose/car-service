import { createInertiaApp } from '@inertiajs/react';
import { resolveBranding } from '@/lib/branding';

void createInertiaApp({
    title: (title, page) => {
        const props = page.props as {
            branding?: unknown;
            name?: string;
        };
        const appName =
            resolveBranding(props.branding).name ||
            (typeof props.name === 'string' && props.name.trim()) ||
            'Carvice';

        return title ? `${title} — ${appName}` : appName;
    },
    progress: {
        color: '#ff4d14',
    },
});
