export type Localized = {
    bn: string;
    en: string;
};

export type JobStageKey =
    | 'scheduled'
    | 'checked_in'
    | 'inspection'
    | 'waiting_approval'
    | 'work_in_progress'
    | 'washing_qc'
    | 'ready_for_delivery'
    | 'delivered'
    | 'cancelled';

export type TaskStatus = 'pending' | 'in_progress' | 'done';

export type StageTone = 'indigo' | 'amber' | 'emerald' | 'red';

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
    eta: string | null;
    cancelReason?: string | null;
    advisor: {
        name: Localized;
        role: Localized;
        phone: string;
    };
    estimateId?: string | null;
    tasks: PublicTask[];
};

export type TrackResult =
    | { ok: true; job: PublicJob }
    | { ok: false; reason: 'not_found' };

export const JOB_STAGES: JobStageKey[] = [
    'scheduled',
    'checked_in',
    'inspection',
    'waiting_approval',
    'work_in_progress',
    'washing_qc',
    'ready_for_delivery',
    'delivered',
];

const banglaDigits = '০১২৩৪৫৬৭৮৯';

const toAsciiDigits = (value: string): string =>
    value
        .replace(/[০-৯]/g, (digit) => String(banglaDigits.indexOf(digit)))
        .replace(/\D/g, '');

export function normalisePhoneNumber(value: string): string {
    const digits = toAsciiDigits(value);

    return digits.startsWith('880') ? `0${digits.slice(3)}` : digits;
}

export const JOB_CARD_PATTERN = /^JC-\d{4}-\d{4}$/;

export function normaliseJobCardId(value: string): string {
    return value.trim().toUpperCase().replace(/\s+/g, '');
}

export function normaliseRegistration(value: string): string {
    return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function isValidVerificationFormat(value: string): boolean {
    const trimmed = value.trim();

    if (trimmed.length === 0) {
        return false;
    }

    const digits = toAsciiDigits(trimmed);
    if (digits.length >= 10 && digits.length <= 13) {
        return true;
    }

    const alphaNum = normaliseRegistration(trimmed);

    return alphaNum.length >= 4 && /[A-Z]/.test(alphaNum);
}

export function getStageTone(stage: JobStageKey): StageTone {
    if (stage === 'cancelled') {
        return 'red';
    }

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

function csrfToken(): string {
    return (
        document
            .querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
            ?.getAttribute('content') ?? ''
    );
}

/**
 * Public status lookup backed by the Laravel API. The response is sanitized on
 * the server — only the job data needed for the tracking page is returned.
 */
export async function trackJobCard(
    jobCardId: string,
    verification: string,
): Promise<TrackResult> {
    try {
        const response = await fetch('/track-service/lookup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken(),
            },
            credentials: 'same-origin',
            body: JSON.stringify({
                job_card_id: normaliseJobCardId(jobCardId),
                verification: verification.trim(),
            }),
        });

        if (!response.ok) {
            return { ok: false, reason: 'not_found' };
        }

        const data = (await response.json()) as TrackResult;

        if (data && data.ok === true && data.job) {
            return { ok: true, job: data.job };
        }

        return { ok: false, reason: 'not_found' };
    } catch {
        return { ok: false, reason: 'not_found' };
    }
}
