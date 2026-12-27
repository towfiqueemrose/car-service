import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import {
    ActionMenu,
    Badge,
    btnPrimary,
    btnSecondary,
    cardClass,
    Field,
    inputClass,
    type ActionMenuItem,
} from '@/components/admin/AdminUi';
import {
    ArrowLeftIcon,
    CarIcon,
    ClockIcon,
    FileTextIcon,
    MailIcon,
    PhoneIcon,
    WrenchIcon,
} from '@/components/icons';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import { humanize, messageTones } from '@/lib/adminTypes';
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
    car: string | null;
    service: string | null;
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

function formatDateTime(value: string | null): string {
    if (!value) {
        return '—';
    }

    const parsed = new Date(value.replace(' ', 'T'));

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

function MessageEdit({ message, statuses }: Props) {
    const form = useForm({
        name: message.name,
        phone: message.phone,
        email: message.email ?? '',
        car: message.car ?? '',
        service: message.service ?? '',
        preferredDate: message.preferredDate ?? '',
        slot: message.slot ?? '',
        message: message.message ?? '',
        status: message.status,
        adminNotes: message.adminNotes ?? '',
    });
    const { data, setData } = form;
    const { can } = useAdminPermissions();

    const actionItems: ActionMenuItem[] = [
        {
            label: 'Call customer',
            href: `tel:${message.phone}`,
        },
    ];

    if (message.email) {
        actionItems.push({
            label: 'Email customer',
            href: `mailto:${message.email}`,
        });
    } else {
        actionItems.push({
            type: 'button',
            label: 'Email customer',
            disabled: true,
            onClick: () => {},
        });
    }

    if (can('messages.delete')) {
        actionItems.push({
            type: 'delete',
            url: messagesDestroy(message.id).url,
            title: 'Delete this message?',
            description: `Message ${message.reference} from ${message.name} will be permanently removed from the inbox.`,
        });
    }

    const statusTone = messageTones[message.status] ?? 'slate';
    const requestMeta = [message.preferredDate, message.slot]
        .filter(Boolean)
        .join(' · ');

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(messagesUpdate(message.id).url);
    };

    return (
        <>
            <Head title={`Message ${message.reference} — Admin`} />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href={messagesIndex().url}
                    className="inline-flex h-10 items-center gap-2 border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
                >
                    <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
                    All messages
                </Link>
                <ActionMenu
                    items={actionItems}
                    label={`Actions for message ${message.reference}`}
                />
            </div>

            <section className="relative overflow-hidden border border-line bg-ink text-white">
                <div
                    className="grid-lines absolute inset-0 opacity-60"
                    aria-hidden="true"
                />
                <div
                    className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full border-[26px] border-brand/20"
                    aria-hidden="true"
                />
                <div className="relative p-6 sm:p-8">
                    <p className="eyebrow">
                        <span className="h-2 w-2 bg-brand" aria-hidden="true" />
                        Message details
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                        <h1 className="headline text-3xl text-white sm:text-[2.1rem]">
                            {message.reference}
                        </h1>
                        <Badge tone={statusTone as never}>
                            {humanize(message.status)}
                        </Badge>
                    </div>
                    <p className="mt-2 text-sm text-white/55">
                        Received {formatDateTime(message.createdAt)} from{' '}
                        {message.name}
                    </p>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <PhoneIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Phone
                            </p>
                            <p
                                className="mt-1 text-sm font-semibold text-white"
                                dir="ltr"
                            >
                                {message.phone}
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <MailIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Email
                            </p>
                            <p className="mt-1 text-sm font-semibold break-all text-white">
                                {message.email || 'Not provided'}
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <CarIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Vehicle
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {message.car || 'Not provided'}
                            </p>
                        </div>

                        <div className="border border-white/10 bg-white/[0.04] p-4">
                            <span className="flex h-9 w-9 items-center justify-center bg-brand/10 text-brand">
                                <WrenchIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <p className="mt-4 text-[10px] font-semibold tracking-[0.16em] text-white/40 uppercase">
                                Request
                            </p>
                            <p className="mt-1 text-sm font-semibold text-white">
                                {message.service || 'General inquiry'}
                            </p>
                            {requestMeta ? (
                                <p className="mt-0.5 text-xs text-white/45">
                                    {requestMeta}
                                </p>
                            ) : null}
                        </div>
                    </div>
                </div>
            </section>

            <form
                id="message-edit-form"
                onSubmit={submit}
                className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]"
            >
                <div className="space-y-6">
                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <FileTextIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">
                                Enquiry details
                            </h2>
                        </div>
                        <div className="grid gap-5 p-5 sm:grid-cols-2">
                            <Field
                                label="Name"
                                required
                                error={form.errors.name}
                            >
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                            <Field
                                label="Phone"
                                required
                                error={form.errors.phone}
                            >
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
                            <Field label="Vehicle" error={form.errors.car}>
                                <input
                                    type="text"
                                    value={data.car}
                                    onChange={(e) =>
                                        setData('car', e.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Service" error={form.errors.service}>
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
                            <Field
                                label="Preferred slot"
                                error={form.errors.slot}
                            >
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
                </div>

                <div className="space-y-6">
                    <section className={cardClass}>
                        <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
                            <span className="flex h-8 w-8 items-center justify-center bg-brand-soft text-brand">
                                <ClockIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <h2 className="headline text-xl text-ink">
                                Status & follow-up
                            </h2>
                        </div>
                        <div className="space-y-5 p-5">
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
                                            {humanize(status)}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field
                                label="Internal notes"
                                error={form.errors.adminNotes}
                            >
                                <textarea
                                    rows={6}
                                    value={data.adminNotes}
                                    onChange={(e) =>
                                        setData('adminNotes', e.target.value)
                                    }
                                    placeholder="Called customer, quoted estimate…"
                                    className={inputClass}
                                />
                            </Field>
                            <p className="border-t border-line pt-4 text-xs leading-relaxed text-muted">
                                Use the three-dot menu above to call or email
                                the customer, or delete this message.
                            </p>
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
