import type { Lang } from '@/lib/i18n';
import type { VehicleId } from '@/lib/serviceTypes';

export type ServiceDetailUiCopy = {
    breadcrumb: { aria: string; home: string; services: string };
    hero: {
        startsFrom: string;
        estTime: string;
        warranty: string;
        book: string;
        call: string;
    };
    included: { eyebrow: string; title: string; subtitle: string };
    pricing: {
        eyebrow: string;
        title: string;
        subtitle: string;
        caption: string;
        vehicle: string;
        examples: string;
        startingAt: string;
        select: string;
        selected: string;
        disclaimer: string;
    };
    process: { eyebrow: string; title: string; subtitle: string };
    brands: {
        eyebrow: string;
        title: string;
        subtitle: string;
        warrantyEyebrow: string;
        warrantyNote: string;
    };
    faq: { eyebrow: string; title: string; subtitle: string };
    sidebar: {
        eyebrow: string;
        startingFrom: string;
        duration: string;
        warranty: string;
        vehicleLabel: string;
        cta: string;
        note: string;
        trust: string[];
    };
    related: {
        eyebrow: string;
        title: string;
        subtitle: string;
        from: string;
        view: string;
        empty: string;
    };
    empty: { included: string; faqs: string; related: string };
    vehicleTypes: Record<VehicleId, string>;
    vehicleShort: Record<VehicleId, string>;
};

export type BookingUiCopy = {
    metaTitle: string;
    eyebrow: string;
    title: string;
    text: string;
    summaryEyebrow: string;
    serviceLabel: string;
    vehicleLabel: string;
    priceLabel: string;
    durationLabel: string;
    noServiceTitle: string;
    noServiceText: string;
    chooseServiceNote: string;
    callNow: string;
    viewServices: string;
    successVehicle: string;
    fixErrors: string;
    servicesHint: string;
    incompatibleService: string;
    totalLabel: string;
    formTitle: string;
    formText: string;
    fields: {
        name: { label: string; placeholder: string };
        phone: { label: string; placeholder: string };
        email: { label: string; placeholder: string };
        registration: { label: string; placeholder: string };
        car: { label: string; placeholder: string };
        service: { label: string; placeholder: string; other: string };
        date: { label: string };
        slot: { label: string; placeholder: string; options: string[] };
        notes: { label: string; placeholder: string; optional: string };
    };
    submit: string;
    privacy: string;
    registrationHint: string;
    errors: {
        name: string;
        phone: string;
        email: string;
        registration: string;
        car: string;
        service: string;
        vehicleType: string;
        date: string;
        slot: string;
        notes: string;
    };
    successTitle: string;
    successText: string;
    successRef: string;
    successJobCard: string;
    successTrack: string;
    successName: string;
    successPhone: string;
    successService: string;
    successSchedule: string;
    another: string;
};

export type NotFoundUiCopy = {
    metaTitle: string;
    eyebrow: string;
    title: string;
    text: string;
    home: string;
    services: string;
};

export const serviceDetailCopy: Record<Lang, ServiceDetailUiCopy> = {
    bn: {
        breadcrumb: {
            aria: 'ব্রেডক্রাম্ব',
            home: 'হোম',
            services: 'সার্ভিস',
        },
        hero: {
            startsFrom: 'শুরু',
            estTime: 'সময়',
            warranty: 'ওয়ারেন্টি',
            book: 'এই সার্ভিস বুক করুন',
            call: 'ফোনে জিজ্ঞাসা করুন',
        },
        included: {
            eyebrow: 'এই সার্ভিসে যা যা আছে',
            title: 'যা যা করা হয়',
            subtitle: 'প্রতিটি কাজ ধাপে ধাপে, শুরু থেকে শেষ পর্যন্ত—কোনো লুকানো কাজ নেই।',
        },
        pricing: {
            eyebrow: 'মূল্য তালিকা',
            title: 'গাড়ির ধরন অনুযায়ী আনুমানিক মূল্য',
            subtitle: 'গাড়ির ধরন বেছে নিন—শুরুর মূল্য সাথে সাথে বদলে যাবে।',
            caption: 'গাড়ির ধরন অনুযায়ী সার্ভিসের শুরুর মূল্য',
            vehicle: 'গাড়ির ধরন',
            examples: 'উদাহরণ',
            startingAt: 'শুরুর মূল্য',
            select: 'নির্বাচন',
            selected: 'নির্বাচিত',
            disclaimer:
                'চূড়ান্ত মূল্য ইঞ্জিন ক্যাপাসিটি এবং নির্বাচিত অয়েল/পার্টস ব্র্যান্ড অনুযায়ী কিছুটা পরিবর্তিত হতে পারে।',
        },
        process: {
            eyebrow: 'প্রক্রিয়া',
            title: 'বুকিং থেকে ডেলিভারি—চার ধাপে',
            subtitle: 'প্রতিটি ধাপে আপনি জানবেন গাড়ির কী হচ্ছে এবং কত খরচ হবে।',
        },
        brands: {
            eyebrow: 'পার্টস ও ওয়ারেন্টি',
            title: 'যেসব জেনুইন পার্টস ও ব্র্যান্ড ব্যবহার করি',
            subtitle: 'প্রতিটি পার্টসের বিল ও ওয়ারেন্টি কার্ড আপনাকে বুঝিয়ে দেওয়া হয়।',
            warrantyEyebrow: 'ওয়ারেন্টি নীতি',
            warrantyNote: 'ওয়ারেন্টি দাবি করতে এই সার্ভিসের মূল বিলটি দেখান।',
        },
        faq: {
            eyebrow: 'সাধারণ প্রশ্ন',
            title: 'এই সার্ভিস নিয়ে সাধারণ প্রশ্ন',
            subtitle: 'উত্তর না পেলে সরাসরি কল করুন—আমরা সাহায্য করব।',
        },
        sidebar: {
            eyebrow: 'বুকিং সারসংক্ষেপ',
            startingFrom: 'শুরুর মূল্য',
            duration: 'সময়',
            warranty: 'ওয়ারেন্টি',
            vehicleLabel: 'গাড়ির ধরন',
            cta: 'এই সার্ভিস বুক করুন',
            note: 'অনলাইন বুকিংয়ে অগ্রাধিকার স্লট—কোনো অগ্রিম পেমেন্ট লাগবে না।',
            trust: ['১০০% জেনুইন পার্টস', 'স্বচ্ছ ডিজিটাল এস্টিমেট', 'লাইভ জব ট্র্যাকিং'],
        },
        related: {
            eyebrow: 'সম্পর্কিত সার্ভিস',
            title: 'এগুলোও দরকার হতে পারে',
            subtitle: 'একই সার্ভিসে এই কাজগুলো একসাথে করালে সময় ও খরচ বাঁচে।',
            from: 'শুরু',
            view: 'বিস্তারিত দেখুন',
            empty: 'সম্পর্কিত কোনো সার্ভিস নেই।',
        },
        empty: {
            included: 'এই সার্ভিসের তালিকা এখনো যোগ করা হয়নি।',
            faqs: 'এই সার্ভিসের জন্য কোনো প্রশ্ন যোগ করা হয়নি।',
            related: 'সম্পর্কিত কোনো সার্ভিস নেই।',
        },
        vehicleTypes: {
            sedan: 'সেডান / হ্যাচব্যাক',
            suv: 'এসইউভি / ক্রসওভার',
            microbus: 'মাইক্রোবাস / কমার্শিয়াল',
        },
        vehicleShort: {
            sedan: 'সেডান',
            suv: 'এসইউভি',
            microbus: 'মাইক্রোবাস',
        },
    },
    en: {
        breadcrumb: {
            aria: 'Breadcrumb',
            home: 'Home',
            services: 'Services',
        },
        hero: {
            startsFrom: 'Starts from',
            estTime: 'Est. Time',
            warranty: 'Warranty',
            book: 'Book This Service',
            call: 'Call for Inquiry',
        },
        included: {
            eyebrow: "What's included",
            title: 'What’s included',
            subtitle:
                'Every task laid out step by step, from start to finish — nothing hidden.',
        },
        pricing: {
            eyebrow: 'Pricing',
            title: 'Vehicle-wise pricing',
            subtitle:
                'Pick your vehicle type — the starting price updates instantly.',
            caption: 'Starting service price by vehicle type',
            vehicle: 'Vehicle type',
            examples: 'Examples',
            startingAt: 'Starting price',
            select: 'Select',
            selected: 'Selected',
            disclaimer:
                'Final price may vary based on engine capacity and selected oil/parts brand.',
        },
        process: {
            eyebrow: 'How it works',
            title: 'Booking to delivery, in four steps',
            subtitle:
                'At every step you know exactly what is happening to your car and what it costs.',
        },
        brands: {
            eyebrow: 'Brands & warranty',
            title: 'Genuine parts & brands we use',
            subtitle:
                'Every part comes with its bill and warranty card handed over to you.',
            warrantyEyebrow: 'Warranty policy',
            warrantyNote: 'Show this service invoice to claim the warranty.',
        },
        faq: {
            eyebrow: 'FAQ',
            title: 'Common questions about this service',
            subtitle: 'Didn’t find your answer? Call us and we’ll help.',
        },
        sidebar: {
            eyebrow: 'Booking summary',
            startingFrom: 'Starting price',
            duration: 'Duration',
            warranty: 'Warranty',
            vehicleLabel: 'Vehicle type',
            cta: 'Book This Service',
            note: 'Priority slot with online booking — no advance payment needed.',
            trust: [
                '100% genuine parts',
                'Transparent digital estimate',
                'Live job tracking',
            ],
        },
        related: {
            eyebrow: 'Related services',
            title: 'You might also need',
            subtitle: 'Bundle these with your visit to save time and cost.',
            from: 'From',
            view: 'View details',
            empty: 'No related services yet.',
        },
        empty: {
            included: 'The included-items list has not been added yet.',
            faqs: 'No questions have been added for this service yet.',
            related: 'No related services yet.',
        },
        vehicleTypes: {
            sedan: 'Sedan / Hatchback',
            suv: 'SUV / Crossover',
            microbus: 'Microbus / Commercial',
        },
        vehicleShort: {
            sedan: 'Sedan',
            suv: 'SUV',
            microbus: 'Microbus',
        },
    },
};

export const bookingCopy: Record<Lang, BookingUiCopy> = {
    bn: {
        metaTitle: 'সার্ভিস বুকিং',
        eyebrow: 'অ্যাপয়েন্টমেন্ট',
        title: 'আপনার সার্ভিসের স্লট বুক করুন',
        text: 'কয়েকটি তথ্য দিলেই আমাদের টিম ফোন করে সময়, পিকআপ ও আনুমানিক খরচ নিশ্চিত করবে।',
        summaryEyebrow: 'বুকিং সারসংক্ষেপ',
        serviceLabel: 'নির্বাচিত সার্ভিস',
        vehicleLabel: 'গাড়ির ধরন',
        priceLabel: 'আনুমানিক শুরুর মূল্য',
        durationLabel: 'সময়',
        noServiceTitle: 'সার্ভিস নির্বাচন করুন',
        noServiceText:
            'ফর্ম থেকে সার্ভিস বেছে নিলে এখানে তার মূল্য ও সময় দেখা যাবে। চাইলে সরাসরি কলও করতে পারেন।',
        chooseServiceNote: 'ফর্মে সার্ভিস বেছে নিলে এখানে সারসংক্ষেপ দেখা যাবে।',
        callNow: 'কল করুন',
        viewServices: 'সব সার্ভিস দেখুন',
        successVehicle: 'গাড়ির ধরন',
        fixErrors: 'ফর্মে চিহ্নিত তথ্যগুলো ঠিক করে আবার চেষ্টা করুন।',
        servicesHint: 'একাধিক সার্ভিস বেছে নিতে পারবেন—সবগুলো একই বুকিংয়ে যাবে।',
        incompatibleService:
            'এই সার্ভিসটি বর্তমান নির্বাচনের সাথে একই গাড়ির ধরনে পাওয়া যায় না। অন্য সার্ভিস বাদ দিয়ে আবার চেষ্টা করুন।',
        totalLabel: 'আনুমানিক মোট খরচ',
        formTitle: 'সার্ভিস বুক করুন',
        formText: 'নিচের তথ্যগুলো দিলে আমাদের টিম ফোন করে আপনার সময় নিশ্চিত করবে।',
        fields: {
            name: { label: 'আপনার নাম', placeholder: 'যেমন: রাহিম আহমেদ' },
            phone: { label: 'মোবাইল নম্বর', placeholder: '০১৭XX-XXXXXX' },
            email: { label: 'ইমেইল (ঐচ্ছিক)', placeholder: 'name@example.com' },
            registration: { label: 'রেজিস্ট্রেশন নম্বর (English only)', placeholder: 'DHAKA METRO GA 12-3456' },
            car: {
                label: 'গাড়ির মডেল',
                placeholder: 'যেমন: Toyota Corolla 2018',
            },
            service: {
                label: 'কোন কোন সার্ভিস দরকার?',
                placeholder: 'একটি বা একাধিক সার্ভিস নির্বাচন করুন',
                other: 'অন্য কিছু / এখনো নিশ্চিত নই',
            },
            date: { label: 'পছন্দের তারিখ' },
            slot: {
                label: 'পছন্দের সময়',
                placeholder: 'সময় নির্বাচন করুন',
                options: [
                    'সকাল ৯টা–১২টা',
                    'দুপুর ১২টা–৩টা',
                    'বিকেল ৩টা–৬টা',
                    'যেকোনো সময়',
                ],
            },
            notes: {
                label: 'অতিরিক্ত কিছু জানাতে চান?',
                placeholder: 'যেমন: ব্রেক থেকে আওয়াজ আসছে',
                optional: 'ঐচ্ছিক',
            },
        },
        submit: 'বুকিং রিকোয়েস্ট পাঠান',
        privacy: 'আপনার তথ্য শুধু এই বুকিং নিশ্চিত করতেই ব্যবহার করা হবে।',
        registrationHint: 'রেজিস্ট্রেশন নম্বর ইংরেজি অক্ষর ও সংখ্যা দিয়ে লিখুন। একই রেজিস্ট্রেশন দিলে একই গাড়ির সাথে যুক্ত হবে।',
        errors: {
            name: 'অনুগ্রহ করে আপনার নাম লিখুন।',
            phone: 'সঠিক মোবাইল নম্বর দিন (যেমন ০১৭XXXXXXXX)।',
            email: 'সঠিক ইমেইল ঠিকানা দিন।',
            registration: 'রেজিস্ট্রেশন নম্বর ইংরেজি অক্ষর ও সংখ্যা দিয়ে লিখুন।',
            car: 'গাড়ির মডেল লিখুন।',
            service: 'কমপক্ষে একটি সার্ভিস নির্বাচন করুন।',
            vehicleType: 'গাড়ির ধরন নির্বাচন করুন।',
            date: 'পছন্দের তারিখ নির্বাচন করুন।',
            slot: 'সময় নির্বাচন করুন।',
            notes: 'অতিরিক্ত তথ্য ১৫০০ অক্ষরের মধ্যে রাখুন।',
        },
        successTitle: 'রিকোয়েস্ট পেয়েছি!',
        successText:
            'ধন্যবাদ, {name}! আমাদের টিম শীঘ্রই {phone} নম্বরে কল করে আপনার স্লট নিশ্চিত করবে।',
        successRef: 'রেফারেন্স নম্বর',
        successJobCard: 'জব কার্ড নম্বর',
        successTrack: 'সার্ভিস ট্র্যাক করুন',
        successName: 'নাম',
        successPhone: 'মোবাইল',
        successService: 'সার্ভিস',
        successSchedule: 'সময়',
        another: 'আরেকটি বুকিং করুন',
    },
    en: {
        metaTitle: 'Service Booking',
        eyebrow: 'Appointment',
        title: 'Reserve a slot for your service',
        text: 'Share a few details and our team will call to confirm your time, pickup and estimated cost.',
        summaryEyebrow: 'Booking summary',
        serviceLabel: 'Selected service',
        vehicleLabel: 'Vehicle type',
        priceLabel: 'Estimated starting price',
        durationLabel: 'Duration',
        noServiceTitle: 'Choose a service',
        noServiceText:
            'Pick a service in the form to see its price and duration here — or simply give us a call.',
        chooseServiceNote:
            'Select a service in the form to preview a summary here.',
        callNow: 'Call us',
        viewServices: 'View all services',
        successVehicle: 'Vehicle type',
        fixErrors: 'Please fix the highlighted fields and try again.',
        servicesHint:
            'You can select more than one service — all of them will be included in this booking.',
        incompatibleService:
            'This service is not available for the same vehicle type as your current selection. Remove another service and try again.',
        totalLabel: 'Estimated total',
        formTitle: 'Book a service',
        formText:
            'Share a few details and our team will call you to confirm your slot.',
        fields: {
            name: { label: 'Your name', placeholder: 'e.g. Rahim Ahmed' },
            phone: { label: 'Mobile number', placeholder: '01XXX-XXXXXX' },
            email: { label: 'Email address', placeholder: 'name@example.com' },
            registration: { label: 'Registration number', placeholder: 'e.g. DHAKA METRO GA 12-3456' },
            car: {
                label: 'Car model',
                placeholder: 'e.g. Toyota Corolla 2018',
            },
            service: {
                label: 'Which services do you need?',
                placeholder: 'Select one or more services',
                other: 'Something else / not sure yet',
            },
            date: { label: 'Preferred date' },
            slot: {
                label: 'Preferred time',
                placeholder: 'Select a time slot',
                options: [
                    '9 AM – 12 PM',
                    '12 PM – 3 PM',
                    '3 PM – 6 PM',
                    'Any time',
                ],
            },
            notes: {
                label: 'Anything else we should know?',
                placeholder: 'e.g. a squeaking noise when braking',
                optional: 'Optional',
            },
        },
        submit: 'Send booking request',
        privacy: 'We only use your details to confirm this booking.',
        registrationHint: 'English letters/numbers only. Use the same registration to link this booking to the same vehicle.',
        errors: {
            name: 'Please enter your name.',
            phone: 'Enter a valid mobile number (e.g. 017XXXXXXXX).',
            email: 'Enter a valid email address.',
            registration: 'Use English letters and numbers only for the registration number.',
            car: 'Enter your car model.',
            service: 'Choose at least one service.',
            vehicleType: 'Choose a vehicle type.',
            date: 'Pick a preferred date.',
            slot: 'Pick a time slot.',
            notes: 'Keep extra details within 1500 characters.',
        },
        successTitle: 'Request received!',
        successText:
            'Thanks, {name}! Our team will call you at {phone} shortly to confirm your slot.',
        successRef: 'Reference',
        successJobCard: 'Job Card Number',
        successTrack: 'Track your service',
        successName: 'Name',
        successPhone: 'Mobile',
        successService: 'Service',
        successSchedule: 'Schedule',
        another: 'Make another booking',
    },
};

export const notFoundCopy: Record<Lang, NotFoundUiCopy> = {
    bn: {
        metaTitle: 'পাতাটি খুঁজে পাওয়া যায়নি',
        eyebrow: 'ত্রুটি ৪০৪',
        title: 'এই পাতাটি খুঁজে পাওয়া যায়নি',
        text: 'লিংকটি পুরোনো হতে পারে অথবা ঠিকানায় ভুল আছে। নিচের বাটন থেকে হোমপেজ বা সার্ভিস তালিকায় ফিরে যান।',
        home: 'হোমপেজে ফিরুন',
        services: 'সার্ভিসগুলো দেখুন',
    },
    en: {
        metaTitle: 'Page Not Found',
        eyebrow: 'Error 404',
        title: 'We couldn’t find this page',
        text: 'The link may be outdated or the address has a typo. Head back to the homepage or browse our services.',
        home: 'Back to home',
        services: 'View services',
    },
};
