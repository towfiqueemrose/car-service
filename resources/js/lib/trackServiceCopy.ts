import type { Lang } from '@/lib/i18n';
import type { JobStageKey, TaskStatus } from '@/lib/trackService';

export type TrackServiceUiCopy = {
    metaTitle: string;
    metaDescription: string;
    hero: { eyebrow: string; title: string; subtitle: string };
    search: {
        title: string;
        jobLabel: string;
        jobPlaceholder: string;
        jobHint: string;
        verifyLabel: string;
        verifyPlaceholder: string;
        verifyHint: string;
        submit: string;
        submitting: string;
        demoLabel: string;
        demoHint: string;
        moreDemos: string;
        errors: {
            jobRequired: string;
            jobFormat: string;
            verifyRequired: string;
            verifyFormat: string;
            notFound: string;
        };
        privacy: string;
        legendTitle: string;
        legend: {
            pending: string;
            active: string;
            approval: string;
            done: string;
        };
    };
    status: Record<JobStageKey, string>;
    stageStates: {
        done: string;
        current: string;
        upcoming: string;
        approval: string;
    };
    result: {
        jobCardLabel: string;
        lastUpdated: string;
        currentStage: string;
        reset: string;
        timelineAria: string;
        timelineTitle: string;
    };
    summary: {
        eyebrow: string;
        title: string;
        vehicle: string;
        registration: string;
        phone: string;
        checkIn: string;
        eta: string;
        advisor: string;
        callAdvisor: string;
        privacyNote: string;
    };
    approval: { eyebrow: string; title: string; text: string; cta: string };
    tasks: {
        eyebrow: string;
        title: string;
        note: string;
        empty: string;
        status: Record<TaskStatus, string>;
    };
    actions: {
        eyebrow: string;
        title: string;
        call: string;
        whatsapp: string;
        copy: string;
        copied: string;
        copyError: string;
        whatsappText: string;
    };
    portal: { text: string; cta: string };
    loading: { checking: string };
    placeholders: {
        login: {
            metaTitle: string;
            eyebrow: string;
            title: string;
            text: string;
            backToTrack: string;
            backHome: string;
            noteTitle: string;
            noteText: string;
        };
        estimate: {
            metaTitle: string;
            eyebrow: string;
            title: string;
            text: string;
            refLabel: string;
            signIn: string;
            backToTrack: string;
        };
    };
};

export const trackServiceCopy: Record<Lang, TrackServiceUiCopy> = {
    bn: {
        metaTitle: 'লাইভ জব স্ট্যাটাস ট্র্যাক করুন',
        metaDescription:
            'জব কার্ড আইডি ও যাচাইয়ের তথ্য দিয়ে আপনার গাড়ির সার্ভিসের লাইভ অবস্থা, আনুমানিক ডেলিভারি সময় ও অনুমোদিত কাজের তালিকা দেখুন।',
        hero: {
            eyebrow: 'লাইভ জব ট্র্যাকিং',
            title: 'আপনার গাড়ির অবস্থা ট্র্যাক করুন',
            subtitle: 'জব কার্ড আইডি ও যাচাইয়ের তথ্য দিন—লাইভ সার্ভিসের অগ্রগতি দেখুন।',
        },
        search: {
            title: 'জব কার্ড খুঁজুন',
            jobLabel: 'জব কার্ড আইডি',
            jobPlaceholder: 'JC-2026-1042',
            jobHint: 'সার্ভিস জব কার্ড বা রিসিটে লেখা আইডি।',
            verifyLabel: 'যাচাইয়ের তথ্য',
            verifyPlaceholder: 'রেজিস্ট্রেশন নম্বর বা মোবাইলের শেষ ৪ ডিজিট',
            verifyHint:
                'গাড়ির রেজিস্ট্রেশন নম্বর অথবা মোবাইল নম্বরের শেষ ৪টি ডিজিট—যেকোনো একটি দিন।',
            submit: 'স্ট্যাটাস দেখুন',
            submitting: 'খোঁজা হচ্ছে…',
            demoLabel: 'ডেমো দেখুন:',
            demoHint: 'JC-2026-1042 / 4590',
            moreDemos: 'আরও ডেমো:',
            errors: {
                jobRequired: 'জব কার্ড আইডি লিখুন।',
                jobFormat: 'সঠিক ফরম্যাটে লিখুন, যেমন JC-2026-1042।',
                verifyRequired: 'রেজিস্ট্রেশন নম্বর বা মোবাইলের শেষ ৪ ডিজিট দিন।',
                verifyFormat: 'কমপক্ষে ৪টি অক্ষর বা ডিজিট দিন।',
                notFound:
                    'এই তথ্য দিয়ে কোনো জব কার্ড পাওয়া যায়নি। আইডি ও যাচাইয়ের তথ্য আবার মিলিয়ে দেখুন।',
            },
            privacy:
                'নিরাপত্তার জন্য শুধু প্রয়োজনীয় সার্ভিস তথ্য দেখানো হয়—সম্পূর্ণ ফোন নম্বর, ভেতরের নোট বা খরচের হিসাব কখনো দেখা যায় না।',
            legendTitle: 'স্ট্যাটাসের রং:',
            legend: {
                pending: 'অপেক্ষমাণ',
                active: 'চলমান',
                approval: 'অনুমোদনের অপেক্ষায়',
                done: 'প্রস্তুত / সম্পন্ন',
            },
        },
        status: {
            checked_in: 'চেক-ইন সম্পন্ন',
            inspection: 'ইন্সপেকশন',
            waiting_approval: 'অনুমোদনের অপেক্ষায়',
            work_in_progress: 'কাজ চলছে',
            washing_qc: 'ওয়াশ ও কোয়ালিটি চেক',
            ready_for_delivery: 'ডেলিভারির জন্য প্রস্তুত',
            delivered: 'ডেলিভারি সম্পন্ন',
        },
        stageStates: {
            done: 'সম্পন্ন',
            current: 'বর্তমান ধাপ',
            upcoming: 'অপেক্ষমাণ',
            approval: 'অনুমোদনের অপেক্ষায়',
        },
        result: {
            jobCardLabel: 'জব কার্ড',
            lastUpdated: 'সর্বশেষ আপডেট',
            currentStage: 'বর্তমান ধাপ',
            reset: 'অন্য গাড়ি ট্র্যাক করুন',
            timelineAria: 'সার্ভিসের অগ্রগতি',
            timelineTitle: 'সার্ভিসের অগ্রগতি',
        },
        summary: {
            eyebrow: 'গাড়ি ও জবের সারসংক্ষেপ',
            title: 'আপনার সার্ভিসের তথ্য',
            vehicle: 'গাড়ি',
            registration: 'রেজিস্ট্রেশন নম্বর',
            phone: 'মোবাইল (আংশিক গোপন)',
            checkIn: 'চেক-ইন',
            eta: 'আনুমানিক ডেলিভারি (ETA)',
            advisor: 'সার্ভিস অ্যাডভাইজার',
            callAdvisor: 'কল করুন',
            privacyNote: 'গোপনীয়তার জন্য আপনার মোবাইল নম্বরের মাঝের অংশ লুকানো আছে।',
        },
        approval: {
            eyebrow: 'আপনার অনুমোদন দরকার',
            title: 'অতিরিক্ত পার্টস বা কাজের এস্টিমেট অনুমোদনের অপেক্ষায়',
            text: 'কাজ শুরু করার আগে এস্টিমেটটি দেখে অনুমোদন দিন—অনুমোদন ছাড়া কোনো অতিরিক্ত কাজ করা হবে না।',
            cta: 'লগইন করে দেখুন ও অনুমোদন দিন',
        },
        tasks: {
            eyebrow: 'কাজের তালিকা',
            title: 'অনুমোদিত কাজগুলো',
            note: 'শুধু অনুমোদিত কাজের অবস্থা দেখানো হচ্ছে; ভেতরের নোট বা খরচের তথ্য এখানে নেই।',
            empty: 'এখনো কোনো কাজ যোগ করা হয়নি।',
            status: {
                pending: 'অপেক্ষমাণ',
                in_progress: 'চলছে',
                done: 'সম্পন্ন',
            },
        },
        actions: {
            eyebrow: 'যোগাযোগ ও শেয়ার',
            title: 'সাহায্য দরকার?',
            call: 'ওয়ার্কশপে কল করুন',
            whatsapp: 'হোয়াটসঅ্যাপ করুন',
            copy: 'ট্র্যাকিং লিংক কপি করুন',
            copied: 'লিংক কপি হয়েছে',
            copyError:
                'স্বয়ংক্রিয়ভাবে কপি করা যায়নি—ব্রাউজারের ঠিকানা বার থেকে লিংকটি কপি করুন।',
            whatsappText: 'আসসালামু আলাইকুম, জব কার্ড {job} এর সর্বশেষ অবস্থা জানতে চাই।',
        },
        portal: {
            text: 'পূর্ণ সার্ভিস হিস্ট্রি, ইন্সপেকশনের ছবি আর পিডিএফ ইনভয়েস দেখতে চান?',
            cta: 'ক্লায়েন্ট পোর্টালে সাইন ইন করুন',
        },
        loading: {
            checking: 'আপনার গাড়ির অবস্থা দেখা হচ্ছে…',
        },
        placeholders: {
            login: {
                metaTitle: 'ক্লায়েন্ট পোর্টাল সাইন ইন',
                eyebrow: 'ক্লায়েন্ট পোর্টাল',
                title: 'সাইন ইন করে পূর্ণ সার্ভিস হিস্ট্রি দেখুন',
                text: 'লগইন সিস্টেমটি এখনো এই ডেমোতে যুক্ত হয়নি। বাস্তব অ্যাপে এখানে ফোন বা ইমেইল ও পাসওয়ার্ড/OTP দিয়ে সাইন ইন করা যাবে।',
                backToTrack: 'ট্র্যাক সার্ভিসে ফিরুন',
                backHome: 'হোমে ফিরুন',
                noteTitle: 'সাইন ইন করলে যা পাবেন',
                noteText:
                    'প্রতিটি সার্ভিসের পূর্ণ ইতিহাস, ইন্সপেকশনের ছবি, অনুমোদিত এস্টিমেট ও পিডিএফ ইনভয়েস।',
            },
            estimate: {
                metaTitle: 'এস্টিমেট রিভিউ',
                eyebrow: 'অনুমোদনের অপেক্ষায়',
                title: 'আপনার এস্টিমেট প্রস্তুত',
                text: 'এস্টিমেটের বিস্তারিত দেখে অনুমোদন দিতে ক্লায়েন্ট পোর্টালে সাইন ইন করুন। অনুমোদনের আগে কোনো অতিরিক্ত কাজ শুরু হবে না।',
                refLabel: 'এস্টিমেট নম্বর',
                signIn: 'সাইন ইন করুন',
                backToTrack: 'ট্র্যাক সার্ভিসে ফিরুন',
            },
        },
    },
    en: {
        metaTitle: 'Track Your Vehicle — Live Job Status',
        metaDescription:
            'Enter your job card ID and a verification detail to see live service progress, estimated delivery time and approved tasks for your vehicle.',
        hero: {
            eyebrow: 'Live job tracking',
            title: 'Track Your Vehicle',
            subtitle:
                'Enter your Job Card ID and verification detail to check live service progress.',
        },
        search: {
            title: 'Find your job card',
            jobLabel: 'Job Card ID',
            jobPlaceholder: 'JC-2026-1042',
            jobHint: 'The ID printed on your service job card or receipt.',
            verifyLabel: 'Verification detail',
            verifyPlaceholder: 'Registration number or last 4 digits of mobile',
            verifyHint:
                'Use your vehicle registration number OR the last 4 digits of your mobile number.',
            submit: 'Track Status',
            submitting: 'Checking status…',
            demoLabel: 'Try demo:',
            demoHint: 'JC-2026-1042 / 4590',
            moreDemos: 'More demos:',
            errors: {
                jobRequired: 'Enter your Job Card ID.',
                jobFormat:
                    'Use the format shown on your card, e.g. JC-2026-1042.',
                verifyRequired:
                    'Enter your registration number or the last 4 digits of your mobile.',
                verifyFormat: 'Enter at least 4 letters or digits.',
                notFound:
                    'We couldn’t find a job card with those details. Please check the ID and verification detail and try again.',
            },
            privacy:
                'For your security we only show the service information you need — full phone numbers, internal notes and cost prices are never displayed.',
            legendTitle: 'Status colours:',
            legend: {
                pending: 'Pending',
                active: 'In progress',
                approval: 'Awaiting approval',
                done: 'Ready / completed',
            },
        },
        status: {
            checked_in: 'Checked In',
            inspection: 'Inspection',
            waiting_approval: 'Waiting for Approval',
            work_in_progress: 'Work in Progress',
            washing_qc: 'Washing & QC',
            ready_for_delivery: 'Ready for Delivery',
            delivered: 'Delivered',
        },
        stageStates: {
            done: 'Completed',
            current: 'Current stage',
            upcoming: 'Pending',
            approval: 'Awaiting approval',
        },
        result: {
            jobCardLabel: 'Job Card',
            lastUpdated: 'Last updated',
            currentStage: 'Current stage',
            reset: 'Track another vehicle',
            timelineAria: 'Service progress',
            timelineTitle: 'Service progress',
        },
        summary: {
            eyebrow: 'Vehicle & job summary',
            title: 'Your service at a glance',
            vehicle: 'Vehicle',
            registration: 'Registration number',
            phone: 'Mobile (masked)',
            checkIn: 'Checked in',
            eta: 'Estimated delivery (ETA)',
            advisor: 'Service advisor',
            callAdvisor: 'Call',
            privacyNote:
                'For your privacy, the middle digits of your mobile number are hidden.',
        },
        approval: {
            eyebrow: 'Action needed',
            title: 'Additional parts or service estimate is waiting for your approval',
            text: 'Review and approve the estimate before work begins — no extra work happens without your approval.',
            cta: 'Login to Review & Approve',
        },
        tasks: {
            eyebrow: 'Work breakdown',
            title: 'Approved tasks',
            note: 'Only approved work is shown here — internal mechanic notes and cost prices are never displayed publicly.',
            empty: 'No tasks have been added yet.',
            status: {
                pending: 'Pending',
                in_progress: 'In Progress',
                done: 'Done',
            },
        },
        actions: {
            eyebrow: 'Support & sharing',
            title: 'Need a hand?',
            call: 'Call Workshop',
            whatsapp: 'WhatsApp Us',
            copy: 'Copy Tracking Link',
            copied: 'Tracking link copied',
            copyError:
                'Couldn’t copy automatically — copy the link from your browser address bar.',
            whatsappText:
                'Hello, could you share the latest status for job card {job}?',
        },
        portal: {
            text: 'Want full service history, inspection photos and PDF invoices?',
            cta: 'Sign in to Client Portal',
        },
        loading: {
            checking: 'Checking your vehicle status…',
        },
        placeholders: {
            login: {
                metaTitle: 'Client Portal Sign In',
                eyebrow: 'Client Portal',
                title: 'Sign in to see your full service history',
                text: 'Authentication isn’t wired into this demo yet. In the live app you’ll sign in with your phone or email and a password or OTP.',
                backToTrack: 'Back to Track Service',
                backHome: 'Back to home',
                noteTitle: 'What signing in unlocks',
                noteText:
                    'Complete service history for every visit, inspection photos, approved estimates and PDF invoices.',
            },
            estimate: {
                metaTitle: 'Estimate Review',
                eyebrow: 'Awaiting approval',
                title: 'Your estimate is ready',
                text: 'Sign in to the Client Portal to review the estimate details and approve. No extra work starts before your approval.',
                refLabel: 'Estimate reference',
                signIn: 'Sign in to continue',
                backToTrack: 'Back to Track Service',
            },
        },
    },
};
