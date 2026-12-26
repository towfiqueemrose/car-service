export type SiteBranding = {
    name: string;
    logo: string | null;
    favicon: string | null;
};

export const DEFAULT_SITE_NAME = 'Carvice';

export function resolveBranding(raw: unknown): SiteBranding {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return { name: DEFAULT_SITE_NAME, logo: null, favicon: null };
    }

    const record = raw as Record<string, unknown>;
    const name =
        typeof record.name === 'string' && record.name.trim() !== ''
            ? record.name
            : DEFAULT_SITE_NAME;
    const logo =
        typeof record.logo === 'string' && record.logo.trim() !== ''
            ? record.logo
            : null;
    const favicon =
        typeof record.favicon === 'string' && record.favicon.trim() !== ''
            ? record.favicon
            : null;

    return { name, logo, favicon };
}

export function syncFavicon(favicon: string | null): void {
    if (typeof document === 'undefined') {
        return;
    }

    document.head
        .querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')
        .forEach((link) => link.remove());

    const addLink = (
        rel: string,
        href: string,
        attributes: Record<string, string> = {},
    ) => {
        const link = document.createElement('link');
        link.rel = rel;
        link.href = href;

        Object.entries(attributes).forEach(([key, value]) => {
            link.setAttribute(key, value);
        });

        document.head.appendChild(link);
    };

    if (favicon) {
        addLink('icon', favicon);
        addLink('apple-touch-icon', favicon);

        return;
    }

    addLink('icon', '/favicon.ico', { sizes: 'any' });
    addLink('icon', '/favicon.svg', { type: 'image/svg+xml' });
    addLink('apple-touch-icon', '/apple-touch-icon.png');
}
