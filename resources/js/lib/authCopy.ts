import type { IconName } from '@/components/icons';
import type { Lang } from '@/lib/i18n';

export type AuthCopy = {
    common: {
        breadcrumbAria: string;
        demoNote: string;
        panel: {
            eyebrow: string;
            title: string;
            titleAccent: string;
            text: string;
            points: { icon: IconName; title: string; text: string }[];
            helpLabel: string;
        };
    };
    login: {
        metaTitle: string;
        metaDescription: string;
        breadcrumb: string;
        eyebrow: string;
        title: string;
        subtitle: string;
        emailLabel: string;
        emailPlaceholder: string;
        passwordLabel: string;
        passwordPlaceholder: string;
        showPassword: string;
        hidePassword: string;
        remember: string;
        forgot: string;
        submit: string;
        submitting: string;
        noAccount: string;
        registerLink: string;
        trackNote: string;
        trackLink: string;
        errors: {
            emailRequired: string;
            emailInvalid: string;
            passwordRequired: string;
        };
        success: {
            eyebrow: string;
            title: string;
            text: string;
            demoNote: string;
            trackCta: string;
            homeCta: string;
            reset: string;
        };
    };
    register: {
        metaTitle: string;
        metaDescription: string;
        breadcrumb: string;
        eyebrow: string;
        title: string;
        subtitle: string;
        nameLabel: string;
        namePlaceholder: string;
        phoneLabel: string;
        phonePlaceholder: string;
        emailLabel: string;
        emailPlaceholder: string;
        passwordLabel: string;
        passwordPlaceholder: string;
        confirmLabel: string;
        confirmPlaceholder: string;
        showPassword: string;
        hidePassword: string;
        passwordHint: string;
        strengthLabel: string;
        strength: { weak: string; medium: string; strong: string };
        consent: string;
        legalNote: {
            prefix: string;
            terms: string;
            conjunction: string;
            privacy: string;
            suffix: string;
        };
        submit: string;
        submitting: string;
        haveAccount: string;
        loginLink: string;
        errors: {
            nameRequired: string;
            phoneRequired: string;
            phoneInvalid: string;
            emailRequired: string;
            emailInvalid: string;
            passwordRequired: string;
            passwordMin: string;
            confirmRequired: string;
            confirmMismatch: string;
            consentRequired: string;
        };
        success: {
            eyebrow: string;
            title: string;
            text: string;
            demoNote: string;
            loginCta: string;
            trackCta: string;
            reset: string;
        };
    };
};

export const authCopy: Record<Lang, AuthCopy> = {
    bn: {
        common: {
            breadcrumbAria: 'ব্রেডক্রাম্ব',
            demoNote:
                'এটি একটি ডেমো পেজ—এখানে কোনো আসল অ্যাকাউন্ট তৈরি বা সাইন-ইন হয় না।',
            panel: {
                eyebrow: 'ক্লায়েন্ট পোর্টাল',
                title: 'আপনার গাড়ির যত্ন,',
                titleAccent: 'সব এক জায়গায়।',
                text: 'সার্ভিস হিস্ট্রি, এস্টিমেট অনুমোদন আর অর্ডারের খোঁজ—সব এক অ্যাকাউন্ট থেকে।',
                points: [
                    {
                        icon: 'file',
                        title: 'লাইভ সার্ভিস আপডেট',
                        text: 'কাজের প্রতিটি ধাপ, ছবি আর মেকানিকের নোট রিয়েল টাইমে দেখুন।',
                    },
                    {
                        icon: 'shield',
                        title: 'এস্টিমেট অনুমোদন',
                        text: 'অতিরিক্ত কাজ শুরুর আগেই দাম দেখে অনুমোদন দিন।',
                    },
                    {
                        icon: 'clock',
                        title: 'দ্রুত পুনরায় বুকিং',
                        text: 'সেভ করা গাড়ি ও আগের অর্ডার থেকে এক ক্লিকেই আবার বুক করুন।',
                    },
                ],
                helpLabel: 'সাহায্য দরকার? কল করুন',
            },
        },
        login: {
            metaTitle: 'সাইন ইন — ক্লায়েন্ট পোর্টাল',
            metaDescription:
                'Carvice ক্লায়েন্ট পোর্টালে সাইন ইন করুন—সার্ভিস হিস্ট্রি, এস্টিমেট অনুমোদন ও অর্ডারের আপডেট এক জায়গায় দেখুন।',
            breadcrumb: 'সাইন ইন',
            eyebrow: 'আবার স্বাগতম',
            title: 'আপনার অ্যাকাউন্টে সাইন ইন করুন',
            subtitle: 'সার্ভিসের আপডেট, এস্টিমেট ও অর্ডারের তথ্য একই জায়গায় দেখুন।',
            emailLabel: 'ইমেইল ঠিকানা',
            emailPlaceholder: 'you@example.com',
            passwordLabel: 'পাসওয়ার্ড',
            passwordPlaceholder: 'আপনার পাসওয়ার্ড লিখুন',
            showPassword: 'পাসওয়ার্ড দেখুন',
            hidePassword: 'পাসওয়ার্ড লুকান',
            remember: 'আমাকে মনে রাখুন',
            forgot: 'পাসওয়ার্ড ভুলেছেন?',
            submit: 'সাইন ইন করুন',
            submitting: 'সাইন ইন হচ্ছে…',
            noAccount: 'নতুন ব্যবহারকারী?',
            registerLink: 'অ্যাকাউন্ট তৈরি করুন',
            trackNote: 'শুধু সার্ভিস ট্র্যাক করতে চান? সাইন-ইন ছাড়াই দেখতে পারবেন।',
            trackLink: 'সার্ভিস ট্র্যাক করুন',
            errors: {
                emailRequired: 'ইমেইল ঠিকানা লিখুন',
                emailInvalid: 'সঠিক ইমেইল ঠিকানা লিখুন',
                passwordRequired: 'পাসওয়ার্ড লিখুন',
            },
            success: {
                eyebrow: 'সাইন-ইন সম্পন্ন',
                title: 'স্বাগতম, আবার দেখা হলো!',
                text: '{email} দিয়ে সাইন ইন করা হয়েছে।',
                demoNote:
                    'এটি ডেমো সাইন-ইন—কোনো আসল সেশন তৈরি হয়নি। লাইভ পোর্টালে এখানে আপনার সার্ভিস হিস্ট্রি ও এস্টিমেট দেখা যেত।',
                trackCta: 'সার্ভিস ট্র্যাক করুন',
                homeCta: 'হোমে ফিরুন',
                reset: 'অন্য ইমেইল দিয়ে সাইন ইন করুন',
            },
        },
        register: {
            metaTitle: 'অ্যাকাউন্ট তৈরি করুন — ক্লায়েন্ট পোর্টাল',
            metaDescription:
                'Carvice ক্লায়েন্ট পোর্টালে অ্যাকাউন্ট খুলুন—সার্ভিস হিস্ট্রি, এস্টিমেট ও অর্ডার এক জায়গায় ট্র্যাক করুন।',
            breadcrumb: 'অ্যাকাউন্ট তৈরি',
            eyebrow: 'নতুন অ্যাকাউন্ট',
            title: 'অ্যাকাউন্ট তৈরি করুন',
            subtitle:
                'এক মিনিটেরও কম সময়ে অ্যাকাউন্ট খুলে আপনার গাড়ির সার্ভিস, এস্টিমেট ও অর্ডার একসাথে রাখুন।',
            nameLabel: 'পুরো নাম',
            namePlaceholder: 'যেমন: তানভীর আহমেদ',
            phoneLabel: 'মোবাইল নম্বর',
            phonePlaceholder: '01XXXXXXXXX',
            emailLabel: 'ইমেইল ঠিকানা',
            emailPlaceholder: 'you@example.com',
            passwordLabel: 'পাসওয়ার্ড',
            passwordPlaceholder: 'কমপক্ষে ৮ অক্ষর',
            confirmLabel: 'পাসওয়ার্ড নিশ্চিত করুন',
            confirmPlaceholder: 'আবার পাসওয়ার্ড লিখুন',
            showPassword: 'পাসওয়ার্ড দেখুন',
            hidePassword: 'পাসওয়ার্ড লুকান',
            passwordHint: 'অন্তত ৮ অক্ষর—অক্ষর ও সংখ্যা মিশিয়ে নিন।',
            strengthLabel: 'পাসওয়ার্ডের শক্তি',
            strength: {
                weak: 'দুর্বল',
                medium: 'মাঝারি',
                strong: 'শক্তিশালী',
            },
            consent:
                'সার্ভিস বুকিং ও অর্ডার নিয়ে যোগাযোগের জন্য Carvice-এর সাথে যোগাযোগ করতে সম্মতি দিচ্ছি।',
            legalNote: {
                prefix: 'অ্যাকাউন্ট তৈরি করার মাধ্যমে আপনি আমাদের ',
                terms: 'শর্তাবলী ও নিয়মাবলী',
                conjunction: ' এবং ',
                privacy: 'প্রাইভেসি পলিসি',
                suffix: '-তে সম্মত হচ্ছেন।',
            },
            submit: 'অ্যাকাউন্ট তৈরি করুন',
            submitting: 'অ্যাকাউন্ট তৈরি হচ্ছে…',
            haveAccount: 'আগে থেকেই অ্যাকাউন্ট আছে?',
            loginLink: 'সাইন ইন করুন',
            errors: {
                nameRequired: 'পুরো নাম লিখুন',
                phoneRequired: 'মোবাইল নম্বর লিখুন',
                phoneInvalid:
                    'সঠিক বাংলাদেশি মোবাইল নম্বর লিখুন (যেমন: ০১৭XXXXXXXX)',
                emailRequired: 'ইমেইল ঠিকানা লিখুন',
                emailInvalid: 'সঠিক ইমেইল ঠিকানা লিখুন',
                passwordRequired: 'একটি পাসওয়ার্ড দিন',
                passwordMin: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে',
                confirmRequired: 'পাসওয়ার্ডটি আবার লিখুন',
                confirmMismatch: 'দুটি পাসওয়ার্ড মিলছে না',
                consentRequired: 'এগিয়ে যেতে সম্মতি দিন',
            },
            success: {
                eyebrow: 'অ্যাকাউন্ট তৈরি হয়েছে',
                title: 'স্বাগতম, {name}!',
                text: 'এখন {email} দিয়ে সাইন ইন করে আপনার সার্ভিস ও অর্ডার ট্র্যাক করা শুরু করুন।',
                demoNote:
                    'এটি একটি ডেমো রেজিস্ট্রেশন—কোনো আসল অ্যাকাউন্ট তৈরি হয়নি। লাইভ পোর্টালে এই ইমেইলে একটি সাইন-ইন লিংক পাঠানো হতো।',
                loginCta: 'সাইন ইন করুন',
                trackCta: 'সার্ভিস ট্র্যাক করুন',
                reset: 'অন্য একটি অ্যাকাউন্ট তৈরি করুন',
            },
        },
    },
    en: {
        common: {
            breadcrumbAria: 'Breadcrumb',
            demoNote:
                'This is a demo page — no real account is created or signed in.',
            panel: {
                eyebrow: 'Client Portal',
                title: 'Your car’s care,',
                titleAccent: 'all in one place.',
                text: 'Service history, estimate approvals and order updates — all from one account.',
                points: [
                    {
                        icon: 'file',
                        title: 'Live service updates',
                        text: 'Follow every stage of the job with photos and mechanic notes in real time.',
                    },
                    {
                        icon: 'shield',
                        title: 'Approve estimates',
                        text: 'Review and approve any extra work before we pick up a tool.',
                    },
                    {
                        icon: 'clock',
                        title: 'Faster re-bookings',
                        text: 'Re-book a service or reorder parts from your saved cars in one click.',
                    },
                ],
                helpLabel: 'Need a hand? Call us',
            },
        },
        login: {
            metaTitle: 'Sign In — Client Portal',
            metaDescription:
                'Sign in to the Carvice client portal to view your service history, approve estimates and follow your orders.',
            breadcrumb: 'Sign in',
            eyebrow: 'Welcome back',
            title: 'Sign in to your account',
            subtitle:
                'Pick up right where you left off — your services, estimates and orders are waiting.',
            emailLabel: 'Email address',
            emailPlaceholder: 'you@example.com',
            passwordLabel: 'Password',
            passwordPlaceholder: 'Enter your password',
            showPassword: 'Show password',
            hidePassword: 'Hide password',
            remember: 'Remember me',
            forgot: 'Forgot password?',
            submit: 'Sign in',
            submitting: 'Signing in…',
            noAccount: 'New to Carvice?',
            registerLink: 'Create an account',
            trackNote:
                'Just here to track a service? You can do that without signing in.',
            trackLink: 'Track a service',
            errors: {
                emailRequired: 'Enter your email address',
                emailInvalid: 'Enter a valid email address',
                passwordRequired: 'Enter your password',
            },
            success: {
                eyebrow: 'Signed in',
                title: 'Welcome back!',
                text: 'You’re signed in as {email}.',
                demoNote:
                    'This is a demo sign-in — no real session was created. In the live portal, your service history and estimates would appear here.',
                trackCta: 'Track your service',
                homeCta: 'Back to home',
                reset: 'Use a different email',
            },
        },
        register: {
            metaTitle: 'Create Account — Client Portal',
            metaDescription:
                'Create your Carvice client portal account to track service history, approve estimates and follow your orders.',
            breadcrumb: 'Create account',
            eyebrow: 'New account',
            title: 'Create your account',
            subtitle:
                'Set up your account in under a minute and keep your car’s services, estimates and orders together.',
            nameLabel: 'Full name',
            namePlaceholder: 'e.g. Tanvir Ahmed',
            phoneLabel: 'Mobile number',
            phonePlaceholder: '01XXXXXXXXX',
            emailLabel: 'Email address',
            emailPlaceholder: 'you@example.com',
            passwordLabel: 'Password',
            passwordPlaceholder: 'At least 8 characters',
            confirmLabel: 'Confirm password',
            confirmPlaceholder: 'Re-enter your password',
            showPassword: 'Show password',
            hidePassword: 'Hide password',
            passwordHint:
                'Use at least 8 characters with a mix of letters and numbers.',
            strengthLabel: 'Password strength',
            strength: {
                weak: 'Weak',
                medium: 'Medium',
                strong: 'Strong',
            },
            consent:
                'I agree to be contacted by Carvice about my service bookings and orders.',
            legalNote: {
                prefix: 'By creating an account, you agree to our ',
                terms: 'Terms & Conditions',
                conjunction: ' and ',
                privacy: 'Privacy Policy',
                suffix: '.',
            },
            submit: 'Create account',
            submitting: 'Creating account…',
            haveAccount: 'Already have an account?',
            loginLink: 'Sign in',
            errors: {
                nameRequired: 'Enter your full name',
                phoneRequired: 'Enter your mobile number',
                phoneInvalid:
                    'Enter a valid Bangladeshi mobile number (e.g. 017XXXXXXXX)',
                emailRequired: 'Enter your email address',
                emailInvalid: 'Enter a valid email address',
                passwordRequired: 'Enter a password',
                passwordMin: 'Password must be at least 8 characters',
                confirmRequired: 'Re-enter your password',
                confirmMismatch: 'Passwords do not match',
                consentRequired: 'Please give your consent to continue',
            },
            success: {
                eyebrow: 'Account created',
                title: 'Welcome aboard, {name}!',
                text: 'Sign in with {email} to start tracking your services and orders.',
                demoNote:
                    'This is a demo registration — no real account was created. In the live portal, a sign-in link would be sent to this email.',
                loginCta: 'Continue to sign in',
                trackCta: 'Track a service',
                reset: 'Create another account',
            },
        },
    },
};
