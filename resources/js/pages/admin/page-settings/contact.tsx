import { Head, Link, useForm } from '@inertiajs/react';
import {
    useEffect,
    useState,
    type FormEvent,
    type KeyboardEvent,
    type ReactNode,
} from 'react';
import {
    AdminPageHeader,
    btnPrimary,
    btnSecondary,
    cardClass,
    LocalizedPair,
} from '@/components/admin/AdminUi';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Localized } from '@/lib/adminTypes';
import {
    defaultContactPageContentFromCopy,
    normalizeContactPageContent,
    type ContactPageContent,
} from '@/lib/contactSettings';
import { dictionaries } from '@/lib/i18n';
import { contact } from '@/routes';
import { edit as contactDetailsEdit } from '@/routes/admin/contact';
import { update as contactUpdate } from '@/routes/admin/page-settings/contact';

type Props = {
    settings?: unknown;
};

type LocalizedFieldConfig = {
    path: string;
    label: string;
    multiline?: boolean;
    rows?: number;
};

type ContactFieldKey = 'name' | 'phone' | 'email' | 'car' | 'message';

type ContactFieldGroup = {
    key: ContactFieldKey;
    label: string;
    description: string;
    fields: LocalizedFieldConfig[];
};

const CONTACT_FIELD_GROUPS: ContactFieldGroup[] = [
    {
        key: 'name',
        label: 'Name',
        description:
            'Original field: Name. Stored as “name” and shown as the sender name in admin Messages.',
        fields: [
            { path: 'fields.name.label', label: 'Field label' },
            { path: 'fields.name.placeholder', label: 'Placeholder' },
        ],
    },
    {
        key: 'phone',
        label: 'Phone',
        description:
            'Original field: Phone. Stored as “phone” and shown under the sender contact details in admin Messages.',
        fields: [
            { path: 'fields.phone.label', label: 'Field label' },
            { path: 'fields.phone.placeholder', label: 'Placeholder' },
        ],
    },
    {
        key: 'email',
        label: 'Email',
        description:
            'Original field: Email (optional). Stored as “email” and shown under the sender contact details in admin Messages.',
        fields: [
            { path: 'fields.email.label', label: 'Field label' },
            { path: 'fields.email.placeholder', label: 'Placeholder' },
            { path: 'fields.email.optional', label: 'Optional marker' },
        ],
    },
    {
        key: 'car',
        label: 'Car model',
        description:
            'Original field: Car model (optional). Stored as “car” and shown with the sender details in admin Messages.',
        fields: [
            { path: 'fields.car.label', label: 'Field label' },
            { path: 'fields.car.placeholder', label: 'Placeholder' },
            { path: 'fields.car.optional', label: 'Optional marker' },
        ],
    },
    {
        key: 'message',
        label: 'Message',
        description:
            'Original field: Message. Stored as “message” and shown in the Message column in admin Messages.',
        fields: [
            { path: 'fields.message.label', label: 'Field label' },
            { path: 'fields.message.placeholder', label: 'Placeholder' },
        ],
    },
];

type ContactTab = {
    key: string;
    label: string;
    sections: {
        title: string;
        description?: string;
        fields: LocalizedFieldConfig[];
    }[];
};

const CONTACT_TABS: ContactTab[] = [
    {
        key: 'hero',
        label: 'Hero & SEO',
        sections: [
            {
                title: 'Hero & SEO',
                description:
                    'Page title, meta description and the hero banner at the top of the contact page.',
                fields: [
                    { path: 'metaTitle', label: 'Meta title' },
                    {
                        path: 'metaDescription',
                        label: 'Meta description',
                        multiline: true,
                        rows: 2,
                    },
                    { path: 'heroEyebrow', label: 'Hero eyebrow' },
                    { path: 'heroTitle', label: 'Hero title' },
                    {
                        path: 'heroText',
                        label: 'Hero description',
                        multiline: true,
                        rows: 3,
                    },
                ],
            },
        ],
    },
    {
        key: 'cards',
        label: 'Info cards & map',
        sections: [
            {
                title: 'Contact info cards & map',
                description:
                    'Card titles, map pin label, map note and directions button text.',
                fields: [
                    { path: 'callTitle', label: 'Call card title' },
                    { path: 'emailTitle', label: 'Email card title' },
                    { path: 'addressTitle', label: 'Address card title' },
                    { path: 'hoursTitle', label: 'Hours card title' },
                    { path: 'mapPin', label: 'Map pin label' },
                    {
                        path: 'mapNote',
                        label: 'Map note',
                        multiline: true,
                        rows: 2,
                    },
                    { path: 'directions', label: 'Directions button text' },
                ],
            },
        ],
    },
    {
        key: 'form',
        label: 'Contact form',
        sections: [
            {
                title: 'Form heading & button',
                description:
                    'Change the form heading here — for example use “Contact with us” instead of “Send us a message”.',
                fields: [
                    { path: 'formTitle', label: 'Form title' },
                    {
                        path: 'formText',
                        label: 'Form description',
                        multiline: true,
                        rows: 2,
                    },
                    { path: 'submit', label: 'Submit button text' },
                    {
                        path: 'privacy',
                        label: 'Privacy note',
                        multiline: true,
                        rows: 2,
                    },
                ],
            },
        ],
    },
    {
        key: 'messages',
        label: 'Errors & success',
        sections: [
            {
                title: 'Validation messages',
                description:
                    'Error text shown under each field when client-side validation fails.',
                fields: [
                    { path: 'errors.name', label: 'Name error' },
                    { path: 'errors.phone', label: 'Phone error' },
                    { path: 'errors.email', label: 'Email error' },
                    { path: 'errors.message', label: 'Message error' },
                ],
            },
            {
                title: 'Success message',
                description:
                    'Shown after the contact form is submitted successfully. Use {name} and {phone} placeholders in the success text.',
                fields: [
                    { path: 'successTitle', label: 'Success title' },
                    {
                        path: 'successText',
                        label: 'Success text',
                        multiline: true,
                        rows: 2,
                    },
                    { path: 'successRef', label: 'Reference label' },
                    { path: 'successName', label: 'Name label' },
                    { path: 'successPhone', label: 'Phone label' },
                    { path: 'successEmail', label: 'Email label' },
                    { path: 'another', label: 'Send another button text' },
                ],
            },
        ],
    },
];

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function getLocalized(source: unknown, path: string): Localized {
    let current: unknown = source;

    for (const segment of path.split('.')) {
        if (!isRecord(current)) {
            return { bn: '', en: '' };
        }

        current = current[segment];
    }

    if (!isRecord(current)) {
        return { bn: '', en: '' };
    }

    return {
        bn: typeof current.bn === 'string' ? current.bn : '',
        en: typeof current.en === 'string' ? current.en : '',
    };
}

function setLocalized(
    source: ContactPageContent,
    path: string,
    value: Localized,
): ContactPageContent {
    const clone = JSON.parse(JSON.stringify(source)) as Record<string, unknown>;
    const segments = path.split('.');
    let cursor = clone;

    for (const segment of segments.slice(0, -1)) {
        if (!isRecord(cursor[segment])) {
            cursor[segment] = {};
        }

        cursor = cursor[segment] as Record<string, unknown>;
    }

    const last = segments[segments.length - 1];

    if (last) {
        cursor[last] = value;
    }

    return clone as unknown as ContactPageContent;
}

function matchesError(key: string, path: string): boolean {
    return (
        key === path || key.startsWith(`${path}.`) || path.startsWith(`${key}.`)
    );
}

function tabForError(key: string): string {
    for (const group of CONTACT_FIELD_GROUPS) {
        for (const field of group.fields) {
            if (matchesError(key, field.path)) {
                return 'form';
            }
        }
    }

    for (const tab of CONTACT_TABS) {
        for (const section of tab.sections) {
            for (const field of section.fields) {
                if (matchesError(key, field.path)) {
                    return tab.key;
                }
            }
        }
    }

    return CONTACT_TABS[0]?.key ?? 'hero';
}

function ContactPageSettingsPage({ settings }: Props) {
    const { can } = useAdminPermissions();
    const canUpdate = can('settings.update');
    const defaults = defaultContactPageContentFromCopy(
        dictionaries.bn,
        dictionaries.en,
    );
    const form = useForm<ContactPageContent>(
        normalizeContactPageContent(settings, defaults),
    );
    const [activeTab, setActiveTab] = useState(CONTACT_TABS[0]?.key ?? 'hero');

    const errorsRecord = form.errors as Record<string, string | undefined>;
    const errorOf = (path: string): string | undefined => {
        const direct = errorsRecord[path];

        if (direct) {
            return direct;
        }

        return errorsRecord[`${path}.bn`] ?? errorsRecord[`${path}.en`];
    };

    const errorKeys = Object.keys(form.errors);
    const tabErrorCounts: Record<string, number> = {};

    CONTACT_TABS.forEach((tab) => {
        tabErrorCounts[tab.key] = 0;
    });

    errorKeys.forEach((key) => {
        const tabKey = tabForError(key);
        tabErrorCounts[tabKey] = (tabErrorCounts[tabKey] ?? 0) + 1;
    });

    const totalErrors = errorKeys.length;
    const firstErrorTab = CONTACT_TABS.find(
        (tab) => (tabErrorCounts[tab.key] ?? 0) > 0,
    )?.key;

    useEffect(() => {
        if (firstErrorTab) {
            setActiveTab(firstErrorTab);
        }
    }, [firstErrorTab, totalErrors]);

    const handleTabKeyDown = (
        event: KeyboardEvent<HTMLButtonElement>,
        index: number,
    ) => {
        let nextIndex: number | null = null;

        if (event.key === 'ArrowRight') {
            nextIndex = (index + 1) % CONTACT_TABS.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex = (index - 1 + CONTACT_TABS.length) % CONTACT_TABS.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = CONTACT_TABS.length - 1;
        }

        if (nextIndex !== null) {
            event.preventDefault();
            const nextKey = CONTACT_TABS[nextIndex].key;
            setActiveTab(nextKey);
            window.requestAnimationFrame(() => {
                document
                    .getElementById(`contact-settings-tab-${nextKey}`)
                    ?.focus();
            });
        }
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(contactUpdate().url, { preserveScroll: true });
    };

    const activeTabDef =
        CONTACT_TABS.find((tab) => tab.key === activeTab) ?? CONTACT_TABS[0];

    return (
        <>
            <Head title="Contact Page Settings — Admin" />
            <AdminPageHeader
                eyebrow="Page settings"
                title="Contact page copy"
                description="Manage the contact page wording that changes less often — hero text, section headings, form labels, validation messages and success messages. Phone, email, address, opening hours, map links and social links are managed in Contact → Contact Details."
                actions={
                    <>
                        <Link
                            href={contactDetailsEdit().url}
                            className={btnSecondary}
                        >
                            Manage contact details
                        </Link>
                        <a
                            href={contact().url}
                            target="_blank"
                            rel="noreferrer"
                            className={btnSecondary}
                        >
                            View contact page ↗
                        </a>
                    </>
                }
            />

            <form onSubmit={submit} className="space-y-4">
                <div className="sticky top-0 z-30 border border-line bg-white shadow-[0_10px_25px_-24px_rgba(14,16,19,0.45)]">
                    <div className="flex flex-col gap-2 px-3 py-2.5 lg:flex-row lg:items-center lg:justify-between">
                        <div
                            role="tablist"
                            aria-label="Contact page settings sections"
                            className="flex min-w-0 items-center gap-1 overflow-x-auto"
                        >
                            {CONTACT_TABS.map((tab, index) => {
                                const active = activeTab === tab.key;
                                const count = tabErrorCounts[tab.key] ?? 0;

                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        id={`contact-settings-tab-${tab.key}`}
                                        role="tab"
                                        aria-selected={active}
                                        aria-controls={`contact-settings-panel-${tab.key}`}
                                        tabIndex={active ? 0 : -1}
                                        onClick={() => setActiveTab(tab.key)}
                                        onKeyDown={(event) =>
                                            handleTabKeyDown(event, index)
                                        }
                                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                                            active
                                                ? 'bg-brand text-white'
                                                : 'text-muted hover:bg-mist hover:text-ink'
                                        }`}
                                    >
                                        {tab.label}
                                        {count > 0 ? (
                                            <span
                                                className={`inline-flex h-5 min-w-5 items-center justify-center px-1 text-xs ${
                                                    active
                                                        ? 'bg-white text-brand'
                                                        : 'bg-red-600 text-white'
                                                }`}
                                            >
                                                {count}
                                            </span>
                                        ) : null}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                type="submit"
                                disabled={!canUpdate || form.processing}
                                className={btnPrimary}
                            >
                                {form.processing
                                    ? 'Saving…'
                                    : 'Save contact page copy'}
                            </button>
                            {!canUpdate ? (
                                <p className="text-sm text-muted">
                                    You have view-only access to page settings.
                                </p>
                            ) : null}
                        </div>
                    </div>
                </div>

                <div
                    id={`contact-settings-panel-${activeTabDef.key}`}
                    role="tabpanel"
                    aria-labelledby={`contact-settings-tab-${activeTabDef.key}`}
                    className="space-y-4"
                >
                    {activeTabDef.sections.map((section) => (
                        <section key={section.title} className={cardClass}>
                            <div className="border-b border-line px-5 py-4">
                                <h2 className="headline text-xl text-ink">
                                    {section.title}
                                </h2>
                                {section.description ? (
                                    <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                                        {section.description}
                                    </p>
                                ) : null}
                            </div>

                            <div className="grid gap-5 p-5 xl:grid-cols-2">
                                {section.fields.map((field) => (
                                    <LocalizedPair
                                        key={field.path}
                                        label={field.label}
                                        value={getLocalized(
                                            form.data,
                                            field.path,
                                        )}
                                        onChange={(value) =>
                                            form.setData((previous) =>
                                                setLocalized(
                                                    previous,
                                                    field.path,
                                                    value,
                                                ),
                                            )
                                        }
                                        errors={[errorOf(field.path)]}
                                        multiline={field.multiline}
                                        rows={field.rows}
                                    />
                                ))}
                            </div>
                        </section>
                    ))}

                    {activeTabDef.key === 'form' ? (
                        <section className={cardClass}>
                            <div className="border-b border-line px-5 py-4">
                                <h2 className="headline text-xl text-ink">
                                    Field labels & placeholders
                                </h2>
                                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                                    Each field is grouped under its original
                                    name so it stays clear which data it
                                    collects.
                                </p>
                            </div>

                            <div className="border-b border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
                                <p className="font-semibold">
                                    Keep each label aligned with its original
                                    field
                                </p>
                                <p className="mt-1 leading-relaxed">
                                    These settings only change the text visitors
                                    see on the public contact form. Submitted
                                    data is still stored under the original
                                    fields — Name, Phone, Email, Car model,
                                    Message — and shown under those names in
                                    admin Messages. Don’t repurpose a field (for
                                    example, changing “Your name” to “Your
                                    age”): visitors may enter the wrong
                                    information and it will appear in the Name
                                    column.
                                </p>
                            </div>

                            <div className="space-y-4 p-5">
                                {CONTACT_FIELD_GROUPS.map((group) => {
                                    const groupCustomised = group.fields.some(
                                        (field) => {
                                            const current = getLocalized(
                                                form.data,
                                                field.path,
                                            );
                                            const original = getLocalized(
                                                defaults,
                                                field.path,
                                            );

                                            return (
                                                current.bn !== original.bn ||
                                                current.en !== original.en
                                            );
                                        },
                                    );

                                    const resetGroup = () => {
                                        form.setData((previous) => {
                                            let next = previous;

                                            for (const field of group.fields) {
                                                next = setLocalized(
                                                    next,
                                                    field.path,
                                                    getLocalized(
                                                        defaults,
                                                        field.path,
                                                    ),
                                                );
                                            }

                                            return next;
                                        });
                                    };

                                    return (
                                        <div
                                            key={group.key}
                                            className="border border-line bg-mist/20"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-white px-4 py-3">
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="text-sm font-semibold text-ink">
                                                            {group.label}
                                                        </h3>
                                                        <span className="border border-line bg-mist px-1.5 py-0.5 font-mono text-[11px] text-muted">
                                                            original field:{' '}
                                                            {group.key}
                                                        </span>
                                                        {groupCustomised ? (
                                                            <span className="border border-brand/25 bg-brand-soft px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-brand uppercase">
                                                                Customised
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                    <p className="mt-1 text-xs leading-relaxed text-muted">
                                                        {group.description}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={resetGroup}
                                                    disabled={
                                                        !canUpdate ||
                                                        !groupCustomised
                                                    }
                                                    className="cursor-pointer border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    Reset to default
                                                </button>
                                            </div>

                                            <div className="grid gap-5 p-4 xl:grid-cols-2">
                                                {group.fields.map((field) => {
                                                    const current =
                                                        getLocalized(
                                                            form.data,
                                                            field.path,
                                                        );
                                                    const original =
                                                        getLocalized(
                                                            defaults,
                                                            field.path,
                                                        );
                                                    const customised =
                                                        current.bn !==
                                                            original.bn ||
                                                        current.en !==
                                                            original.en;

                                                    return (
                                                        <LocalizedPair
                                                            key={field.path}
                                                            label={field.label}
                                                            badge={
                                                                customised ? (
                                                                    <span className="bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-brand uppercase">
                                                                        Customised
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-[10px] font-semibold tracking-wide text-muted/70 uppercase">
                                                                        Default
                                                                    </span>
                                                                )
                                                            }
                                                            reference={`Original: ${original.bn} / ${original.en}`}
                                                            value={current}
                                                            onChange={(value) =>
                                                                form.setData(
                                                                    (
                                                                        previous,
                                                                    ) =>
                                                                        setLocalized(
                                                                            previous,
                                                                            field.path,
                                                                            value,
                                                                        ),
                                                                )
                                                            }
                                                            errors={[
                                                                errorOf(
                                                                    field.path,
                                                                ),
                                                            ]}
                                                        />
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    ) : null}
                </div>

                <div className="flex flex-wrap justify-end gap-3 pb-2">
                    <a href={contact().url} className={btnSecondary}>
                        Cancel
                    </a>
                    <button
                        type="submit"
                        disabled={!canUpdate || form.processing}
                        className={btnPrimary}
                    >
                        {form.processing ? 'Saving…' : 'Save contact page copy'}
                    </button>
                </div>
            </form>
        </>
    );
}

ContactPageSettingsPage.layout = (page: ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);

export default ContactPageSettingsPage;
