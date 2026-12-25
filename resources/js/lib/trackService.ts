export type Localized = {
    bn: string;
    en: string;
};

export type JobStageKey =
    | 'checked_in'
    | 'inspection'
    | 'waiting_approval'
    | 'work_in_progress'
    | 'washing_qc'
    | 'ready_for_delivery'
    | 'delivered';

export type TaskStatus = 'pending' | 'in_progress' | 'done';

export type StageTone = 'indigo' | 'amber' | 'emerald';

export type PublicTask = {
    id: string;
    name: Localized;
    status: TaskStatus;
};

export type PublicJob = {
    jobCardId: string;
    status: JobStageKey;
    timestamps: Partial<Record<JobStageKey, string>>;
    updatedAt: string;
    vehicle: {
        brand: string;
        model: string;
        year: number;
        registration: string;
    };
    maskedPhone: string;
    checkInAt: string;
    eta: string;
    advisor: {
        name: Localized;
        role: Localized;
        phone: string;
    };
    estimateId?: string;
    tasks: PublicTask[];
};

export type DemoJob = {
    jobCardId: string;
    verification: string;
};

export type TrackResult =
    | { ok: true; job: PublicJob }
    | { ok: false; reason: 'not_found' };

type Verification = {
    registration: string;
    phoneLast4: string;
};

type MockRecord = {
    job: PublicJob;
    verification: Verification;
};

export const JOB_STAGES: JobStageKey[] = [
    'checked_in',
    'inspection',
    'waiting_approval',
    'work_in_progress',
    'washing_qc',
    'ready_for_delivery',
    'delivered',
];

const loc = (bn: string, en: string): Localized => ({ bn, en });

const hoursFromNow = (hours: number): string =>
    new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

const ADVISOR_NUSRAT = {
    name: loc('নুসরাত জাহান', 'Nusrat Jahan'),
    role: loc('সার্ভিস ম্যানেজার', 'Service Manager'),
    phone: '+8801712345678',
};

const ADVISOR_KAMRUL = {
    name: loc('মো. কামরুল ইসলাম', 'Md. Kamrul Islam'),
    role: loc('হেড মেকানিক', 'Head Mechanic'),
    phone: '+8801712345678',
};

const ADVISOR_TANVIR = {
    name: loc('তানভীর আহমেদ', 'Tanvir Ahmed'),
    role: loc('ডায়াগনস্টিকস লিড', 'Diagnostics Lead'),
    phone: '+8801712345678',
};

/*
 * Demo records. The `verification` block is private lookup data and is never
 * returned to the page — only the sanitized `job` payload leaves this module.
 */
const MOCK_RECORDS: MockRecord[] = [
    {
        job: {
            jobCardId: 'JC-2026-1042',
            status: 'waiting_approval',
            timestamps: {
                checked_in: hoursFromNow(-3.1),
                inspection: hoursFromNow(-2.6),
                waiting_approval: hoursFromNow(-1.7),
            },
            updatedAt: hoursFromNow(-1.7),
            vehicle: {
                brand: 'Toyota',
                model: 'Corolla 2018',
                year: 2018,
                registration: 'DHAKA METRO-GA-11-2345',
            },
            maskedPhone: '017****8910',
            checkInAt: hoursFromNow(-3.1),
            eta: hoursFromNow(2.4),
            advisor: ADVISOR_NUSRAT,
            estimateId: 'EST-8841',
            tasks: [
                {
                    id: 'oil-change',
                    name: loc('ইঞ্জিন অয়েল ও ফিল্টার চেঞ্জ', 'Engine Oil Change'),
                    status: 'done',
                },
                {
                    id: 'brake-pads',
                    name: loc('ব্রেক প্যাড রিপ্লেসমেন্ট', 'Brake Pad Replacement'),
                    status: 'in_progress',
                },
                {
                    id: 'ac-gas',
                    name: loc('এসি গ্যাস রিফিল', 'AC Gas Refill'),
                    status: 'pending',
                },
                {
                    id: 'suspension-check',
                    name: loc('সামনের সাসপেনশন চেক', 'Front Suspension Check'),
                    status: 'pending',
                },
            ],
        },
        verification: {
            registration: 'DHAKA METRO-GA-11-2345',
            phoneLast4: '4590',
        },
    },
    {
        job: {
            jobCardId: 'JC-2026-1037',
            status: 'work_in_progress',
            timestamps: {
                checked_in: hoursFromNow(-4.2),
                inspection: hoursFromNow(-3.8),
                waiting_approval: hoursFromNow(-3.1),
                work_in_progress: hoursFromNow(-2.2),
            },
            updatedAt: hoursFromNow(-1.4),
            vehicle: {
                brand: 'Honda',
                model: 'Civic 2019',
                year: 2019,
                registration: 'DHAKA METRO-GA-45-6789',
            },
            maskedPhone: '018****7788',
            checkInAt: hoursFromNow(-4.2),
            eta: hoursFromNow(3.2),
            advisor: ADVISOR_KAMRUL,
            tasks: [
                {
                    id: 'oil-change',
                    name: loc('ইঞ্জিন অয়েল ও ফিল্টার চেঞ্জ', 'Engine Oil Change'),
                    status: 'done',
                },
                {
                    id: 'brake-pads',
                    name: loc('ব্রেক প্যাড রিপ্লেসমেন্ট', 'Brake Pad Replacement'),
                    status: 'in_progress',
                },
                {
                    id: 'ac-gas',
                    name: loc('এসি গ্যাস রিফিল', 'AC Gas Refill'),
                    status: 'pending',
                },
            ],
        },
        verification: {
            registration: 'DHAKA METRO-GA-45-6789',
            phoneLast4: '7788',
        },
    },
    {
        job: {
            jobCardId: 'JC-2026-1029',
            status: 'ready_for_delivery',
            timestamps: {
                checked_in: hoursFromNow(-7.4),
                inspection: hoursFromNow(-7),
                waiting_approval: hoursFromNow(-6.4),
                work_in_progress: hoursFromNow(-5.6),
                washing_qc: hoursFromNow(-1.6),
                ready_for_delivery: hoursFromNow(-0.7),
            },
            updatedAt: hoursFromNow(-0.7),
            vehicle: {
                brand: 'Nissan',
                model: 'X-Trail 2016',
                year: 2016,
                registration: 'DHAKA METRO-HA-22-4410',
            },
            maskedPhone: '019****4410',
            checkInAt: hoursFromNow(-7.4),
            eta: hoursFromNow(1.2),
            advisor: ADVISOR_TANVIR,
            tasks: [
                {
                    id: 'brake-pads',
                    name: loc('ব্রেক প্যাড রিপ্লেসমেন্ট', 'Brake Pad Replacement'),
                    status: 'done',
                },
                {
                    id: 'wheel-balance',
                    name: loc(
                        'হুইল অ্যালাইনমেন্ট ও ব্যালান্সিং',
                        'Wheel Alignment & Balancing',
                    ),
                    status: 'done',
                },
                {
                    id: 'wash-detail',
                    name: loc(
                        'ফুল ওয়াশ ও ইন্টেরিয়র ক্লিন',
                        'Full Wash & Interior Clean',
                    ),
                    status: 'done',
                },
            ],
        },
        verification: {
            registration: 'DHAKA METRO-HA-22-4410',
            phoneLast4: '4410',
        },
    },
    {
        job: {
            jobCardId: 'JC-2026-1015',
            status: 'delivered',
            timestamps: {
                checked_in: hoursFromNow(-27.5),
                inspection: hoursFromNow(-27.1),
                waiting_approval: hoursFromNow(-26.5),
                work_in_progress: hoursFromNow(-25.8),
                washing_qc: hoursFromNow(-23.1),
                ready_for_delivery: hoursFromNow(-22.7),
                delivered: hoursFromNow(-22.2),
            },
            updatedAt: hoursFromNow(-22.2),
            vehicle: {
                brand: 'Toyota',
                model: 'Axio 2017',
                year: 2017,
                registration: 'DHAKA METRO-LA-33-5521',
            },
            maskedPhone: '016****5521',
            checkInAt: hoursFromNow(-27.5),
            eta: hoursFromNow(-22.2),
            advisor: ADVISOR_NUSRAT,
            tasks: [
                {
                    id: 'diagnostics',
                    name: loc('ইঞ্জিন ডায়াগনস্টিকস', 'Engine Diagnostics'),
                    status: 'done',
                },
                {
                    id: 'oil-change',
                    name: loc('ইঞ্জিন অয়েল ও ফিল্টার চেঞ্জ', 'Engine Oil Change'),
                    status: 'done',
                },
                {
                    id: 'wash-detail',
                    name: loc(
                        'ফুল ওয়াশ ও ইন্টেরিয়র ক্লিন',
                        'Full Wash & Interior Clean',
                    ),
                    status: 'done',
                },
            ],
        },
        verification: {
            registration: 'DHAKA METRO-LA-33-5521',
            phoneLast4: '5521',
        },
    },
];

export const DEMO_JOBS: DemoJob[] = [
    { jobCardId: 'JC-2026-1042', verification: '4590' },
    { jobCardId: 'JC-2026-1037', verification: '7788' },
    { jobCardId: 'JC-2026-1029', verification: '4410' },
];

export const JOB_CARD_PATTERN = /^JC-\d{4}-\d{4}$/;

export function normaliseJobCardId(value: string): string {
    return value.trim().toUpperCase().replace(/\s+/g, '');
}

export function normaliseRegistration(value: string): string {
    return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function isValidVerificationFormat(value: string): boolean {
    const trimmed = value.trim();
    const digits = trimmed.replace(/\D/g, '');
    const alphaNum = normaliseRegistration(trimmed);

    return digits.length >= 4 || alphaNum.length >= 4;
}

export function getStageTone(stage: JobStageKey): StageTone {
    if (stage === 'waiting_approval') {
        return 'amber';
    }

    if (stage === 'ready_for_delivery' || stage === 'delivered') {
        return 'emerald';
    }

    return 'indigo';
}

export function getStageIndex(stage: JobStageKey): number {
    return JOB_STAGES.indexOf(stage);
}

function matchesVerification(record: MockRecord, input: string): boolean {
    const trimmed = input.trim();

    if (trimmed.length === 0) {
        return false;
    }

    const digits = trimmed.replace(/\D/g, '');
    if (digits.length === 4 && digits === record.verification.phoneLast4) {
        return true;
    }

    return (
        normaliseRegistration(trimmed) ===
        normaliseRegistration(record.verification.registration)
    );
}

function delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
        window.setTimeout(resolve, ms);
    });
}

/**
 * Simulated public status lookup. Swap this body for a real API call later —
 * the return type is already sanitized for public display.
 */
export async function trackJobCard(
    jobCardId: string,
    verification: string,
): Promise<TrackResult> {
    await delay(750);

    const id = normaliseJobCardId(jobCardId);
    const record = MOCK_RECORDS.find((item) => item.job.jobCardId === id);

    if (!record || !matchesVerification(record, verification)) {
        return { ok: false, reason: 'not_found' };
    }

    return { ok: true, job: record.job };
}
