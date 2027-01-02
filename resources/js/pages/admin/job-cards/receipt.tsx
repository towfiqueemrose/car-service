import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { ArrowLeftIcon } from '@/components/icons';

type Localized = { bn?: string | null; en?: string | null } | null;

type JobCardService = {
    id: number;
    serviceId: number | null;
    name: Localized;
    price: number;
    vehicleType: string | null;
};

type JobCard = {
    id: number;
    jobCardId: string;
    bookingReference: string | null;
    customerName: string;
    phone: string;
    registration: string;
    vehicleBrand: string;
    vehicleModel: string;
    vehicleYear: number | null;
    status: string;
    checkInAt: string | null;
    eta: string | null;
    services: JobCardService[];
    totalCost: number;
    notes: string | null;
    createdAt: string | null;
};

type PaymentReceiptItem = {
    id: number;
    jobCardServiceId: number | null;
    name: Localized;
    price: number;
    vehicleType: string | null;
};

type PaymentReceipt = {
    id: number;
    receiptNumber: string;
    subtotal: number;
    discount: number;
    total: number;
    notes: string | null;
    issuedAt: string | null;
    createdAt: string | null;
    items: PaymentReceiptItem[];
};

type Props = {
    jobCard: JobCard;
    paymentReceipt: PaymentReceipt;
    stages: string[];
};

function label(value: Localized, fallback = 'Service'): string {
    if (!value) return fallback;
    return value.en?.trim() || value.bn?.trim() || fallback;
}

function money(value: number): string {
    return `৳${(Number.isFinite(value) ? value : 0).toLocaleString('en-US')}`;
}

function fmtDate(value: string | null): string {
    if (!value) return '—';
    const d = new Date(value.replace(' ', 'T'));
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function JobCardReceipt({ jobCard, paymentReceipt }: Props) {
    const discountForm = useForm({
        discount: String(paymentReceipt.discount ?? 0),
    });
    const syncForm = useForm({});

    const submitDiscount = (e: FormEvent) => {
        e.preventDefault();
        discountForm.put(`/admin/job-cards/${jobCard.id}/discount`, { preserveScroll: true });
    };

    const syncReceipt = () => {
        syncForm.put(`/admin/job-cards/${jobCard.id}/receipt/sync`, { preserveScroll: true });
    };

    const vehicle = [jobCard.vehicleBrand, jobCard.vehicleModel, jobCard.vehicleYear ? String(jobCard.vehicleYear) : null]
        .filter(Boolean)
        .join(' ');

    return (
        <>
            <Head title={`Receipt ${paymentReceipt.receiptNumber} — Admin`} />
            <style>{`@media print { .no-print { display: none !important; } body { background: white !important; } .receipt-shell { box-shadow: none !important; border: none !important; margin: 0 !important; padding: 0 !important; } }`}</style>
            <div className="min-h-screen bg-mist/40 py-6 print:bg-white print:py-0">
                <div className="mx-auto max-w-4xl px-4 sm:px-6">
                    <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
                        <Link href={`/admin/job-cards/${jobCard.id}`} className="inline-flex h-10 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold text-ink hover:border-ink/40">
                            <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                            Back to job card
                        </Link>
                        <div className="flex items-center gap-2">
                            <button type="button" onClick={syncReceipt} disabled={syncForm.processing} className="inline-flex h-10 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold text-ink hover:border-brand hover:text-brand disabled:opacity-60">
                                {syncForm.processing ? 'Syncing…' : 'Sync services'}
                            </button>
                            <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 bg-ink px-4 text-sm font-semibold text-white hover:bg-ink/90">
                                Print / Save PDF
                            </button>
                        </div>
                    </div>

                    <div className="receipt-shell border border-line bg-white p-6 shadow-sm sm:p-8">
                        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-6">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">Carvice</p>
                                <h1 className="headline mt-2 text-2xl text-ink sm:text-3xl">Payment Receipt</h1>
                                <p className="mt-2 text-sm text-muted">Receipt: <span className="font-mono font-semibold text-ink">{paymentReceipt.receiptNumber}</span></p>
                                <p className="mt-1 text-sm text-muted">Job Card: <span className="font-mono font-semibold text-ink">{jobCard.jobCardId}</span></p>
                                {jobCard.bookingReference ? (
                                    <p className="mt-1 text-sm text-muted">Booking: <span className="font-mono font-semibold text-ink">{jobCard.bookingReference}</span></p>
                                ) : null}
                            </div>
                            <div className="text-sm text-muted sm:text-right">
                                <p><span className="font-semibold text-ink">Issued:</span> {fmtDate(paymentReceipt.issuedAt ?? paymentReceipt.createdAt)}</p>
                                <p className="mt-1"><span className="font-semibold text-ink">Job status:</span> {jobCard.status.replace(/_/g, ' ')}</p>
                            </div>
                        </div>

                        <div className="mt-6 grid gap-6 border-b border-line pb-6 sm:grid-cols-2">
                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">Customer</p>
                                <p className="mt-2 text-base font-semibold text-ink">{jobCard.customerName}</p>
                                <p className="mt-1 text-sm text-muted" dir="ltr">{jobCard.phone}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">Vehicle</p>
                                <p className="mt-2 text-base font-semibold text-ink">{vehicle || '—'}</p>
                                <p className="mt-1 font-mono text-sm text-muted">{jobCard.registration || '—'}</p>
                            </div>
                        </div>

                        <div className="mt-6">
                            <p className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">Services</p>
                            <div className="mt-3 overflow-x-auto">
                                <table className="w-full min-w-[520px] border-collapse text-sm">
                                    <thead>
                                        <tr className="border-b border-line text-left text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">
                                            <th className="py-3 pr-4">#</th>
                                            <th className="py-3 pr-4">Service</th>
                                            <th className="py-3 pr-4">Vehicle type</th>
                                            <th className="py-3 text-right">Price</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-line">
                                        {paymentReceipt.items.length === 0 ? (
                                            <tr><td colSpan={4} className="py-5 text-muted">No services added.</td></tr>
                                        ) : paymentReceipt.items.map((s, i) => (
                                            <tr key={`${s.id}-${i}`}>
                                                <td className="py-3 pr-4 font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</td>
                                                <td className="py-3 pr-4 font-medium text-ink">{label(s.name)}</td>
                                                <td className="py-3 pr-4 text-muted capitalize">{s.vehicleType || '—'}</td>
                                                <td className="py-3 text-right font-semibold text-ink">{money(s.price)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="mt-6 ml-auto max-w-sm space-y-3 border-t border-line pt-5">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-muted">Subtotal</span>
                                <span className="font-semibold text-ink">{money(paymentReceipt.subtotal)}</span>
                            </div>

                            <form onSubmit={submitDiscount} className="no-print flex items-end gap-3">
                                <div className="flex-1">
                                    <label htmlFor="discount" className="block text-xs font-semibold tracking-[0.08em] text-muted uppercase">Discount (BDT)</label>
                                    <input
                                        id="discount"
                                        type="number"
                                        min={0}
                                        max={paymentReceipt.subtotal}
                                        step={1}
                                        value={discountForm.data.discount}
                                        onChange={(e) => discountForm.setData('discount', e.target.value)}
                                        className="mt-1.5 w-full border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none"
                                    />
                                    {discountForm.errors.discount ? <p className="mt-1 text-xs text-red-600">{discountForm.errors.discount}</p> : null}
                                </div>
                                <button type="submit" disabled={discountForm.processing} className="h-10 border border-line bg-white px-4 text-sm font-semibold text-ink hover:border-brand hover:text-brand disabled:opacity-60">
                                    {discountForm.processing ? 'Saving…' : 'Apply'}
                                </button>
                            </form>

                            <div className="hidden print:flex print:items-center print:justify-between print:text-sm">
                                <span className="text-muted">Discount</span>
                                <span className="font-semibold text-ink">- {money(paymentReceipt.discount)}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm no-print">
                                <span className="text-muted">Discount</span>
                                <span className="font-semibold text-ink">- {money(paymentReceipt.discount)}</span>
                            </div>

                            <div className="flex items-center justify-between border-t border-line pt-3">
                                <span className="text-sm font-semibold text-ink">Grand total</span>
                                <span className="headline text-2xl text-ink">{money(paymentReceipt.total)}</span>
                            </div>
                        </div>

                        {jobCard.notes ? (
                            <div className="mt-8 border-t border-line pt-5">
                                <p className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">Notes</p>
                                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{jobCard.notes}</p>
                            </div>
                        ) : null}

                        <div className="mt-10 flex items-end justify-between gap-6 border-t border-line pt-6 text-xs text-muted">
                            <p>Thank you for choosing Carvice.</p>
                            <div className="text-right">
                                <div className="mb-2 h-px w-40 bg-line" />
                                <p>Authorized signature</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
