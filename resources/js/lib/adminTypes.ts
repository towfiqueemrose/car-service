export type Localized = { bn: string; en: string };

export type PaginatorLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginator<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    links: PaginatorLink[];
};

export type AdminFlash = {
    success?: string | null;
    error?: string | null;
};

export type AdminRoleSummary = {
    id: number;
    name: string;
    slug: string;
};

export type AdminUser = {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    is_admin: boolean;
    is_super_admin?: boolean;
    roles?: AdminRoleSummary[];
    permissions?: string[];
};

export const emptyLocalized = (): Localized => ({ bn: '', en: '' });

export function humanize(value: string): string {
    return value
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

export const bookingTones: Record<string, string> = {
    pending: 'amber',
    confirmed: 'blue',
    in_progress: 'brand',
    completed: 'green',
    cancelled: 'slate',
};

export const messageTones: Record<string, string> = {
    new: 'brand',
    read: 'blue',
    replied: 'green',
    archived: 'slate',
};

export const jobTones: Record<string, string> = {
    scheduled: 'blue',
    checked_in: 'slate',
    inspection: 'blue',
    waiting_approval: 'amber',
    work_in_progress: 'brand',
    washing_qc: 'blue',
    ready_for_delivery: 'green',
    delivered: 'green',
    cancelled: 'red',
};

export const stockTones: Record<string, string> = {
    in_stock: 'green',
    low_stock: 'amber',
    out_of_stock: 'red',
};
