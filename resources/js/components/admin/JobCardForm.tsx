import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import {
    btnPrimary,
    btnSecondary,
    cardClass,
    Field,
    inputClass,
    LocalizedPair,
} from '@/components/admin/AdminUi';
import type { Localized } from '@/lib/adminTypes';

type Task = { id: string; name: Localized; status: string };

export type AdminJobCard = {
    id: number;
    bookingId?: number | null;
    bookingReference?: string | null;
    jobCardId: string;
    customerName: string;
    phone: string;
    registration: string;
    vehicleBrand: string;
    vehicleModel: string;
    vehicleYear: number | null;
    status: string;
    checkInAt: string | null;
    eta: string | null;
    advisorName: Localized;
    advisorRole: Localized;
    advisorPhone: string | null;
    estimateId: string | null;
    tasks: Task[];
    notes: string | null;
};

type JobCardFormData = {
    jobCardId: string;
    customerName: string;
    phone: string;
    registration: string;
    vehicleBrand: string;
    vehicleModel: string;
    vehicleYear: string;
    status: string;
    checkInAt: string;
    eta: string;
    advisorName: Localized;
    advisorRole: Localized;
    advisorPhone: string;
    estimateId: string;
    tasks: Task[];
    notes: string;
};

const empty = (): Localized => ({ bn: '', en: '' });

function localInput(date: Date): string {
    const offset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function blankData(stages: string[]): JobCardFormData {
    const now = new Date();

    return {
        jobCardId: '',
        customerName: '',
        phone: '',
        registration: '',
        vehicleBrand: '',
        vehicleModel: '',
        vehicleYear: '',
        status: stages[0] ?? 'checked_in',
        checkInAt: localInput(now),
        eta: localInput(new Date(now.getTime() + 2 * 60 * 60 * 1000)),
        advisorName: empty(),
        advisorRole: empty(),
        advisorPhone: '',
        estimateId: '',
        tasks: [{ id: '', name: empty(), status: 'pending' }],
        notes: '',
    };
}

function fromJobCard(card: AdminJobCard): JobCardFormData {
    return {
        jobCardId: card.jobCardId,
        customerName: card.customerName,
        phone: card.phone,
        registration: card.registration,
        vehicleBrand: card.vehicleBrand,
        vehicleModel: card.vehicleModel,
        vehicleYear: card.vehicleYear === null ? '' : String(card.vehicleYear),
        status: card.status,
        checkInAt: card.checkInAt ?? '',
        eta: card.eta ?? '',
        advisorName: { ...card.advisorName },
        advisorRole: { ...card.advisorRole },
        advisorPhone: card.advisorPhone ?? '',
        estimateId: card.estimateId ?? '',
        tasks: card.tasks.map((task) => ({
            id: task.id ?? '',
            name: { ...task.name },
            status: task.status ?? 'pending',
        })),
        notes: card.notes ?? '',
    };
}

function Section({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section className={cardClass}>
            <div className="border-b border-line px-5 py-4">
                <h2 className="headline text-xl text-ink">{title}</h2>
                {description ? (
                    <p className="mt-1 text-sm text-muted">{description}</p>
                ) : null}
            </div>
            <div className="space-y-5 p-5">{children}</div>
        </section>
    );
}

export function JobCardForm({
    card,
    stages,
    taskStatuses,
    storeUrl,
    updateUrl,
    cancelUrl,
}: {
    card: AdminJobCard | null;
    stages: string[];
    taskStatuses: string[];
    storeUrl: string;
    updateUrl?: string;
    cancelUrl: string;
}) {
    const form = useForm<JobCardFormData>(
        card ? fromJobCard(card) : blankData(stages),
    );
    const { data, setData } = form;
    const linkedBooking = Boolean(card?.bookingReference);
    const jobCardErrors = form.errors as Record<string, string | undefined>;
    const errorOf = (key: string): string | undefined => {
        const direct = jobCardErrors[key];

        if (direct) {
            return direct;
        }

        if (key.endsWith('.bn') || key.endsWith('.en')) {
            return jobCardErrors[key.slice(0, -3)];
        }

        return undefined;
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (card && updateUrl) {
            form.put(updateUrl);
        } else {
            form.post(storeUrl);
        }
    };

    const updateTask = (index: number, task: Task) => {
        setData(
            'tasks',
            data.tasks.map((item, i) => (i === index ? task : item)),
        );
    };

    return (
        <form onSubmit={submit} className="space-y-6">
            <Section
                title="Customer & vehicle"
                description={
                    linkedBooking
                        ? `Inherited from linked booking ${card?.bookingReference}. These fields are managed from the booking.`
                        : 'The phone number or registration can be used for public tracking verification.'
                }
            >
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <Field
                        label="Job card ID"
                        htmlFor="jc-id"
                        required
                        error={errorOf('jobCardId')}
                    >
                        <input
                            id="jc-id"
                            type="text"
                            value={data.jobCardId}
                            disabled={linkedBooking}
                            onChange={(e) =>
                                setData('jobCardId', e.target.value)
                            }
                            placeholder="JC-2026-1042"
                            className={`${inputClass} font-mono disabled:cursor-not-allowed disabled:bg-mist disabled:text-muted`}
                        />
                    </Field>
                    <Field
                        label="Customer name"
                        htmlFor="jc-name"
                        required
                        error={errorOf('customerName')}
                    >
                        <input
                            id="jc-name"
                            type="text"
                            value={data.customerName}
                            disabled={linkedBooking}
                            onChange={(e) =>
                                setData('customerName', e.target.value)
                            }
                            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-mist disabled:text-muted`}
                        />
                    </Field>
                    <Field
                        label="Mobile number"
                        htmlFor="jc-phone"
                        required
                        error={errorOf('phone')}
                    >
                        <input
                            id="jc-phone"
                            type="tel"
                            dir="ltr"
                            value={data.phone}
                            disabled={linkedBooking}
                            onChange={(e) => setData('phone', e.target.value)}
                            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-mist disabled:text-muted`}
                        />
                    </Field>
                    <Field
                        label="Registration number"
                        htmlFor="jc-reg"
                        error={errorOf('registration')}
                    >
                        <input
                            id="jc-reg"
                            type="text"
                            value={data.registration}
                            disabled={linkedBooking}
                            onChange={(e) =>
                                setData('registration', e.target.value)
                            }
                            placeholder="DHAKA METRO-GA-11-2345"
                            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-mist disabled:text-muted`}
                        />
                    </Field>
                    <Field
                        label="Vehicle brand"
                        htmlFor="jc-brand"
                        error={errorOf('vehicleBrand')}
                    >
                        <input
                            id="jc-brand"
                            type="text"
                            value={data.vehicleBrand}
                            disabled={linkedBooking}
                            onChange={(e) =>
                                setData('vehicleBrand', e.target.value)
                            }
                            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-mist disabled:text-muted`}
                        />
                    </Field>
                    <Field
                        label="Vehicle model"
                        htmlFor="jc-model"
                        error={errorOf('vehicleModel')}
                    >
                        <input
                            id="jc-model"
                            type="text"
                            value={data.vehicleModel}
                            disabled={linkedBooking}
                            onChange={(e) =>
                                setData('vehicleModel', e.target.value)
                            }
                            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-mist disabled:text-muted`}
                        />
                    </Field>
                    <Field
                        label="Model year"
                        htmlFor="jc-year"
                        error={errorOf('vehicleYear')}
                    >
                        <input
                            id="jc-year"
                            type="number"
                            min={1980}
                            max={new Date().getFullYear() + 1}
                            value={data.vehicleYear}
                            disabled={linkedBooking}
                            onChange={(e) =>
                                setData('vehicleYear', e.target.value)
                            }
                            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-mist disabled:text-muted`}
                        />
                    </Field>
                    <Field
                        label="Estimate ID"
                        htmlFor="jc-estimate"
                        hint="Links to /client/estimates/{id}"
                        error={errorOf('estimateId')}
                    >
                        <input
                            id="jc-estimate"
                            type="text"
                            value={data.estimateId}
                            onChange={(e) =>
                                setData('estimateId', e.target.value)
                            }
                            placeholder="EST-8841"
                            className={inputClass}
                        />
                    </Field>
                </div>
            </Section>

            <Section title="Stage & schedule">
                <div className="grid gap-4 md:grid-cols-3">
                    <Field
                        label="Current stage"
                        htmlFor="jc-status"
                        required
                        error={errorOf('status')}
                    >
                        <select
                            id="jc-status"
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            className={inputClass}
                        >
                            {stages.map((stage) => (
                                <option key={stage} value={stage}>
                                    {stage.replace(/_/g, ' ')}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field
                        label="Check-in time"
                        htmlFor="jc-checkin"
                        hint="Leave empty until the vehicle arrives."
                        error={errorOf('checkInAt')}
                    >
                        <input
                            id="jc-checkin"
                            type="datetime-local"
                            value={data.checkInAt}
                            onChange={(e) =>
                                setData('checkInAt', e.target.value)
                            }
                            className={inputClass}
                        />
                    </Field>
                    <Field
                        label="Estimated completion"
                        htmlFor="jc-eta"
                        error={errorOf('eta')}
                    >
                        <input
                            id="jc-eta"
                            type="datetime-local"
                            value={data.eta}
                            onChange={(e) => setData('eta', e.target.value)}
                            className={inputClass}
                        />
                    </Field>
                </div>
            </Section>

            <Section title="Service advisor">
                <div className="grid gap-5 xl:grid-cols-2">
                    <LocalizedPair
                        label="Advisor name"
                        value={data.advisorName}
                        onChange={(value) => setData('advisorName', value)}
                        errors={[
                            errorOf('advisorName.bn'),
                            errorOf('advisorName.en'),
                        ]}
                    />
                    <LocalizedPair
                        label="Advisor role"
                        value={data.advisorRole}
                        onChange={(value) => setData('advisorRole', value)}
                        errors={[
                            errorOf('advisorRole.bn'),
                            errorOf('advisorRole.en'),
                        ]}
                    />
                </div>
                <Field
                    label="Advisor phone"
                    htmlFor="jc-advisor-phone"
                    error={errorOf('advisorPhone')}
                >
                    <input
                        id="jc-advisor-phone"
                        type="tel"
                        value={data.advisorPhone}
                        onChange={(e) =>
                            setData('advisorPhone', e.target.value)
                        }
                        className={inputClass}
                    />
                </Field>
            </Section>

            <Section
                title="Job tasks"
                description="Shown to customers on the live tracking page."
            >
                <div className="space-y-4">
                    {data.tasks.map((task, index) => (
                        <div
                            key={index}
                            className="space-y-3 border border-line bg-mist/30 p-4"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <h3 className="text-base font-semibold text-ink">
                                    Task {index + 1}
                                </h3>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData(
                                            'tasks',
                                            data.tasks.filter(
                                                (_, i) => i !== index,
                                            ),
                                        )
                                    }
                                    className="cursor-pointer text-sm font-semibold text-red-600 hover:text-red-800"
                                >
                                    Remove
                                </button>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
                                <Field
                                    label="Task ID (optional)"
                                    error={errorOf(`tasks.${index}.id`)}
                                >
                                    <input
                                        type="text"
                                        value={task.id}
                                        onChange={(e) =>
                                            updateTask(index, {
                                                ...task,
                                                id: e.target.value,
                                            })
                                        }
                                        placeholder="oil-change"
                                        className={inputClass}
                                    />
                                </Field>
                                <Field
                                    label="Status"
                                    error={errorOf(`tasks.${index}.status`)}
                                >
                                    <select
                                        value={task.status}
                                        onChange={(e) =>
                                            updateTask(index, {
                                                ...task,
                                                status: e.target.value,
                                            })
                                        }
                                        className={inputClass}
                                    >
                                        {taskStatuses.map((status) => (
                                            <option key={status} value={status}>
                                                {status.replace(/_/g, ' ')}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                            </div>
                            <LocalizedPair
                                label="Task name"
                                value={task.name}
                                onChange={(value) =>
                                    updateTask(index, { ...task, name: value })
                                }
                                errors={[
                                    errorOf(`tasks.${index}.name.bn`),
                                    errorOf(`tasks.${index}.name.en`),
                                ]}
                            />
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() =>
                            setData('tasks', [
                                ...data.tasks,
                                { id: '', name: empty(), status: 'pending' },
                            ])
                        }
                        className="cursor-pointer text-sm font-semibold text-brand hover:text-ink"
                    >
                        + Add task
                    </button>
                </div>
            </Section>

            <Section title="Internal notes">
                <Field
                    label="Notes (not shown publicly)"
                    htmlFor="jc-notes"
                    error={errorOf('notes')}
                >
                    <textarea
                        id="jc-notes"
                        rows={3}
                        value={data.notes}
                        onChange={(e) => setData('notes', e.target.value)}
                        className={inputClass}
                    />
                </Field>
            </Section>

            <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-end gap-3 border border-line bg-white/95 px-5 py-3 backdrop-blur">
                {form.hasErrors ? (
                    <p className="mr-auto text-sm font-semibold text-red-600">
                        Please fix the highlighted fields before saving.
                    </p>
                ) : null}
                <Link href={cancelUrl} className={btnSecondary}>
                    Cancel
                </Link>
                <button
                    type="submit"
                    disabled={form.processing}
                    className={btnPrimary}
                >
                    {form.processing
                        ? 'Saving…'
                        : card
                          ? 'Update job card'
                          : 'Create job card'}
                </button>
            </div>
        </form>
    );
}
