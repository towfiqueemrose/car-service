import { Link, usePage } from '@inertiajs/react';
import { Logo } from '@/components/Logo';
import { resolveBranding } from '@/lib/branding';
import {
    ChatIcon,
    ClockIcon,
    FacebookIcon,
    InstagramIcon,
    MailIcon,
    PhoneIcon,
    PinIcon,
    YoutubeIcon,
} from '@/components/icons';
import type { ClientUser } from '@/lib/clientTypes';
import { contactWhatsAppHref } from '@/lib/contactSettings';
import { useLanguage } from '@/lib/i18n';
import {
    about,
    booking,
    contact,
    home,
    login,
    privacy,
    services,
    terms,
    trackService,
} from '@/routes';
import { dashboard as clientDashboard } from '@/routes/client';
import { index as shopIndex } from '@/routes/shop';

export function Footer() {
    const { copy, contact: contactSettings } = useLanguage();
    const { props } = usePage<{
        branding?: unknown;
        productsEnabled?: boolean;
        auth?: { user?: ClientUser | null };
    }>();
    const brandName = resolveBranding(props.branding).name;
    const productsEnabled = props.productsEnabled !== false;
    const user = props.auth?.user ?? null;

    const quickLinks = [
        { href: home(), label: copy.nav.home },
        { href: services(), label: copy.nav.services },
        { href: booking(), label: copy.nav.book },
        ...(productsEnabled
            ? [{ href: shopIndex(), label: copy.nav.shop }]
            : []),
        { href: about(), label: copy.nav.about },
        { href: contact(), label: copy.nav.contact },
        { href: trackService(), label: copy.nav.track },
        user
            ? { href: clientDashboard(), label: copy.nav.clientPanel }
            : { href: login(), label: copy.nav.signIn },
        { href: privacy(), label: copy.footer.privacy },
        { href: terms(), label: copy.footer.terms },
    ];

    const whatsappHref = contactWhatsAppHref(contactSettings.details.phone);
    const socials = [
        contactSettings.details.facebook
            ? {
                  href: contactSettings.details.facebook,
                  label: 'Facebook',
                  Icon: FacebookIcon,
              }
            : null,
        contactSettings.details.instagram
            ? {
                  href: contactSettings.details.instagram,
                  label: 'Instagram',
                  Icon: InstagramIcon,
              }
            : null,
        contactSettings.details.youtube
            ? {
                  href: contactSettings.details.youtube,
                  label: 'YouTube',
                  Icon: YoutubeIcon,
              }
            : null,
        whatsappHref
            ? { href: whatsappHref, label: 'WhatsApp', Icon: ChatIcon }
            : null,
    ].filter(
        (
            social,
        ): social is { href: string; label: string; Icon: typeof ChatIcon } =>
            social !== null,
    );

    return (
        <footer className="bg-ink text-white/60">
            <div className="hazard h-1.5" aria-hidden="true" />
            <div className="shell grid gap-10 py-14 lg:grid-cols-12 lg:gap-8 lg:py-16">
                <div className="lg:col-span-4">
                    <Logo />
                    <p className="mt-5 max-w-sm text-[15px] leading-relaxed">
                        {copy.footer.about}
                    </p>
                    <div className="mt-6 flex gap-2">
                        {socials.map(({ href, label, Icon }) => (
                            <a
                                key={label}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={label}
                                className="flex h-9 w-9 items-center justify-center border border-white/15 text-white/70 transition-colors hover:border-brand hover:bg-brand hover:text-white"
                            >
                                <Icon className="h-4 w-4" />
                            </a>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <p className="text-white overline">
                        {copy.footer.quickTitle}
                    </p>
                    <ul className="mt-5 space-y-3 text-[15px]">
                        {quickLinks.map((link) => (
                            <li key={link.label}>
                                <Link
                                    href={link.href}
                                    className="transition-colors hover:text-brand"
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="lg:col-span-3">
                    <p className="text-white overline">
                        {copy.footer.servicesTitle}
                    </p>
                    <ul className="mt-5 space-y-3 text-[15px]">
                        {copy.services.map((service) => (
                            <li key={service.id}>
                                <Link
                                    href={services()}
                                    className="transition-colors hover:text-brand"
                                >
                                    {service.title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="lg:col-span-3">
                    <p className="text-white overline">
                        {copy.footer.contactTitle}
                    </p>
                    <ul className="mt-5 space-y-4 text-[15px]">
                        <li>
                            <a
                                href={`tel:${copy.topbar.phoneHref}`}
                                className="inline-flex items-start gap-3 transition-colors hover:text-brand"
                            >
                                <PhoneIcon className="mt-1 h-4 w-4 shrink-0 text-brand" />
                                <span dir="ltr">{copy.topbar.phone}</span>
                            </a>
                        </li>
                        <li>
                            <a
                                href={`mailto:${copy.contactPage.emailText}`}
                                className="inline-flex items-start gap-3 transition-colors hover:text-brand"
                            >
                                <MailIcon className="mt-1 h-4 w-4 shrink-0 text-brand" />
                                <span dir="ltr">
                                    {copy.contactPage.emailText}
                                </span>
                            </a>
                        </li>
                        <li className="flex items-start gap-3">
                            <PinIcon className="mt-1 h-4 w-4 shrink-0 text-brand" />
                            <span>{copy.contactPage.addressText}</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <ClockIcon className="mt-1 h-4 w-4 shrink-0 text-brand" />
                            <span className="whitespace-pre-line">
                                {copy.topbar.hours}
                            </span>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-white/10">
                <div className="shell flex flex-col gap-1.5 py-5 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        {copy.footer.rights.replace(
                            /Carvice|কারভাইস/g,
                            brandName,
                        )}
                    </p>
                    <p>{copy.footer.madeIn}</p>
                </div>
            </div>
        </footer>
    );
}
