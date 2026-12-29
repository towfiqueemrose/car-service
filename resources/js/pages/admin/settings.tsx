import { Head, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import {
    AdminPageHeader,
    Badge,
    btnPrimary,
    btnSecondary,
    cardClass,
    Field,
    inputClass,
} from '@/components/admin/AdminUi';
import { BrandingUploadButton } from '@/components/admin/BrandingUploadButton';
import { LogoMark } from '@/components/Logo';
import { useAdminPermissions } from '@/hooks/useAdminPermissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import { home } from '@/routes';
import {
    branding as settingsBrandingUpdate,
    products as settingsProductsUpdate,
    update as settingsUpdate,
} from '@/routes/admin/settings';

type CoverageStats = {
    total: number;
    missingBn: number;
    missingEn: number;
    both: number;
};

type BrandingSettings = {
    name: string;
    logo: string | null;
    favicon: string | null;
};

type Props = {
    defaultLocale: 'bn' | 'en';
    branding: BrandingSettings;
    productsEnabled: boolean;
    coverage: {
        products: CoverageStats;
        services: CoverageStats;
    };
};

const localeOptions: {
    value: 'bn' | 'en';
    label: string;
    description: string;
}[] = [
    {
        value: 'bn',
        label: 'Bangla (বাংলা)',
        description:
            'Show Bangla first when content exists in both Bangla and English.',
    },
    {
        value: 'en',
        label: 'English',
        description:
            'Show English first when content exists in both Bangla and English.',
    },
];

function SettingsPage({
    defaultLocale,
    branding,
    productsEnabled,
    coverage,
}: Props) {
    const { can } = useAdminPermissions();
    const canUpdate = can('settings.update');
    const form = useForm({
        default_locale: defaultLocale,
    });
    const brandForm = useForm({
        name: branding.name,
        logo: branding.logo ?? '',
        favicon: branding.favicon ?? '',
    });
    const productForm = useForm({
        enabled: productsEnabled,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.put(settingsUpdate().url, { preserveScroll: true });
    };

    const submitBranding = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        brandForm.put(settingsBrandingUpdate().url, {
            preserveScroll: true,
        });
    };

    const submitProducts = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        productForm.put(settingsProductsUpdate().url, {
            preserveScroll: true,
        });
    };

    const coverageRows: { key: keyof Props['coverage']; label: string }[] = [
        { key: 'products', label: 'Products' },
        { key: 'services', label: 'Services' },
    ];

    return (
        <>
            <Head title="Site settings — Admin" />
            <AdminPageHeader
                eyebrow="Site configuration"
                title="Site settings"
                description="Manage brand identity, default website language and translation coverage across your catalog."
                actions={
                    <a
                        href={home().url}
                        target="_blank"
                        rel="noreferrer"
                        className={btnSecondary}
                    >
                        View public site ↗
                    </a>
                }
            />

            <form onSubmit={submitBranding} className={cardClass}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
                    <div>
                        <h2 className="headline text-xl text-ink">
                            Brand identity
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                            Upload a logo, set the site name and favicon. These
                            appear across the public website and admin panel.
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 p-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                    <div className="space-y-5">
                        <Field
                            label="Site name"
                            htmlFor="brand-name"
                            error={brandForm.errors.name}
                            hint="Shown in the logo, browser title and footer copyright."
                            required
                        >
                            <input
                                id="brand-name"
                                type="text"
                                maxLength={80}
                                value={brandForm.data.name}
                                disabled={!canUpdate}
                                onChange={(event) =>
                                    brandForm.setData(
                                        'name',
                                        event.target.value,
                                    )
                                }
                                className={inputClass}
                            />
                        </Field>

                        <Field
                            label="Logo"
                            htmlFor="brand-logo"
                            error={brandForm.errors.logo}
                            hint="Shown as the logo mark beside the site name. PNG, JPG, WebP, GIF, SVG or ICO up to 4 MB."
                        >
                            <div className="flex flex-wrap items-start gap-2">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-ink p-1">
                                    <LogoMark
                                        src={brandForm.data.logo || null}
                                        className="h-full w-full object-contain"
                                    />
                                </span>
                                <input
                                    id="brand-logo"
                                    type="text"
                                    value={brandForm.data.logo}
                                    disabled={!canUpdate}
                                    onChange={(event) =>
                                        brandForm.setData(
                                            'logo',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="/uploads/images/branding/logo.png"
                                    className={`${inputClass} min-w-[180px] flex-1`}
                                />
                                <BrandingUploadButton
                                    label="Upload"
                                    disabled={!canUpdate}
                                    onUploaded={(url) =>
                                        brandForm.setData('logo', url)
                                    }
                                />
                                {brandForm.data.logo ? (
                                    <button
                                        type="button"
                                        disabled={!canUpdate}
                                        onClick={() =>
                                            brandForm.setData('logo', '')
                                        }
                                        className="h-10 cursor-pointer border border-line px-3 text-sm font-semibold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Remove
                                    </button>
                                ) : null}
                            </div>
                        </Field>

                        <Field
                            label="Favicon"
                            htmlFor="brand-favicon"
                            error={brandForm.errors.favicon}
                            hint="Browser tab icon. PNG, SVG or ICO recommended (square, up to 4 MB)."
                        >
                            <div className="flex flex-wrap items-start gap-2">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-white p-1">
                                    <img
                                        src={
                                            brandForm.data.favicon ||
                                            '/favicon.svg'
                                        }
                                        alt=""
                                        className="h-full w-full object-contain"
                                    />
                                </span>
                                <input
                                    id="brand-favicon"
                                    type="text"
                                    value={brandForm.data.favicon}
                                    disabled={!canUpdate}
                                    onChange={(event) =>
                                        brandForm.setData(
                                            'favicon',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="/uploads/images/branding/favicon.png"
                                    className={`${inputClass} min-w-[180px] flex-1`}
                                />
                                <BrandingUploadButton
                                    label="Upload"
                                    disabled={!canUpdate}
                                    onUploaded={(url) =>
                                        brandForm.setData('favicon', url)
                                    }
                                />
                                {brandForm.data.favicon ? (
                                    <button
                                        type="button"
                                        disabled={!canUpdate}
                                        onClick={() =>
                                            brandForm.setData('favicon', '')
                                        }
                                        className="h-10 cursor-pointer border border-line px-3 text-sm font-semibold text-red-600 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Remove
                                    </button>
                                ) : null}
                            </div>
                        </Field>

                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                type="submit"
                                disabled={!canUpdate || brandForm.processing}
                                className={btnPrimary}
                            >
                                {brandForm.processing
                                    ? 'Saving…'
                                    : 'Save brand identity'}
                            </button>
                            {!canUpdate ? (
                                <p className="text-sm text-muted">
                                    You have view-only access to site settings.
                                </p>
                            ) : null}
                        </div>
                    </div>

                    <div className="border border-line bg-ink p-5 text-white">
                        <p className="text-xs font-semibold tracking-[0.14em] text-white/45 uppercase">
                            Live preview
                        </p>
                        <div className="mt-4 flex items-center">
                            <LogoMark
                                src={brandForm.data.logo || null}
                                className={
                                    brandForm.data.logo
                                        ? 'h-16 w-auto max-w-full'
                                        : 'h-14 w-14 shrink-0'
                                }
                            />
                        </div>
                        <div className="mt-5 border-t border-white/10 pt-4">
                            <p className="text-xs font-semibold tracking-[0.14em] text-white/45 uppercase">
                                Browser tab preview
                            </p>
                            <div className="mt-2 flex items-center gap-2">
                                <img
                                    src={
                                        brandForm.data.favicon || '/favicon.svg'
                                    }
                                    alt=""
                                    className="h-5 w-5 shrink-0 object-contain"
                                />
                                <span className="truncate text-sm text-white/75">
                                    {brandForm.data.name.trim() || 'Site name'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </form>

            <form onSubmit={submit} className={`${cardClass} mt-6`}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
                    <div>
                        <h2 className="headline text-xl text-ink">
                            Default website language
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                            Used for new visitors and anyone who has not picked
                            a language from the navbar yet. Manually chosen
                            languages stay saved on the visitor&apos;s device.
                        </p>
                    </div>
                    <Badge tone="brand">
                        Current: {defaultLocale === 'en' ? 'English' : 'Bangla'}
                    </Badge>
                </div>

                <div className="space-y-4 p-5">
                    <div className="grid gap-3 sm:grid-cols-2">
                        {localeOptions.map((option) => {
                            const selected =
                                form.data.default_locale === option.value;

                            return (
                                <label
                                    key={option.value}
                                    className={`flex items-start gap-3 border p-4 transition-colors ${
                                        selected
                                            ? 'border-brand bg-brand-soft/40'
                                            : 'border-line bg-white hover:border-ink/30'
                                    } ${canUpdate ? 'cursor-pointer' : 'cursor-not-allowed opacity-75'}`}
                                >
                                    <input
                                        type="radio"
                                        name="default_locale"
                                        value={option.value}
                                        checked={selected}
                                        disabled={!canUpdate}
                                        onChange={() =>
                                            form.setData(
                                                'default_locale',
                                                option.value,
                                            )
                                        }
                                        className="mt-1 h-4 w-4 accent-brand"
                                    />
                                    <span className="min-w-0">
                                        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                                            {option.label}
                                            {defaultLocale === option.value ? (
                                                <Badge tone="slate">
                                                    Saved default
                                                </Badge>
                                            ) : null}
                                        </span>
                                        <span className="mt-1 block text-sm leading-relaxed text-muted">
                                            {option.description}
                                        </span>
                                    </span>
                                </label>
                            );
                        })}
                    </div>

                    <p className="text-sm leading-relaxed text-muted">
                        Content that only exists in one language always shows
                        that language, regardless of the default. Visitors can
                        still switch languages anytime from the navbar.
                    </p>

                    {form.errors.default_locale ? (
                        <p className="text-sm text-red-600">
                            {form.errors.default_locale}
                        </p>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="submit"
                            disabled={!canUpdate || form.processing}
                            className={btnPrimary}
                        >
                            {form.processing
                                ? 'Saving…'
                                : 'Save default language'}
                        </button>
                        {!canUpdate ? (
                            <p className="text-sm text-muted">
                                You have view-only access to site settings.
                            </p>
                        ) : null}
                    </div>
                </div>
            </form>

            <form onSubmit={submitProducts} className={`${cardClass} mt-6`}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
                    <div>
                        <h2 className="headline text-xl text-ink">
                            Products section
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                            Turn the public Shop on or off. When disabled, all
                            public shop routes return 404 and Shop links are
                            hidden from the website. Admin product management
                            stays available.
                        </p>
                    </div>
                    <Badge
                        tone={productForm.data.enabled ? 'green' : 'slate'}
                    >
                        {productForm.data.enabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                </div>

                <div className="space-y-4 p-5">
                    <label
                        className={`flex items-start gap-3 border p-4 transition-colors ${
                            productForm.data.enabled
                                ? 'border-brand bg-brand-soft/40'
                                : 'border-line bg-white'
                        } ${canUpdate ? 'cursor-pointer' : 'cursor-not-allowed opacity-75'}`}
                    >
                        <input
                            type="checkbox"
                            checked={productForm.data.enabled}
                            disabled={!canUpdate}
                            onChange={(event) =>
                                productForm.setData(
                                    'enabled',
                                    event.target.checked,
                                )
                            }
                            className="mt-1 h-4 w-4 accent-brand"
                        />
                        <span className="min-w-0">
                            <span className="block text-sm font-semibold text-ink">
                                Show products on the public website
                            </span>
                            <span className="mt-1 block text-sm leading-relaxed text-muted">
                                Disabling hides Shop from the navbar and footer
                                and disables every public /shop route.
                            </span>
                        </span>
                    </label>

                    {productForm.errors.enabled ? (
                        <p className="text-sm text-red-600">
                            {productForm.errors.enabled}
                        </p>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="submit"
                            disabled={!canUpdate || productForm.processing}
                            className={btnPrimary}
                        >
                            {productForm.processing
                                ? 'Saving…'
                                : 'Save products visibility'}
                        </button>
                        {!canUpdate ? (
                            <p className="text-sm text-muted">
                                You have view-only access to site settings.
                            </p>
                        ) : null}
                    </div>
                </div>
            </form>

            <section className={`${cardClass} mt-6`}>
                <div className="border-b border-line px-5 py-4">
                    <h2 className="headline text-xl text-ink">
                        Translation coverage
                    </h2>
                    <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                        Quick check of product names and service titles. Entries
                        missing one language still work on the public site — the
                        filled language is shown in both language modes.
                    </p>
                </div>
                <div className="divide-y divide-line">
                    {coverageRows.map(({ key, label }) => {
                        const stats = coverage[key];

                        return (
                            <div
                                key={key}
                                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                            >
                                <div>
                                    <p className="text-sm font-semibold text-ink">
                                        {label}{' '}
                                        <span className="font-normal text-muted">
                                            ({stats.total})
                                        </span>
                                    </p>
                                    <p className="mt-0.5 text-sm text-muted">
                                        {stats.both} in both languages
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Badge
                                        tone={
                                            stats.missingBn > 0
                                                ? 'amber'
                                                : 'green'
                                        }
                                    >
                                        Bangla missing: {stats.missingBn}
                                    </Badge>
                                    <Badge
                                        tone={
                                            stats.missingEn > 0
                                                ? 'amber'
                                                : 'green'
                                        }
                                    >
                                        English missing: {stats.missingEn}
                                    </Badge>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </>
    );
}

SettingsPage.layout = (page: ReactNode) => <AdminLayout>{page}</AdminLayout>;

export default SettingsPage;
