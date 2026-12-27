import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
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
    defaultContactDetailsFromCopy,
    normalizeContactDetails,
    type ContactDetails,
} from '@/lib/contactSettings';
import { dictionaries } from '@/lib/i18n';
import { contact } from '@/routes';
import { update as contactUpdate } from '@/routes/admin/contact';
import { edit as contactPageSettingsEdit } from '@/routes/admin/page-settings/contact';

type Props = {
    details?: unknown;
};

function ContactDetailsPage({ details }: Props) {
    const { can } = useAdminPermissions();
    const canUpdate = can('settings.update');
    const defaults = defaultContactDetailsFromCopy(
        dictionaries.bn,
        dictionaries.en,
    );
    const form = useForm<ContactDetails>(
        normalizeContactDetails(details, defaults),
    );
    const errorsRecord = form.errors as Record<string, string | undefined>;

    const setLocalized = (
        key: 'location' | 'address' | 'hours' | 'hoursFull',
        value: Localized,
    ) => {
        form.setData((previous) => ({ ...previous, [key]: value }));
    };

    const setField = (key: keyof ContactDetails, value: string) => {
        form.setData((previous) => ({ ...previous, [key]: value }));
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(contactUpdate().url, { preserveScroll: true });
    };

    return (
        <>
            <Head title="Contact details — Admin" />
            <AdminPageHeader
                eyebrow="Contact"
                title="Contact details"
                description="Manage the phone number, email, address, opening hours, map links and social links used across the whole website — top bar, footer, contact page, booking, legal pages, CTAs and WhatsApp buttons."
                actions={
                    <>
                        <Link
                            href={contactPageSettingsEdit().url}
                            className={btnSecondary}
                        >
                            Contact page copy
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

            <form onSubmit={submit} className="space-y-6">
                <section className={cardClass}>
                    <div className="border-b border-line px-5 py-4">
                        <h2 className="headline text-xl text-ink">
                            Phone & email
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                            Used for call buttons, WhatsApp links, the contact
                            page info cards, footer and booking summary.
                        </p>
                    </div>
                    <div className="grid gap-5 p-5 sm:grid-cols-2">
                        <Field
                            label="Phone number"
                            htmlFor="contact-phone"
                            required
                            error={errorsRecord.phone}
                            hint="Enter the full number with country code (e.g. +880 1712-345678). Bangla digits are generated automatically."
                        >
                            <input
                                id="contact-phone"
                                type="text"
                                dir="ltr"
                                value={form.data.phone}
                                disabled={!canUpdate}
                                onChange={(event) =>
                                    setField('phone', event.target.value)
                                }
                                className={inputClass}
                            />
                        </Field>
                        <Field
                            label="Email address"
                            htmlFor="contact-email"
                            required
                            error={errorsRecord.email}
                            hint="Shown on the contact page, footer and booking summary."
                        >
                            <input
                                id="contact-email"
                                type="email"
                                dir="ltr"
                                value={form.data.email}
                                disabled={!canUpdate}
                                onChange={(event) =>
                                    setField('email', event.target.value)
                                }
                                className={inputClass}
                            />
                        </Field>
                    </div>
                </section>

                <section className={cardClass}>
                    <div className="border-b border-line px-5 py-4">
                        <h2 className="headline text-xl text-ink">
                            Location & opening hours
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                            Shown in the top bar, footer, contact page info
                            cards, map block and legal pages.
                        </p>
                    </div>
                    <div className="grid gap-5 p-5 xl:grid-cols-2">
                        <LocalizedPair
                            label="Short location (top bar)"
                            value={form.data.location}
                            onChange={(value) =>
                                setLocalized('location', value)
                            }
                            errors={[
                                errorsRecord.location,
                                errorsRecord['location.bn'],
                                errorsRecord['location.en'],
                            ]}
                        />
                        <LocalizedPair
                            label="Workshop address"
                            value={form.data.address}
                            onChange={(value) => setLocalized('address', value)}
                            errors={[
                                errorsRecord.address,
                                errorsRecord['address.bn'],
                                errorsRecord['address.en'],
                            ]}
                            multiline
                            rows={2}
                        />
                        <LocalizedPair
                            label="Opening hours (top bar & footer)"
                            value={form.data.hours}
                            onChange={(value) => setLocalized('hours', value)}
                            errors={[
                                errorsRecord.hours,
                                errorsRecord['hours.bn'],
                                errorsRecord['hours.en'],
                            ]}
                        />
                        <LocalizedPair
                            label="Opening hours (contact page card)"
                            value={form.data.hoursFull}
                            onChange={(value) =>
                                setLocalized('hoursFull', value)
                            }
                            errors={[
                                errorsRecord.hoursFull,
                                errorsRecord['hoursFull.bn'],
                                errorsRecord['hoursFull.en'],
                            ]}
                            multiline
                            rows={2}
                        />
                    </div>
                </section>

                <section className={cardClass}>
                    <div className="border-b border-line px-5 py-4">
                        <h2 className="headline text-xl text-ink">Map links</h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                            The directions link opens in Google Maps. Add an
                            embed URL to show a real interactive map on the
                            contact page instead of the illustrated map.
                        </p>
                    </div>
                    <div className="grid gap-5 p-5 sm:grid-cols-2">
                        <Field
                            label="Directions / map link"
                            htmlFor="contact-map-url"
                            error={errorsRecord.mapUrl}
                            hint="Opened by the “Get directions” button on the contact page."
                        >
                            <input
                                id="contact-map-url"
                                type="url"
                                dir="ltr"
                                value={form.data.mapUrl}
                                disabled={!canUpdate}
                                onChange={(event) =>
                                    setField('mapUrl', event.target.value)
                                }
                                placeholder="https://maps.google.com/…"
                                className={inputClass}
                            />
                        </Field>
                        <Field
                            label="Map embed URL"
                            htmlFor="contact-map-embed"
                            error={errorsRecord.mapEmbedUrl}
                            hint="Optional. Leave empty to keep the illustrated map."
                        >
                            <input
                                id="contact-map-embed"
                                type="url"
                                dir="ltr"
                                value={form.data.mapEmbedUrl}
                                disabled={!canUpdate}
                                onChange={(event) =>
                                    setField('mapEmbedUrl', event.target.value)
                                }
                                placeholder="https://www.google.com/maps/embed?…"
                                className={inputClass}
                            />
                        </Field>
                    </div>
                </section>

                <section className={cardClass}>
                    <div className="border-b border-line px-5 py-4">
                        <h2 className="headline text-xl text-ink">
                            Social links
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                            Shown as icons in the footer. Leave a field empty to
                            hide that icon. WhatsApp uses the phone number above
                            automatically.
                        </p>
                    </div>
                    <div className="grid gap-5 p-5 sm:grid-cols-3">
                        <Field
                            label="Facebook URL"
                            htmlFor="contact-facebook"
                            error={errorsRecord.facebook}
                        >
                            <input
                                id="contact-facebook"
                                type="url"
                                dir="ltr"
                                value={form.data.facebook}
                                disabled={!canUpdate}
                                onChange={(event) =>
                                    setField('facebook', event.target.value)
                                }
                                placeholder="https://www.facebook.com/…"
                                className={inputClass}
                            />
                        </Field>
                        <Field
                            label="Instagram URL"
                            htmlFor="contact-instagram"
                            error={errorsRecord.instagram}
                        >
                            <input
                                id="contact-instagram"
                                type="url"
                                dir="ltr"
                                value={form.data.instagram}
                                disabled={!canUpdate}
                                onChange={(event) =>
                                    setField('instagram', event.target.value)
                                }
                                placeholder="https://www.instagram.com/…"
                                className={inputClass}
                            />
                        </Field>
                        <Field
                            label="YouTube URL"
                            htmlFor="contact-youtube"
                            error={errorsRecord.youtube}
                        >
                            <input
                                id="contact-youtube"
                                type="url"
                                dir="ltr"
                                value={form.data.youtube}
                                disabled={!canUpdate}
                                onChange={(event) =>
                                    setField('youtube', event.target.value)
                                }
                                placeholder="https://www.youtube.com/…"
                                className={inputClass}
                            />
                        </Field>
                    </div>
                </section>

                <div className="flex flex-wrap items-center justify-end gap-3 pb-2">
                    {!canUpdate ? (
                        <p className="mr-auto text-sm text-muted">
                            You have view-only access to contact settings.
                        </p>
                    ) : null}
                    <button
                        type="submit"
                        disabled={!canUpdate || form.processing}
                        className={btnPrimary}
                    >
                        {form.processing ? 'Saving…' : 'Save contact details'}
                    </button>
                </div>
            </form>
        </>
    );
}

ContactDetailsPage.layout = (page: ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);

export default ContactDetailsPage;
