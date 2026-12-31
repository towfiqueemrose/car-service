import type { JobStageKey, PublicJob } from '@/lib/trackService';

export type Localized = { bn: string; en: string };

export type ClientUser = {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
    is_admin?: boolean;
    is_super_admin?: boolean;
    roles?: { id: number; name: string; slug: string }[];
    permissions?: string[];
};

export type ClientFlash = {
    success?: string | null;
    error?: string | null;
    status?: string | null;
};

export type ClientPaginatorLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type ClientPaginator<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    links: ClientPaginatorLink[];
};

export type ClientBookingServiceLine = {
    slug: string | null;
    name: Localized;
    price: number;
};

export type ClientBookingSummary = {
    id: number;
    reference: string;
    car: string;
    vehicleType: string;
    serviceSlug: string | null;
    serviceSlugs: string[];
    serviceTitle: Localized;
    services: ClientBookingServiceLine[];
    totalPrice: number;
    preferredDate: string | null;
    slot: string;
    status: string;
    jobCardId: string | null;
    jobCardStatus: JobStageKey | null;
    createdAt: string | null;
};

export type ClientBookingDetails = ClientBookingSummary & {
    name: string;
    phone: string;
    email: string | null;
    notes: string | null;
    jobCard: {
        id: number;
        jobCardId: string;
        status: JobStageKey;
    } | null;
};

export type ClientJobSummary = {
    id: number;
    jobCardId: string;
    status: JobStageKey;
    vehicle: {
        brand: string;
        model: string;
        year: number | null;
        registration: string;
    };
    bookingId: number | null;
    bookingReference: string | null;
    serviceTitle: Localized;
    services: ClientJobService[];
    checkInAt: string | null;
    eta: string | null;
    updatedAt: string | null;
    totalCost: number;
};

export type ClientJobService = {
    id: number;
    serviceId: number | null;
    name: Localized;
    price: number;
    vehicleType: string | null;
};

export type ClientVehicle = {
    id: number;
    registration: string;
    car: string;
    vehicleType: string;
    createdAt: string | null;
};

export type ClientApprovalItem = {
    id: number;
    serviceId: number | null;
    name: Localized;
    price: number;
    jobCardServiceId: number | null;
};

export type ClientApprovalSummary = {
    id: number;
    reference: string;
    status: string;
    note: string | null;
    totalPrice: number;
    itemsCount: number;
    jobCardId: number | null;
    jobCardCode: string | null;
    serviceTitle: Localized;
    vehicle: {
        brand: string;
        model: string;
        registration: string;
    };
    createdAt: string | null;
};

export type ClientApprovalRequest = ClientApprovalSummary & {
    items: ClientApprovalItem[];
    respondedAt: string | null;
    decidedVia: string | null;
    rejectionReason: string | null;
};

export type ClientJobDetails = PublicJob & {
    id: number;
    bookingId: number | null;
    bookingReference: string | null;
    serviceSlug: string | null;
    serviceSlugs: string[];
    vehicleType: string | null;
    serviceTitle: Localized;
    services: ClientJobService[];
    totalCost: number;
};

export const bookingStatusClasses: Record<string, string> = {
    pending: 'border-amber-200 bg-amber-50 text-amber-800',
    confirmed: 'border-blue-200 bg-blue-50 text-blue-700',
    in_progress: 'border-orange-200 bg-brand-soft text-brand-strong',
    completed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    cancelled: 'border-slate-200 bg-slate-100 text-slate-600',
};

export function bookingStatusPill(status: string): string {
    return bookingStatusClasses[status] ?? 'border-line bg-mist text-muted';
}
