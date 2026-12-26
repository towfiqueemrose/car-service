import { Head, useForm } from '@inertiajs/react';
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
    Field,
    inputClass,
    LocalizedPair,
} from '@/components/admin/AdminUi';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Localized } from '@/lib/adminTypes';
import {
    defaultContactSettingsFromCopy,
    normalizeContactSettings,
    type ContactPageSettings,
} from '@/lib/contactSettings';
import { dictionaries } from '@/lib/i18n';
import { contact } from '@/routes';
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
        key: 'details',
        label: 'Contact details',
        sections: [
            {
                title: 'Location & hours',
                description:
                    'Shown in the top bar, footer, contact page info cards and booking summary.',
                fields: [
                    { path: 'details.location', label: 'Short location' },
                    {
                        path: 'details.address',
                        label: 'Workshop address',
                        multiline: true,
                        rows: 2,
                    },
                    {
                        path: 'details.hours',
                        label: 'Opening hours (top bar & footer)',
                    },
                    {
                        path: 'details.hoursFull',
                        label: 'Opening hours (contact page card)',
                        multiline: true,
                        rows: 2,
                    },
                ],
            },
        ],
    },
    {
        key: 'hero',
        label: 'Hero & SEO',
        sections: [
            {
                title: 'Hero & SEO',
                description:
                    'Page title, meta description and the hero banner at the top of the contact page.',
                fields: [
                    { path: 'content.metaTitle', label: 'Meta title' },
                    {
                        path: 'content.metaDescription',
                        label: 'Meta description',
                        multiline: true,
                        rows: 2,
                    },
                    { path: 'content.heroEyebrow', label: 'Hero eyebrow' },
                    { path: 'content.heroTitle', label: 'Hero title' },
                    {
                        path: 'content.heroText',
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
                    { path: 'content.callTitle', label: 'Call card title' },
                    { path: 'content.emailTitle', label: 'Email card title' },
                    {
                        path: 'content.addressTitle',
                        label: 'Address card title',
                    },
                    { path: 'content.hoursTitle', label: 'Hours card title' },
                    { path: 'content.mapPin', label: 'Map pin label' },
                    {
                        path: 'content.mapNote',
                        label: 'Map note',
                        multiline: true,
                        rows: 2,
                    },
                    {
                        path: 'content.directions',
                        label: 'Directions button text',
                    },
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
                fields: [
                    { path: 'content.formTitle', label: 'Form title' },
                    {
                        path: 'content.formText',
                        label: 'Form description',
                        multiline: true,
                        rows: 2,
                    },
                    { path: 'content.submit', label: 'Submit button text' },
                    {
                        path: 'content.privacy',
                        label: 'Privacy note',
                        multiline: true,
                        rows: 2,
                    },
                ],
            },
            {
                title: 'Field labels & placeholders',
                description:
                    'Labels, placeholders and optional markers for each contact form field.',
                fields: [
                    {
                        path: 'content.fields.name.label',
                        label: 'Name field label',
                    },
                    {
                        path: 'content.fields.name.placeholder',
                        label: 'Name placeholder',
                    },
                    {
                        path: 'content.fields.phone.label',
                        label: 'Phone field label',
                    },
                    {
                        path: 'content.fields.phone.placeholder',
                        label: 'Phone placeholder',
                    },
                    {
                        path: 'content.fields.email.label',
                        label: 'Email field label',
                    },
                    {
                        path: 'content.fields.email.placeholder',
                        label: 'Email placeholder',
                    },
                    {
                        path: 'content.fields.email.optional',
                        label: 'Email optional marker',
                    },
                    {
                        path: 'content.fields.car.label',
                        label: 'Car field label',
                    },
                    {
                        path: 'content.fields.car.placeholder',
                        label: 'Car placeholder',
                    },
                    {
                        path: 'content.fields.car.optional',
                        label: 'Car optional marker',
                    },
                    {
                        path: 'content.fields.message.label',
                        label: 'Message field label',
                    },
                    {
                        path: 'content.fields.message.placeholder',
                        label: 'Message placeholder',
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
                    { path: 'content.errors.name', label: 'Name error' },
                    { path: 'content.errors.phone', label: 'Phone error' },
                    { path: 'content.errors.email', label: 'Email error' },
                    { path: 'content.errors.message', label: 'Message error' },
                ],
            },
            {
                title: 'Success message',
                description:
                    'Shown after the contact form is submitted successfully. Use {name} and {phone} placeholders in the success text.',
                fields: [
                    { path: 'content.successTitle', label: 'Success title' },
                    {
                        path: 'content.successText',
                        label: 'Success text',
                        multiline: true,
                        rows: 2,
                    },
                    { path: 'content.successRef', label: 'Reference label' },
                    { path: 'content.successName', label: 'Name label' },
                    { path: 'content.successPhone', label: 'Phone label' },
                    { path: 'content.successEmail', label: 'Email label' },
                    {
                        path: 'content.another',
                        label: 'Send another button text',
                    },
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
    source: ContactPageSettings,
    path: string,
    value: Localized,
): ContactPageSettings {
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

    return clone as unknown as ContactPageSettings;
}

function setDetail(
    source: ContactPageSettings,
    key: keyof ContactPageSettings['details'],
    value: string,
): ContactPageSettings {
    return {
        ...source,
        details: { ...source.details, [key]: value },
    };
}

function tabForError(key: string): string {
    if (key.startsWith('details')) {
        return 'details';
    }

    for (const tab of CONTACT_TABS) {
        for (const section of tab.sections) {
            for (const field of section.fields) {
                if (
                    key === field.path ||
                    key.startsWith(`${field.path}.`) ||
                    field.path.startsWith(`${key}.`)
                ) {
                    return tab.key;
                }
            }
        }
    }

    return 'details';
}

function ContactPageSettingsPage({ settings }: Props) {
    const { can } = useAdminPermissions();
    const canUpdate = can('settings.update');
    const defaults = defaultContactSettingsFromCopy(
        dictionaries.bn,
        dictionaries.en,
    );
    const form = useForm<ContactPageSettings>(
        normalizeContactSettings(settings, defaults),
    );
    const [activeTab, setActiveTab] = useState(CONTACT_TABS[0]?.key ?? 'details');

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
                document.getElementById(`contact-settings-tab-${nextKey}`)?.focus();
            });
        }
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(contactUpdate().url, { preserveScroll: true });
    };

    const activeTabDef =
        CONTACT_TABS.find((tab) => tab.key === activeTab) ?? CONTACT_TABS[0];
    const details = form.data.details;

    return (
        <>
            <Head title="Contact Page Settings — Admin" />
            <AdminPageHeader
                eyebrow="Page settings"
                title="Contact page"
                description="Manage the contact page content and the contact details used across the whole website — top bar, footer, CTAs, booking, WhatsApp links and more."
                actions={
                    <a
                        href={contact().url}
                        target="_blank"
                        rel="noreferrer"
                        className={btnSecondary}
                    >
                        View contact page ↗
                    </a>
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
                                    : 'Save contact settings'}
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
                    {activeTabDef.key === 'details' ? (
                        <section className={cardClass}>
                            <div className="border-b border-line px-5 py-4">
                                <h2 className="headline text-xl text-ink">
                                    Contact information
                                </h2>
                                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                                    These values feed the top bar, footer, call
                                    and WhatsApp buttons, booking summary and
                                    contact page cards.
                                </p>
                            </div>

                            <div className="grid gap-5 p-5 sm:grid-cols-2">
                                <Field
                                    label="Phone number"
                                    htmlFor="contact-phone"
                                    required
                                    error={errorsRecord['details.phone']}
                                    hint="Used for call buttons and WhatsApp links. Bangla digits are generated automatically."
                                >
                                    <input
                                        id="contact-phone"
                                        type="text"
                                        dir="ltr"
                                        value={details.phone}
                                        disabled={!canUpdate}
                                        onChange={(event) =>
                                            form.setData(
                                                setDetail(
                                                    form.data,
                                                    'phone',
                                                    event.target.value,
                                                ),
                                            )
                                        }
                                        className={inputClass}
                                    />
                                </Field>

                                <Field
                                    label="Email address"
                                    htmlFor="contact-email"
                                    required
                                    error={errorsRecord['details.email']}
                                    hint="Used on the contact page, footer and booking summary."
                                >
                                    <input
                                        id="contact-email"
                                        type="email"
                                        dir="ltr"
                                        value={details.email}
                                        disabled={!canUpdate}
                                        onChange={(event) =>
                                            form.setData(
                                                setDetail(
                                                    form.data,
                                                    'email',
                                                    event.target.value,
                                                ),
                                            )
                                        }
                                        className={inputClass}
                                    />
                                </Field>

                                <Field
                                    label="Directions / map link"
                                    htmlFor="contact-map-url"
                                    error={errorsRecord['details.mapUrl']}
                                    hint="Opened by the “Get directions” button on the contact page."
                                >
                                    <input
                                        id="contact-map-url"
                                        type="url"
                                        dir="ltr"
                                        value={details.mapUrl}
                                        disabled={!canUpdate}
                                        onChange={(event) =>
                                            form.setData(
                                                setDetail(
                                                    form.data,
                                                    'mapUrl',
                                                    event.target.value,
                                                ),
                                            )
                                        }
                                        placeholder="https://maps.google.com/…"
                                        className={inputClass}
                                    />
                                </Field>

                                <Field
                                    label="Map embed URL"
                                    htmlFor="contact-map-embed"
                                    error={
                                        errorsRecord['details.mapEmbedUrl']
                                    }
                                    hint="Optional. Paste a Google Maps embed URL to replace the illustrated map. Leave empty to keep the illustration."
                                >
                                    <input
                                        id="contact-map-embed"
                                        type="url"
                                        dir="ltr"
                                        value={details.mapEmbedUrl}
                                        disabled={!canUpdate}
                                        onChange={(event) =>
                                            form.setData(
                                                setDetail(
                                                    form.data,
                                                    'mapEmbedUrl',
                                                    event.target.value,
                                                ),
                                            )
                                        }
                                        placeholder="https://www.google.com/maps/embed?…"
                                        className={inputClass}
                                    />
                                </Field>

                                <Field
                                    label="Facebook URL"
                                    htmlFor="contact-facebook"
                                    error={errorsRecord['details.facebook']}
                                    hint="Shown in the footer social links. Leave empty to hide the icon."
                                >
                                    <input
                                        id="contact-facebook"
                                        type="url"
                                        dir="ltr"
                                        value={details.facebook}
                                        disabled={!canUpdate}
                                        onChange={(event) =>
                                            form.setData(
                                                setDetail(
                                                    form.data,
                                                    'facebook',
                                                    event.target.value,
                                                ),
                                            )
                                        }
                                        placeholder="https://www.facebook.com/…"
                                        className={inputClass}
                                    />
                                </Field>

                                <Field
                                    label="Instagram URL"
                                    htmlFor="contact-instagram"
                                    error={errorsRecord['details.instagram']}
                                    hint="Leave empty to hide the footer icon."
                                >
                                    <input
                                        id="contact-instagram"
                                        type="url"
                                        dir="ltr"
                                        value={details.instagram}
                                        disabled={!canUpdate}
                                        onChange={(event) =>
                                            form.setData(
                                                setDetail(
                                                    form.data,
                                                    'instagram',
                                                    event.target.value,
                                                ),
                                            )
                                        }
                                        placeholder="https://www.instagram.com/…"
                                        className={inputClass}
                                    />
                                </Field>

                                <Field
                                    label="YouTube URL"
                                    htmlFor="contact-youtube"
                                    error={errorsRecord['details.youtube']}
                                    hint="Leave empty to hide the footer icon."
                                    className="sm:col-span-2"
                                >
                                    <input
                                        id="contact-youtube"
                                        type="url"
                                        dir="ltr"
                                        value={details.youtube}
                                        disabled={!canUpdate}
                                        onChange={(event) =>
                                            form.setData(
                                                setDetail(
                                                    form.data,
                                                    'youtube',
                                                    event.target.value,
                                                ),
                                            )
                                        }
                                        placeholder="https://www.youtube.com/…"
                                        className={inputClass}
                                    />
                                </Field>
                            </div>
                        </section>
                    ) : null}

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
                        {form.processing ? 'Saving…' : 'Save contact settings'}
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
