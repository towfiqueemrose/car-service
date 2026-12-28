import type { JobStageKey, StageTone, TaskStatus } from '@/lib/trackService';
import { getStageTone } from '@/lib/trackService';

export const tonePill: Record<StageTone, string> = {
    indigo: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    amber: 'border-amber-200 bg-amber-50 text-amber-800',
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    red: 'border-red-200 bg-red-50 text-red-700',
};

export const toneDot: Record<StageTone, string> = {
    indigo: 'bg-indigo-600',
    amber: 'bg-amber-500',
    emerald: 'bg-emerald-600',
    red: 'bg-red-600',
};

export const toneLegend: Record<StageTone, string> = {
    indigo: 'bg-indigo-500',
    amber: 'bg-amber-500',
    emerald: 'bg-emerald-500',
    red: 'bg-red-500',
};

export const taskBadge: Record<TaskStatus, string> = {
    pending: 'border-slate-200 bg-slate-100 text-slate-600',
    in_progress: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    done: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export const taskDot: Record<TaskStatus, string> = {
    pending: 'bg-slate-400',
    in_progress: 'bg-indigo-600',
    done: 'bg-emerald-600',
};

export function statusPillClasses(status: JobStageKey): string {
    return tonePill[getStageTone(status)];
}
