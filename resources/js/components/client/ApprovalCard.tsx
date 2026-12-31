import { router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { ClientCard } from '@/components/client/ClientUi';
import {
    AlertIcon,
    CheckIcon,
    ClockIcon,
    ShieldIcon,
} from '@/components/icons';
import { clientCopy } from '@/lib/clientCopy';
import type { ClientApprovalRequest } from '@/lib/clientTypes';
import { formatDateTime, formatTaka } from '@/lib/format';
import { useLanguage } from '@/lib/i18n';
import {
    approve as approveApproval,
    reject as rejectApproval,
} from '@/routes/client/approvals';

export function PendingApprovalCard({
    approval,
}: {
    approval: ClientApprovalRequest;
}) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang];
    const t = copy.approvals;
    const [approving, setApproving] = useState(false);
    const [showRejectForm, setShowRejectForm] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);
    const rejectForm = useForm({ reason: '' });

    const rejectErrors = rejectForm.errors as Record<
        string,
        string | undefined
    >;
    const visibleError =
        actionError ?? rejectErrors.approval ?? rejectErrors.reason ?? null;

    const approveRequest = () => {
        if (approving || rejectForm.processing) {
            return;
        }

        setApproving(true);
        setActionError(null);

        router.post(
            approveApproval(approval.id).url,
            {},
            {
                preserveScroll: true,
                onError: (errors) => {
                    const message = errors.approval;
                    setActionError(
                        typeof message === 'string' ? message : t.errorFallback,
                    );
                },
                onFinish: () => setApproving(false),
            },
        );
    };

    const submitRejection = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (rejectForm.processing || approving) {
            return;
        }

        setActionError(null);

        rejectForm.post(rejectApproval(approval.id).url, {
            preserveScroll: true,
            onSuccess: () => {
                setShowRejectForm(false);
                rejectForm.reset();
            },
            onError: (errors) => {
                const message = errors.approval;
                setActionError(
                    typeof message === 'string' ? message : t.errorFallback,
                );
            },
        });
    };

    return (
        <section
            aria-labelledby="pending-approval-title"
            className="border border-l-4 border-amber-200 border-l-amber-500 bg-amber-50 p-5 sm:p-6"
        >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-amber-100 text-amber-700">
                        <AlertIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                        <p className="text-amber-700 overline">
                            {t.pendingEyebrow}
                        </p>
                        <h2
                            id="pending-approval-title"
                            className="headline mt-1 text-xl text-amber-950 sm:text-2xl"
                        >
                            {t.pendingTitle}
                        </h2>
                        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-amber-900/80">
                            {t.pendingText}
                        </p>
                    </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-2 border border-amber-300 bg-white/60 px-3 py-1.5 font-en text-xs font-semibold tracking-[0.06em] text-amber-900">
                    {approval.reference}
                </span>
            </div>

            <div className="mt-5 border-t border-amber-200 pt-4">
                <p className="text-xs font-semibold tracking-[0.1em] text-amber-800 uppercase">
                    {t.itemsTitle}
                </p>
                <ul className="mt-2 divide-y divide-amber-200/70 border-y border-amber-200/70">
                    {approval.items.map((item) => (
                        <li
                            key={item.id}
                            className="flex items-start justify-between gap-4 py-3 text-sm"
                        >
                            <span className="font-medium text-amber-950">
                                {item.name[lang] || item.name.en}
                            </span>
                            <span className="shrink-0 font-semibold text-amber-950 tabular-nums">
                                {formatTaka(item.price, lang)}
                            </span>
                        </li>
                    ))}
                </ul>
                <div className="mt-3 flex items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-amber-950">
                        {t.additionalCost}
                    </span>
                    <span className="headline text-2xl text-amber-950 tabular-nums">
                        {formatTaka(approval.totalPrice, lang)}
                    </span>
                </div>

                {approval.note ? (
                    <div className="mt-4 border-l-2 border-amber-400 bg-white/60 px-4 py-3 text-sm leading-relaxed text-amber-900">
                        <span className="font-semibold">{t.noteLabel}: </span>
                        {approval.note}
                    </div>
                ) : null}
            </div>

            {visibleError ? (
                <div
                    role="alert"
                    className="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {visibleError}
                </div>
            ) : null}

            {showRejectForm ? (
                <form
                    onSubmit={submitRejection}
                    noValidate
                    className="mt-5 border border-amber-200 bg-white p-4"
                >
                    <label
                        htmlFor="approval-reject-reason"
                        className="field-label"
                    >
                        {t.rejectReasonLabel}{' '}
                        <span className="font-normal text-muted">
                            ({t.optional})
                        </span>
                    </label>
                    <textarea
                        id="approval-reject-reason"
                        rows={3}
                        maxLength={1000}
                        value={rejectForm.data.reason}
                        onChange={(event) => {
                            rejectForm.setData('reason', event.target.value);
                            rejectForm.clearErrors('reason');
                            setActionError(null);
                        }}
                        placeholder={t.rejectReasonPlaceholder}
                        className="field resize-y"
                    />
                    <div className="mt-4 flex flex-wrap gap-2.5">
                        <button
                            type="submit"
                            disabled={rejectForm.processing || approving}
                            className="btn h-11 bg-red-600 px-5 text-[11px] text-white hover:bg-red-700"
                        >
                            {rejectForm.processing
                                ? t.rejecting
                                : t.confirmReject}
                        </button>
                        <button
                            type="button"
                            disabled={rejectForm.processing}
                            onClick={() => {
                                setShowRejectForm(false);
                                setActionError(null);
                                rejectForm.reset();
                                rejectForm.clearErrors();
                            }}
                            className="btn h-11 border border-line bg-white px-5 text-[11px] text-ink hover:border-ink/40"
                        >
                            {t.cancel}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="mt-5 flex flex-wrap gap-2.5">
                    <button
                        type="button"
                        onClick={approveRequest}
                        disabled={approving}
                        aria-busy={approving}
                        className="btn h-12 bg-emerald-600 px-6 text-white hover:bg-emerald-700"
                    >
                        {approving ? (
                            <>
                                <span
                                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white motion-reduce:animate-none"
                                    aria-hidden="true"
                                />
                                {t.approving}
                            </>
                        ) : (
                            <>
                                <CheckIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                {t.approve}
                            </>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowRejectForm(true)}
                        disabled={approving}
                        className="btn h-12 border border-red-200 bg-white px-6 text-[11px] text-red-700 hover:border-red-300 hover:bg-red-50"
                    >
                        {t.reject}
                    </button>
                </div>
            )}
        </section>
    );
}

const historyStatusClasses: Record<string, string> = {
    approved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    rejected: 'border-red-200 bg-red-50 text-red-700',
    cancelled: 'border-slate-200 bg-slate-100 text-slate-600',
};

export function ApprovalHistoryCard({
    requests,
}: {
    requests: ClientApprovalRequest[];
}) {
    const { lang } = useLanguage();
    const copy = clientCopy[lang];
    const t = copy.approvals;

    if (requests.length === 0) {
        return null;
    }

    return (
        <ClientCard className="p-5 sm:p-6">
            <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-mist/60 text-brand">
                    <ShieldIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="headline text-xl text-ink sm:text-2xl">
                    {t.historyTitle}
                </h2>
            </div>

            <ul className="mt-5 divide-y divide-line border-t border-line">
                {requests.map((request) => (
                    <li key={request.id} className="py-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <span
                                    className={`inline-flex items-center border px-2.5 py-1 text-xs font-semibold ${
                                        historyStatusClasses[request.status] ??
                                        'border-line bg-mist text-muted'
                                    }`}
                                >
                                    {t.statuses[request.status] ??
                                        request.status}
                                </span>
                                <span
                                    className="font-en text-xs font-semibold tracking-[0.06em] text-muted uppercase"
                                    dir="ltr"
                                >
                                    {request.reference}
                                </span>
                                {request.decidedVia === 'staff' &&
                                request.status === 'approved' ? (
                                    <span className="border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                                        {t.viaStaff}
                                    </span>
                                ) : null}
                            </div>
                            <span className="text-sm font-semibold text-ink tabular-nums">
                                {formatTaka(request.totalPrice, lang)}
                            </span>
                        </div>

                        <p className="mt-2 text-sm text-ink">
                            {request.items
                                .map((item) => item.name[lang] || item.name.en)
                                .join(' · ')}
                        </p>

                        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                            <ClockIcon
                                className="h-3.5 w-3.5 text-brand"
                                aria-hidden="true"
                            />
                            <span>
                                {t.decidedAt}:{' '}
                                {formatDateTime(request.respondedAt, lang)}
                            </span>
                        </p>

                        {request.rejectionReason ? (
                            <p className="mt-2 border-l-2 border-red-200 bg-red-50/60 px-3 py-2 text-xs leading-relaxed text-red-700">
                                <span className="font-semibold">
                                    {t.reasonLabel}:{' '}
                                </span>
                                {request.rejectionReason}
                            </p>
                        ) : null}
                    </li>
                ))}
            </ul>
        </ClientCard>
    );
}
