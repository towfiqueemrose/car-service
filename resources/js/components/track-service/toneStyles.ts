import type { JobStageKey, StageTone } from '@/lib/trackService';
import { getStageTone } from '@/lib/trackService';

export const tonePill: Record<StageTone, string> = {
    indigo: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    amber: 'border-amber-200 bg-amber-50 text-amber-800',
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export const toneDot: Record<StageTone, string> = {
    indigo: 'bg-indigo-600',
    amber: 'bg-amber-500',
    emerald: 'bg-emerald-600',
};

export const toneLegend: Record<StageTone, string> = {
    indigo: 'bg-indigo-500',
    amber: 'bg-amber-500',
    emerald: 'bg-emerald-500',
};

export function statusPillClasses(status: JobStageKey): string {
    return tonePill[getStageTone(status)];
}
