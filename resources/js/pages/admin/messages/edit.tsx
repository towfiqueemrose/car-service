import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import {
    AdminPageHeader,
    btnPrimary,
    btnSecondary,
    cardClass,
    DeleteButton,
    Field,
    inputClass,
} from '@/components/admin/AdminUi';
import { AdminLayout } from '@/layouts/AdminLayout';
import {
    destroy as messagesDestroy,
    index as messagesIndex,
    update as messagesUpdate,
} from '@/routes/admin/messages';

type MessageRecord = {
    id: number;
    reference: string;
    name: string;
    phone: string;
    email: string | null;
    car: string;
    service: string;
    preferredDate: string | null;
    slot: string | null;
    message: string | null;
    status: string;
    adminNotes: string | null;
    createdAt: string | null;
};

type Props = {
    message: MessageRecord;
    statuses: string[];
};

function MessageEdit({ message, statuses }: Props) {
    const form = useForm({
        name: message.name,
        phone: message.phone,
        email: message.email ?? '',
        car: message.car,
        service: message.service,
        preferredDate: message.preferredDate ?? '',
        slot: message.slot ?? '',
        message: message.message ?? '',
        status: message.status,
        adminNotes: message.adminNotes ?? '',
    });
    const { data, setData } = form;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(messagesUpdate(message.id).url);
    };

    return (
        <>
            <Head title={`Message ${message.reference} — Admin`} />
            <AdminPageHeader
                eyebrow="Inbox"
                title={`Message ${message.reference}`}
                description={`Received ${message.createdAt ?? 'recently'} from ${message.name}.`}
                actions={
                    <>
                        <Link
                            href={messagesIndex().url}
                            className={btnSecondary}
                        >
                            ← Back to inbox
                        </Link>
                        <DeleteButton
                            url={messagesDestroy(message.id).url}
                            title="Delete this message?"
                            description="The message will be permanently removed from the inbox."
                        />
                    </>
                }
            />

            <form
                onSubmit={submit}
                className="grid gap-6 xl:grid-cols-[1.38fr_1fr]"
            >
                <section className={cardClass}>
                    <div className="border-b border-line px-5 py-4">
                        <h2 className="headline text-xl text-ink">
                            Enquiry details
                        </h2>
                    </div>
                    <div className="grid gap-4 p-5 sm:grid-cols-2">
                        <Field label="Name" required error={form.errors.name}>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Phone" required error={form.errors.phone}>
                            <input
                                type="tel"
                                dir="ltr"
                                value={data.phone}
                                onChange={(e) =>
                                    setData('phone', e.target.value)
                                }
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Email" error={form.errors.email}>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) =>
                                    setData('email', e.target.value)
                                }
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Vehicle" required error={form.errors.car}>
                            <input
                                type="text"
                                value={data.car}
                                onChange={(e) => setData('car', e.target.value)}
                                className={inputClass}
                            />
                        </Field>
                        <Field
                            label="Service"
                            required
                            error={form.errors.service}
                        >
                            <input
                                type="text"
                                value={data.service}
                                onChange={(e) =>
                                    setData('service', e.target.value)
                                }
                                className={inputClass}
                            />
                        </Field>
                        <Field
                            label="Preferred date"
                            error={form.errors.preferredDate}
                        >
                            <input
                                type="date"
                                value={data.preferredDate}
                                onChange={(e) =>
                                    setData('preferredDate', e.target.value)
                                }
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Preferred slot" error={form.errors.slot}>
                            <input
                                type="text"
                                value={data.slot}
                                onChange={(e) =>
                                    setData('slot', e.target.value)
                                }
                                className={inputClass}
                            />
                        </Field>
                        <Field
                            label="Message"
                            error={form.errors.message}
                            className="sm:col-span-2"
                        >
                            <textarea
                                rows={5}
                                value={data.message}
                                onChange={(e) =>
                                    setData('message', e.target.value)
                                }
                                className={inputClass}
                            />
                        </Field>
                    </div>
                </section>

                <div className="space-y-6">
                    <section className={cardClass}>
                        <div className="border-b border-line px-5 py-4">
                            <h2 className="headline text-xl text-ink">
                                Status & follow-up
                            </h2>
                        </div>
                        <div className="space-y-4 p-5">
                            <Field
                                label="Status"
                                required
                                error={form.errors.status}
                            >
                                <select
                                    value={data.status}
                                    onChange={(e) =>
                                        setData('status', e.target.value)
                                    }
                                    className={inputClass}
                                >
                                    {statuses.map((status) => (
                                        <option key={status} value={status}>
                                            {status.replace(/_/g, ' ')}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field
                                label="Internal notes"
                                error={form.errors.adminNotes}
                            >
                                <textarea
                                    rows={5}
                                    value={data.adminNotes}
                                    onChange={(e) =>
                                        setData('adminNotes', e.target.value)
                                    }
                                    placeholder="Called customer, quoted estimate…"
                                    className={inputClass}
                                />
                            </Field>
                            <div className="flex flex-wrap gap-2">
                                <a
                                    href={`tel:${message.phone}`}
                                    className={btnSecondary}
                                >
                                    Call customer
                                </a>
                                <a
                                    href={`mailto:${message.email ?? ''}`}
                                    className={`${btnSecondary} ${message.email ? '' : 'pointer-events-none opacity-40'}`}
                                >
                                    Email
                                </a>
                            </div>
                        </div>
                    </section>

                    <div className="flex flex-wrap justify-end gap-3">
                        <Link
                            href={messagesIndex().url}
                            className={btnSecondary}
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className={btnPrimary}
                        >
                            {form.processing ? 'Saving…' : 'Save changes'}
                        </button>
                    </div>
                </div>
            </form>
        </>
    );
}

MessageEdit.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default MessageEdit;
