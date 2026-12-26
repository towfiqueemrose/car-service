import { Head, usePage } from '@inertiajs/react';
import { resolveBranding } from '@/lib/branding';
import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import type { IconName } from '@/components/icons';

export type Lang = 'bn' | 'en';

export type ServiceCopy = {
    id: string;
    title: string;
    short: string;
    description: string;
    features: string[];
    price: string;
    duration: string;
    icon: IconName;
    image?: string;
};

export type StatCopy = {
    value: number;
    decimals?: number;
    suffix: string;
    label: string;
};

export type PlanCopy = {
    name: string;
    tagline: string;
    price: string;
    unit: string;
    features: string[];
    cta: string;
    featured?: boolean;
};

export type FaqCopy = { q: string; a: string };
export type ValueCopy = { icon: IconName; title: string; text: string };
export type TeamCopy = { image: string; name: string; role: string };
export type TestimonialCopy = {
    quote: string;
    name: string;
    meta: string;
    initials: string;
};
export type StepCopy = { title: string; text: string };

export type Dict = {
    meta: {
        homeTitle: string;
        servicesTitle: string;
        aboutTitle: string;
        contactTitle: string;
    };
    brand: { name: string; tagline: string };
    nav: {
        home: string;
        services: string;
        shop: string;
        about: string;
        contact: string;
        track: string;
        signIn: string;
        book: string;
        menuOpen: string;
        menuClose: string;
        switchLang: string;
        menuTitle: string;
        callLabel: string;
    };
    topbar: {
        hours: string;
        location: string;
        phone: string;
        phoneHref: string;
    };
    hero: {
        eyebrow: string;
        titleTop: string;
        titleAccent: string;
        titleTail: string;
        description: string;
        primary: string;
        secondary: string;
        scroll: string;
        badge1Title: string;
        badge1Text: string;
        badge2Title: string;
        badge2Text: string;
        note: string;
        canvasLabel: string;
    };
    strip: { items: { title: string; text: string; icon: IconName }[] };
    stats: StatCopy[];
    servicesSection: {
        eyebrow: string;
        title: string;
        description: string;
        more: string;
        cardCta: string;
    };
    services: ServiceCopy[];
    why: {
        eyebrow: string;
        title: string;
        description: string;
        points: string[];
        imageAlt: string;
        chipTitle: string;
        chipText: string;
        badgeTitle: string;
        badgeText: string;
    };
    process: {
        eyebrow: string;
        title: string;
        description: string;
        steps: StepCopy[];
    };
    testimonials: {
        eyebrow: string;
        title: string;
        description: string;
        items: TestimonialCopy[];
        ratingLabel: string;
    };
    cta: {
        eyebrow: string;
        title: string;
        text: string;
        primary: string;
        secondary: string;
    };
    servicesPage: {
        heroEyebrow: string;
        heroTitle: string;
        heroText: string;
        includesLabel: string;
        packagesEyebrow: string;
        packagesTitle: string;
        packagesText: string;
        packages: PlanCopy[];
        popular: string;
        faqEyebrow: string;
        faqTitle: string;
        faqText: string;
        faq: FaqCopy[];
    };
    aboutPage: {
        heroEyebrow: string;
        heroTitle: string;
        heroText: string;
        storyEyebrow: string;
        storyTitle: string;
        story: string[];
        storyAlt: string;
        sinceTitle: string;
        sinceText: string;
        storyCta: string;
        valuesEyebrow: string;
        valuesTitle: string;
        values: ValueCopy[];
        workshopTitle: string;
        workshopItems: string[];
        teamEyebrow: string;
        teamTitle: string;
        teamText: string;
        team: TeamCopy[];
    };
    contactPage: {
        heroEyebrow: string;
        heroTitle: string;
        heroText: string;
        callTitle: string;
        callText: string;
        emailTitle: string;
        emailText: string;
        addressTitle: string;
        addressText: string;
        hoursTitle: string;
        hoursText: string;
        mapPin: string;
        mapNote: string;
        directions: string;
        formTitle: string;
        formText: string;
        fields: {
            name: { label: string; placeholder: string };
            phone: { label: string; placeholder: string };
            car: { label: string; placeholder: string };
            service: { label: string; placeholder: string; other: string };
            date: { label: string };
            slot: { label: string; placeholder: string; options: string[] };
            notes: { label: string; placeholder: string; optional: string };
        };
        submit: string;
        privacy: string;
        errors: {
            name: string;
            phone: string;
            car: string;
            service: string;
            date: string;
            slot: string;
        };
        successTitle: string;
        successText: string;
        successRef: string;
        successName: string;
        successPhone: string;
        successService: string;
        successSchedule: string;
        another: string;
    };
    footer: {
        about: string;
        quickTitle: string;
        servicesTitle: string;
        contactTitle: string;
        rights: string;
        madeIn: string;
        privacy: string;
        terms: string;
    };
};

const bn: Dict = {
    meta: {
        homeTitle: 'ঢাকার বিশ্বস্ত কার সার্ভিস ওয়ার্কশপ',
        servicesTitle: 'সার্ভিস ও প্যাকেজ',
        aboutTitle: 'আমাদের সম্পর্কে',
        contactTitle: 'যোগাযোগ ও বুকিং',
    },
    brand: {
        name: 'Carvice',
        tagline: 'অটো কেয়ার স্টুডিও',
    },
    nav: {
        home: 'হোম',
        services: 'সার্ভিস',
        shop: 'শপ',
        about: 'আমাদের সম্পর্কে',
        contact: 'যোগাযোগ',
        track: 'ট্র্যাক সার্ভিস',
        signIn: 'সাইন ইন',
        book: 'সার্ভিস বুক করুন',
        menuOpen: 'মেনু খুলুন',
        menuClose: 'মেনু বন্ধ করুন',
        switchLang: 'ইংরেজিতে দেখুন (English)',
        menuTitle: 'মেনু',
        callLabel: 'কল করুন',
    },
    topbar: {
        hours: 'শনি–বৃহস্পতি · সকাল ৯টা – রাত ৮টা',
        location: 'ধানমন্ডি, ঢাকা',
        phone: '+৮৮০ ১৭১২-৩৪৫৬৭৮',
        phoneHref: '+8801712345678',
    },
    hero: {
        eyebrow: 'ঢাকার বিশ্বস্ত অটো কেয়ার স্টুডিও',
        titleTop: 'আপনার গাড়ির',
        titleAccent: 'পূর্ণাঙ্গ যত্ন,',
        titleTail: 'এক ছাদের নিচে',
        description:
            'ইঞ্জিন থেকে টায়ার—সার্টিফায়েড টেকনিশিয়ান, জেনুইন পার্টস আর স্বচ্ছ মূল্যে গাড়ির প্রতি যত্ন, যেন প্রতিটি পথ হয় নিরাপদ।',
        primary: 'সার্ভিস বুক করুন',
        secondary: 'সার্ভিসগুলো দেখুন',
        scroll: 'নিচে স্ক্রল করুন',
        badge1Title: '১২+ বছরের অভিজ্ঞতা',
        badge1Text: 'ঢাকায় ৮,৫০০+ গাড়ির সার্ভিস',
        badge2Title: '৬০ দিনের ওয়ারেন্টি',
        badge2Text: 'প্রতিটি রিপেয়ার ও পার্টসে',
        note: 'আজকের জন্য স্লট খালি আছে',
        canvasLabel: 'ঘূর্ণায়মান থ্রিডি হুইলের চিত্র',
    },
    strip: {
        items: [
            {
                icon: 'wrench',
                title: 'কার সার্ভিস ওয়ার্কশপ',
                text: 'রিপেয়ার থেকে মেইনটেন্যান্স—সব ব্র্যান্ডের গাড়ির জন্য এক জায়গায় নির্ভরযোগ্য সমাধান।',
            },
            {
                icon: 'car',
                title: 'ফ্রি পিকআপ ও ড্রপ',
                text: 'ঢাকার ভেতরে গাড়ি আনানোর ঝামেলা ছাড়াই দরজা থেকে দরজা সার্ভিস।',
            },
            {
                icon: 'shield',
                title: 'সার্ভিস ওয়ারেন্টি',
                text: 'প্রতিটি কাজে ৬০ দিনের রিপেয়ার ওয়ারেন্টি এবং ১০০% জেনুইন পার্টসের নিশ্চয়তা।',
            },
        ],
    },
    stats: [
        { value: 12, suffix: '+', label: 'বছরের অভিজ্ঞতা' },
        { value: 8.5, decimals: 1, suffix: 'k+', label: 'গাড়ি সার্ভিসড' },
        { value: 24, suffix: '+', label: 'সার্টিফায়েড টেকনিশিয়ান' },
        { value: 98, suffix: '%', label: 'সন্তুষ্ট গ্রাহক' },
    ],
    servicesSection: {
        eyebrow: 'আমাদের সার্ভিস',
        title: 'এক ছাদের নিচে সব যত্ন',
        description:
            'রুটিন মেইনটেন্যান্স থেকে জরুরি রিপেয়ার—প্রতিটি কাজে অভিজ্ঞ টেকনিশিয়ান, আধুনিক টুলস আর স্বচ্ছ মূল্য।',
        more: 'সব সার্ভিস ও প্যাকেজ দেখুন',
        cardCta: 'বিস্তারিত দেখুন',
    },
    services: [
        {
            id: 'oil-change',
            title: 'ইঞ্জিন অয়েল ও ফিল্টার',
            short: 'সঠিক গ্রেডের ইঞ্জিন অয়েল ও ফিল্টার—ইঞ্জিন থাকবে সতেজ ও সুরক্ষিত।',
            description:
                'গাড়ির মডেল ও মাইলেজ অনুযায়ী সঠিক গ্রেডের ইঞ্জিন অয়েল, অয়েল ফিল্টার ও এয়ার ফিল্টার পরিবর্তন করা হয়। সাথে থাকে ফ্রি ২৪ পয়েন্ট ইন্সপেকশন।',
            features: [
                'মডেল অনুযায়ী সঠিক অয়েল গ্রেড',
                'অয়েল ও এয়ার ফিল্টার পরিবর্তন',
                'সাথে ফ্রি ২৪ পয়েন্ট ইন্সপেকশন',
            ],
            price: '৳২,৫০০ থেকে',
            duration: '৪৫–৬০ মিনিট',
            icon: 'oil',
            image: '/images/service-oil.jpg',
        },
        {
            id: 'diagnostics',
            title: 'ইঞ্জিন ডায়াগনস্টিকস ও রিপেয়ার',
            short: 'ইঞ্জিনের অদ্ভুত আওয়াজ বা ওয়ার্নিং লাইট—আগে সঠিক কারণ, তারপর সমাধান।',
            description:
                'ইঞ্জিন লাইট, আওয়াজ বা পারফরম্যান্সের সমস্যা কম্পিউটারাইজড স্ক্যানার ও ম্যানুয়াল চেক দিয়ে শনাক্ত করা হয়। কারণ স্পষ্ট বুঝিয়ে তারপরই মেরামতের পরামর্শ দেওয়া হয়।',
            features: [
                'OBD-II কম্পিউটারাইজড স্ক্যান',
                'ইঞ্জিন, ট্রান্সমিশন ও ABS চেক',
                'লিখিত ডায়াগনস্টিক রিপোর্ট',
            ],
            price: '৳১,২০০ থেকে',
            duration: '৩০–৯০ মিনিট',
            icon: 'diagnostics',
            image: '/images/service-engine.jpg',
        },
        {
            id: 'belt-transmission',
            title: 'টাইমিং বেল্ট ও ট্রান্সমিশন',
            short: 'টাইমিং বেল্ট, ক্লাচ ও ট্রান্সমিশনের নিয়মিত রক্ষণাবেক্ষণে বড় ক্ষতি এড়ান।',
            description:
                'টাইমিং বেল্ট, ক্লাচ ও ট্রান্সমিশনের নিয়মিত পরিবর্তন ও মেরামত নির্মাতার নির্দেশিত সময়সূচি মেনে করা হয়, যাতে বড় ক্ষতি এড়ানো যায়।',
            features: [
                'নির্মাতার সূচি অনুযায়ী বেল্ট পরিবর্তন',
                'ক্লাচ ও গিয়ারবক্স চেক',
                'রোড টেস্টসহ ফাইনাল ভেরিফিকেশন',
            ],
            price: '৳৪,৫০০ থেকে',
            duration: '২–৪ ঘণ্টা',
            icon: 'gear',
            image: '/images/service-belts.jpg',
        },
        {
            id: 'wash-detailing',
            title: 'কার ওয়াশ ও ডিটেইলিং',
            short: 'ভেতর-বাহির দুই জায়গাতেই যত্নসহকারে ক্লিনিং ও ফিনিশিং।',
            description:
                'বাইরের ধুলা থেকে ভেতরের দাগ—দুই জায়গাতেই যত্নসহকারে ক্লিনিং। পছন্দমতো বেসিক ওয়াশ থেকে সিরামিক কোটেড ডিটেইলিং প্যাকেজ নেওয়া যায়।',
            features: [
                'ফোম ওয়াশ ও আন্ডারবডি ক্লিন',
                'ইন্টেরিয়র ভ্যাকুয়াম ও ড্যাশবোর্ড কেয়ার',
                'পছন্দমতো পলিশ বা সিরামিক কোট',
            ],
            price: '৳১,৫০০ থেকে',
            duration: '৯০ মিনিট',
            icon: 'sparkle',
            image: '/images/service-wash.jpg',
        },
        {
            id: 'brakes-suspension',
            title: 'ব্রেক ও সাসপেনশন',
            short: 'নিরাপদ থামা নিশ্চিত করতে ব্রেক, ডিস্ক ও সাসপেনশনের পূর্ণাঙ্গ চেকআপ।',
            description:
                'ব্রেক প্যাড, ডিস্ক ও ব্রেক ফ্লুইড পরীক্ষা করে প্রয়োজন অনুযায়ী পরিবর্তন করা হয়। সাসপেনশনের শক অ্যাবজর্বার ও বুশিংও একসাথে চেক করা হয়।',
            features: [
                'ব্রেক প্যাড ও ডিস্ক ইন্সপেকশন',
                'ব্রেক ফ্লুইড ও লাইন ব্লিডিং',
                'শক অ্যাবজর্বার ও সাসপেনশন চেক',
            ],
            price: '৳২,০০০ থেকে',
            duration: '১–২ ঘণ্টা',
            icon: 'brake',
        },
        {
            id: 'tyres-battery',
            title: 'টায়ার, ব্যাটারি ও ইলেকট্রিক্যাল',
            short: 'টায়ার, হুইল অ্যালাইনমেন্ট, ব্যাটারি ও ইলেকট্রিক্যালের সব সমাধান।',
            description:
                'টায়ার পরিবর্তন, হুইল ব্যালান্সিং ও অ্যালাইনমেন্ট থেকে ব্যাটারি ও ইলেকট্রিক্যাল ফল্ট—ছোট সমস্যাও দ্রুত সমাধান করা হয়।',
            features: [
                'হুইল অ্যালাইনমেন্ট ও ব্যালান্সিং',
                'ব্যাটারি হেলথ ও চার্জিং চেক',
                'স্টার্টার, অল্টারনেটর ও লাইটিং',
            ],
            price: '৳৮০০ থেকে',
            duration: '৩০–৬০ মিনিট',
            icon: 'tire',
            image: '/images/service-tyres.jpg',
        },
    ],
    why: {
        eyebrow: 'কেন কারভাইস',
        title: 'গাড়ি মানেই আস্থা—আর আস্থা তৈরি হয় যত্নে',
        description:
            'আমরা শুধু গাড়ি সারাই না; প্রতিটি গ্রাহকের সময়, বাজেট আর নিরাপত্তাকে সমান গুরুত্ব দিই। তাই শুরু থেকেই থাকে স্পষ্ট এস্টিমেট আর নিয়মিত আপডেট।',
        points: [
            'সার্টিফায়েড ও অভিজ্ঞ টেকনিশিয়ান',
            '১০০% জেনুইন স্পেয়ার পার্টস',
            'কাজ শুরুর আগে স্পষ্ট এস্টিমেট',
            'ঢাকার ভেতরে ফ্রি পিকআপ ও ড্রপ',
        ],
        imageAlt: 'কারভাইস ওয়ার্কশপে ইঞ্জিন নিয়ে কাজ করছেন একজন টেকনিশিয়ান',
        chipTitle: '12+',
        chipText: 'বছরের অভিজ্ঞতা',
        badgeTitle: '৬০ দিনের',
        badgeText: 'রিপেয়ার ওয়ারেন্টি',
    },
    process: {
        eyebrow: 'কীভাবে কাজ করে',
        title: 'চার ধাপে গাড়ি ফিরে পাবে নতুনের মতো',
        description:
            'শুরু থেকে হ্যান্ডওভার—প্রতিটি ধাপে আপনি জানবেন গাড়ির কী হচ্ছে এবং কত খরচ হবে।',
        steps: [
            {
                title: 'বুকিং করুন',
                text: 'ওয়েবসাইটের ফর্ম পূরণ করুন বা ফোন করুন। আপনার পছন্দের সময়ে স্লট নিশ্চিত করা হবে।',
            },
            {
                title: 'ইন্সপেকশন ও এস্টিমেট',
                text: 'ওয়ার্কশপে আনা মাত্রই ২৪ পয়েন্ট চেকআপের পর স্পষ্ট লিখিত এস্টিমেট দেওয়া হয়।',
            },
            {
                title: 'সার্ভিস ও কোয়ালিটি চেক',
                text: 'আপনার অনুমোদনের পর কাজ শুরু; প্রতিটি ধাপে টেকনিশিয়ান ও সুপারভাইজারের ডাবল চেক।',
            },
            {
                title: 'হ্যান্ডওভার',
                text: 'ফাইনাল টেস্ট ড্রাইভের পর পরিষ্কার গাড়ি—দরজায় পৌঁছে দেওয়া বা ওয়ার্কশপ থেকে সংগ্রহ।',
            },
        ],
    },
    testimonials: {
        eyebrow: 'গ্রাহকদের কথা',
        title: 'যারা গাড়ির দায়িত্ব আমাদের হাতে দিয়েছেন',
        description: 'ঢাকার বিভিন্ন প্রান্ত থেকে আসা গ্রাহকদের অভিজ্ঞতা।',
        ratingLabel: '৫ এর মধ্যে ৫ রেটিং',
        items: [
            {
                quote: 'ইঞ্জিনের আওয়াজে সমস্যা ছিল, অন্য জায়গায় ধরতে পারেনি। কারভাইস ডায়াগনস্টিকসে কারণ বের করে স্পষ্ট এস্টিমেট দিয়েছে—কাজেও ভরসা পেয়েছি।',
                name: 'তানিয়া রহমান',
                meta: 'Honda Civic · ধানমন্ডি',
                initials: 'TR',
            },
            {
                quote: 'সকালে ফোন করেছিলাম, দুপুরের মধ্যেই পিকআপ করে সন্ধ্যায় গাড়ি পৌঁছে দিয়েছে। ব্রেক আর ওয়াশ দুটোই দারুণ হয়েছে।',
                name: 'ফুয়াদ হোসেন',
                meta: 'Toyota Allion · উত্তরা',
                initials: 'FH',
            },
            {
                quote: 'দাম নিয়ে কোনো লুকোচুরি নেই। যেটা বলা হয়েছে ঠিক সেটাই বিল দিয়েছি, পার্টসের রিসিটও দিয়েছে। অফিসের সব গাড়ি এখন এখানেই দিই।',
                name: 'সাবরিনা আহমেদ',
                meta: 'ফ্লিট ম্যানেজার · গুলশান',
                initials: 'SA',
            },
        ],
    },
    cta: {
        eyebrow: 'আজই শুরু করুন',
        title: 'গাড়ি সুস্থ থাকলে পথও থাকে সহজ',
        text: 'সার্ভিস বুক করতে ফর্ম পূরণ করুন বা সরাসরি কল করুন। আপনার গাড়ির জন্য পরবর্তী খালি স্লট আজই নিশ্চিত করুন।',
        primary: 'সার্ভিস বুক করুন',
        secondary: 'কল করুন',
    },
    servicesPage: {
        heroEyebrow: 'সার্ভিসসমূহ',
        heroTitle: 'যা যা দরকার, সব যত্নসহকারে',
        heroText:
            'নিয়মিত মেইনটেন্যান্স থেকে জরুরি মেরামত—সার্টিফায়েড টেকনিশিয়ান ও জেনুইন পার্টস দিয়ে প্রতিটি কাজ শেষ হয় ২৪ পয়েন্ট কোয়ালিটি চেকে।',
        includesLabel: 'যা যা অন্তর্ভুক্ত',
        packagesEyebrow: 'সার্ভিস প্যাকেজ',
        packagesTitle: 'মাসিক প্যাকেজে খরচ বাঁচান, নিশ্চিন্তে চালান',
        packagesText:
            'নিয়মিত ব্যবহার করা গাড়ির জন্য তিনটি প্যাকেজ—যেকোনো একটি বেছে নিন, বাকিটা আমরা দেখব।',
        packages: [
            {
                name: 'বেসিক কেয়ার',
                tagline: 'প্রতিদিনের শহুরে চলাচলের জন্য',
                price: '৳১,৯৯৯',
                unit: '/মাস',
                features: [
                    '১ বার ইঞ্জিন অয়েল পরিবর্তন',
                    '২ বার ফুল কার ওয়াশ',
                    'ফ্রি ২৪ পয়েন্ট ইন্সপেকশন',
                    'টায়ার প্রেশার ও ব্যাটারি চেক',
                ],
                cta: 'প্যাকেজ নিন',
            },
            {
                name: 'কমপ্লিট কেয়ার',
                tagline: 'পরিবারের গাড়ির জন্য সবচেয়ে উপযোগী',
                price: '৳৪,৪৯৯',
                unit: '/মাস',
                features: [
                    'ইঞ্জিন অয়েল ও ফিল্টার পরিবর্তন',
                    'ব্রেক ও সাসপেনশন চেকআপ',
                    '৪ বার ফুল কার ওয়াশ ও ডিটেইলিং',
                    'মাসে ১ বার ফ্রি পিকআপ ও ড্রপ',
                    'প্রায়োরিটি স্লট ও ফ্রি রোডসাইড সাপোর্ট',
                ],
                cta: 'প্যাকেজ নিন',
                featured: true,
            },
            {
                name: 'প্রিমিয়াম কেয়ার',
                tagline: 'প্রিমিয়াম গাড়ি ও ফ্লিটের জন্য',
                price: '৳৮,৯৯৯',
                unit: '/মাস',
                features: [
                    'কমপ্লিট কেয়ারের সব সুবিধা',
                    'ইঞ্জিন ও ট্রান্সমিশন ডায়াগনস্টিকস',
                    'সিজনাল ডিটেইলিং ও সিরামিক কোট',
                    'ডেডিকেটেড সার্ভিস ম্যানেজার',
                    '২৪/৭ রোডসাইড অ্যাসিস্ট্যান্স',
                ],
                cta: 'প্যাকেজ নিন',
            },
        ],
        popular: 'সবচেয়ে জনপ্রিয়',
        faqEyebrow: 'সাধারণ প্রশ্ন',
        faqTitle: 'আপনার মনে যা আসতে পারে',
        faqText: 'উত্তর না পেলে সরাসরি কল করুন বা যোগাযোগ পেজ থেকে মেসেজ পাঠান।',
        faq: [
            {
                q: 'সার্ভিসে গাড়ি কতক্ষণ থাকবে?',
                a: 'সাধারণত অয়েল চেঞ্জ ও মাইনর সার্ভিসে ১–২ ঘণ্টা, আর বড় কাজে ১–২ দিন লাগে। কাজ শুরুর আগেই আনুমানিক সময় জানিয়ে দেওয়া হয়।',
            },
            {
                q: 'এস্টিমেটের বাইরে কি খরচ বাড়তে পারে?',
                a: 'না। ইন্সপেকশনে অতিরিক্ত সমস্যা ধরা পড়লে কাজ শুরুর আগে ফোনে জানিয়ে আপনার অনুমোদন নেওয়া হয়। অনুমোদন ছাড়া কোনো অতিরিক্ত কাজ হয় না।',
            },
            {
                q: 'সার্ভিসে কী ধরনের পার্টস ব্যবহার করা হয়?',
                a: 'শুধু OEM বা জেনুইন পার্টস ব্যবহার করি। প্রতিটি পার্টসের বিল ও ওয়ারেন্টি কার্ড গ্রাহককে বুঝিয়ে দেওয়া হয়।',
            },
            {
                q: 'পিকআপ ও ড্রপ সার্ভিস কীভাবে কাজ করে?',
                a: 'ঢাকার ভেতরে নির্দিষ্ট এলাকায় ফ্রি পিকআপ ও ড্রপ আছে। বুকিং ফর্মে এলাকার নাম লিখলে আমাদের টিম যাওয়ার সময় নিশ্চিত করে।',
            },
            {
                q: 'সার্ভিসের ওয়ারেন্টি কতদিনের?',
                a: 'সব রিপেয়ার ও পার্টসে ৬০ দিনের ওয়ারেন্টি থাকে। একই সমস্যা ফিরে এলে ওয়ারেন্টির মধ্যে বিনা খরচে সমাধান করা হয়।',
            },
        ],
    },
    aboutPage: {
        heroEyebrow: 'আমাদের সম্পর্কে',
        heroTitle: 'গাড়ির প্রতি ভালোবাসা থেকে জন্ম নেওয়া ওয়ার্কশপ',
        heroText:
            '২০১৩ সালে ধানমন্ডির একটি ছোট গ্যারেজ থেকে শুরু—আজ কারভাইস ঢাকার হাজারো গাড়ির দৈনন্দিন সঙ্গী।',
        storyEyebrow: 'আমাদের গল্প',
        storyTitle: 'মানুষের মতো গাড়িরও যত্ন দরকার, তাড়াহুড়ো নয়',
        story: [
            'কারভাইস শুরু হয়েছিল একটি সরল বিশ্বাস থেকে: ভালো সার্ভিসের জন্য দরকার দক্ষ হাত, সৎ পরামর্শ আর একটু সময়। প্রথম দিন থেকেই আমরা প্রতিটি গাড়িকে নিজের গাড়ির মতো যত্ন করেছি।',
            'আজ আমাদের ১২টি বে, আধুনিক ডায়াগনস্টিক ল্যাব আর ২৪ জন সার্টিফায়েড টেকনিশিয়ান। তবুও নিয়ম একই—কাজ শুরুর আগে বোঝা, স্পষ্ট এস্টিমেট দেওয়া এবং প্রতিশ্রুত সময়েই গাড়ি ফেরত দেওয়া।',
        ],
        storyAlt: 'কারভাইস ওয়ার্কশপে গাড়ির পাশে দাঁড়িয়ে থাকা একজন অভিজ্ঞ মেকানিক',
        sinceTitle: '২০১৩ সাল থেকে',
        sinceText: 'ধানমন্ডি, ঢাকা',
        storyCta: 'আমাদের টিমের সাথে কথা বলুন',
        valuesEyebrow: 'আমাদের মূল্যবোধ',
        valuesTitle: 'যে চারটি বিষয়ে আমরা আপস করি না',
        values: [
            {
                icon: 'wrench',
                title: 'দক্ষতা',
                text: 'প্রতিটি টেকনিশিয়ান ব্র্যান্ড-স্পেসিফিক ট্রেনিং ও সার্টিফিকেশন পেয়ে কাজ শুরু করেন।',
            },
            {
                icon: 'shield',
                title: 'স্বচ্ছতা',
                text: 'পার্টসের দাম, শ্রম খরচ—সব এস্টিমেটে আলাদা করে লেখা থাকে।',
            },
            {
                icon: 'sparkle',
                title: 'যত্ন',
                text: 'গাড়ি ফেরত দেওয়ার আগে ওয়াশ ও ফাইনাল কোয়ালিটি চেক আমাদের নিয়মের অংশ।',
            },
            {
                icon: 'award',
                title: 'দায়বদ্ধতা',
                text: 'প্রতিটি কাজের পেছনে ৬০ দিনের ওয়ারেন্টি এবং একটি দায়বদ্ধ টিম থাকে।',
            },
        ],
        workshopTitle: 'আমাদের ওয়ার্কশপে যা আছে',
        workshopItems: [
            '১২টি সার্ভিস বে ও ২টি লিফট',
            'আধুনিক কম্পিউটারাইজড ডায়াগনস্টিক ল্যাব',
            'জেনুইন পার্টস স্টোর ও ওয়েটিং লাউঞ্জ',
            'ফ্রি ওয়াই-ফাই ও ওয়ার্ক ফ্রম ওয়ার্কশপ কর্নার',
        ],
        teamEyebrow: 'আমাদের টিম',
        teamTitle: 'যারা গ্যারেজে হাত লাগান, মনও রাখেন',
        teamText:
            '১২+ বছরের সম্মিলিত অভিজ্ঞতা, একটাই লক্ষ্য—আপনার গাড়ি যেন নিরাপদে ছোটে।',
        team: [
            {
                image: '/images/team-1.jpg',
                name: 'ইঞ্জি. রাফিদ হাসান',
                role: 'প্রতিষ্ঠাতা ও চিফ মেকানিক',
            },
            {
                image: '/images/team-2.jpg',
                name: 'নুসরাত জাহান',
                role: 'সার্ভিস ম্যানেজার',
            },
            {
                image: '/images/team-3.jpg',
                name: 'কামরুল ইসলাম',
                role: 'ওয়ার্কশপ সুপারভাইজার',
            },
            {
                image: '/images/team-4.jpg',
                name: 'তানভীর আহমেদ',
                role: 'ডায়াগনস্টিকস লিড',
            },
        ],
    },
    contactPage: {
        heroEyebrow: 'যোগাযোগ',
        heroTitle: 'আপনার গাড়ির খবর বলুন, বাকিটা আমরা দেখব',
        heroText:
            'ফর্ম পূরণ করুন, কল করুন বা সরাসরি ওয়ার্কশপে চলে আসুন—আমরা প্রতিটি বার্তার উত্তর একই কর্মদিবসে দিই।',
        callTitle: 'কল করুন',
        callText: '+৮৮০ ১৭১২-৩৪৫৬৭৮',
        emailTitle: 'ইমেইল',
        emailText: 'hello@carvice.com.bd',
        addressTitle: 'ওয়ার্কশপ',
        addressText: 'বাড়ি ২৭, রোড ১১, ধানমন্ডি, ঢাকা ১২০৯',
        hoursTitle: 'খোলা থাকে',
        hoursText: 'শনি–বৃহস্পতি: সকাল ৯টা – রাত ৮টা\nশুক্রবার: বন্ধ',
        mapPin: 'কারভাইস ওয়ার্কশপ',
        mapNote: 'ধানমন্ডি ২৭ মোড় থেকে ২ মিনিট হাঁটা দূরত্বে',
        directions: 'দিকনির্দেশনা দেখুন',
        formTitle: 'সার্ভিস বুক করুন',
        formText: 'নিচের তথ্যগুলো দিলে আমাদের টিম ফোন করে আপনার সময় নিশ্চিত করবে।',
        fields: {
            name: { label: 'আপনার নাম', placeholder: 'যেমন: রাহিম আহমেদ' },
            phone: { label: 'মোবাইল নম্বর', placeholder: '০১৭XX-XXXXXX' },
            car: {
                label: 'গাড়ির মডেল',
                placeholder: 'যেমন: Toyota Corolla 2018',
            },
            service: {
                label: 'কোন সার্ভিস দরকার?',
                placeholder: 'সার্ভিস নির্বাচন করুন',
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
        privacy: 'এটি একটি ফ্রন্ট-এন্ড ডেমো—তথ্য কোথাও সংরক্ষণ বা পাঠানো হয় না।',
        errors: {
            name: 'অনুগ্রহ করে আপনার নাম লিখুন।',
            phone: 'সঠিক মোবাইল নম্বর দিন (যেমন ০১৭XXXXXXXX)।',
            car: 'গাড়ির মডেল লিখুন।',
            service: 'একটি সার্ভিস নির্বাচন করুন।',
            date: 'পছন্দের তারিখ নির্বাচন করুন।',
            slot: 'সময় নির্বাচন করুন।',
        },
        successTitle: 'রিকোয়েস্ট পেয়েছি!',
        successText:
            'ধন্যবাদ, {name}! আমাদের টিম শীঘ্রই {phone} নম্বরে কল করে আপনার স্লট নিশ্চিত করবে।',
        successRef: 'রেফারেন্স নম্বর',
        successName: 'নাম',
        successPhone: 'মোবাইল',
        successService: 'সার্ভিস',
        successSchedule: 'সময়',
        another: 'আরেকটি বুকিং করুন',
    },
    footer: {
        about: 'ধানমন্ডি থেকে শুরু হওয়া একটি ওয়ার্কশপ, যেখানে প্রতিটি গাড়ি পায় সার্টিফায়েড হাতের যত্ন আর সৎ পরামর্শ।',
        quickTitle: 'দ্রুত লিংক',
        servicesTitle: 'সার্ভিস',
        contactTitle: 'যোগাযোগ',
        rights: '© ২০২৬ কারভাইস। সর্বস্বত্ব সংরক্ষিত।',
        madeIn: 'ঢাকায় ভালোবাসা দিয়ে তৈরি',
        privacy: 'প্রাইভেসি পলিসি',
        terms: 'শর্তাবলী ও নিয়মাবলী',
    },
};

const en: Dict = {
    meta: {
        homeTitle: 'Trusted Car Service Workshop in Dhaka',
        servicesTitle: 'Services & Packages',
        aboutTitle: 'About Us',
        contactTitle: 'Contact & Booking',
    },
    brand: {
        name: 'Carvice',
        tagline: 'Auto Care Studio',
    },
    nav: {
        home: 'Home',
        services: 'Services',
        shop: 'Shop',
        about: 'About',
        contact: 'Contact',
        track: 'Track Service',
        signIn: 'Sign in',
        book: 'Book a service',
        menuOpen: 'Open menu',
        menuClose: 'Close menu',
        switchLang: 'Switch to Bangla (বাংলা)',
        menuTitle: 'Menu',
        callLabel: 'Call us',
    },
    topbar: {
        hours: 'Sat–Thu · 9:00 AM – 8:00 PM',
        location: 'Dhanmondi, Dhaka',
        phone: '+880 1712-345678',
        phoneHref: '+8801712345678',
    },
    hero: {
        eyebrow: "Dhaka's trusted auto care studio",
        titleTop: 'Complete care',
        titleAccent: 'for your car,',
        titleTail: 'under one roof',
        description:
            'From engine to tyre — certified technicians, genuine parts and honest pricing, so every drive feels safe and smooth.',
        primary: 'Book a service',
        secondary: 'Explore services',
        scroll: 'Scroll to explore',
        badge1Title: '12+ years of craft',
        badge1Text: '8,500+ cars serviced in Dhaka',
        badge2Title: '60-day warranty',
        badge2Text: 'On every repair and part',
        note: 'Slots open for today',
        canvasLabel: 'Spinning 3D wheel illustration',
    },
    strip: {
        items: [
            {
                icon: 'wrench',
                title: 'Car service workshop',
                text: 'From repairs to routine maintenance — one dependable place for every brand on the road.',
            },
            {
                icon: 'car',
                title: 'Free pickup & drop',
                text: 'Door-to-door service across Dhaka, so you never have to worry about getting the car in.',
            },
            {
                icon: 'shield',
                title: 'Service warranty',
                text: 'A 60-day repair warranty on every job and 100% genuine parts, every single time.',
            },
        ],
    },
    stats: [
        { value: 12, suffix: '+', label: 'Years of experience' },
        { value: 8.5, decimals: 1, suffix: 'k+', label: 'Cars serviced' },
        { value: 24, suffix: '+', label: 'Certified technicians' },
        { value: 98, suffix: '%', label: 'Happy customers' },
    ],
    servicesSection: {
        eyebrow: 'What we do',
        title: 'Every service under one roof',
        description:
            'From routine maintenance to urgent repairs — experienced hands, modern tools and pricing you can trust.',
        more: 'View all services & packages',
        cardCta: 'View details',
    },
    services: [
        {
            id: 'oil-change',
            title: 'Engine oil & filters',
            short: 'The right grade of oil and fresh filters keep the engine smooth and protected.',
            description:
                'We change the engine oil, oil filter and air filter to match your car’s model and mileage. Every oil service includes a free 24-point inspection.',
            features: [
                'Correct oil grade for your model',
                'Oil and air filter replacement',
                'Free 24-point inspection included',
            ],
            price: 'From ৳2,500',
            duration: '45–60 min',
            icon: 'oil',
            image: '/images/service-oil.jpg',
        },
        {
            id: 'diagnostics',
            title: 'Engine diagnostics & repair',
            short: 'Strange noises or warning lights — find the real cause first, then fix it.',
            description:
                'Engine lights, odd noises or poor performance are traced with a computerised scanner and a hands-on check. We explain the cause clearly before recommending any repair.',
            features: [
                'OBD-II computerised scan',
                'Engine, transmission and ABS checks',
                'Written diagnostic report',
            ],
            price: 'From ৳1,200',
            duration: '30–90 min',
            icon: 'diagnostics',
            image: '/images/service-engine.jpg',
        },
        {
            id: 'belt-transmission',
            title: 'Timing belt & transmission',
            short: 'Regular care for belts, clutch and transmission prevents costly damage.',
            description:
                'Timing belt, clutch and transmission replacement and repairs are carried out on the manufacturer’s schedule, so small wear never turns into a big bill.',
            features: [
                'Belt replacement on OEM schedule',
                'Clutch and gearbox inspection',
                'Final road-test verification',
            ],
            price: 'From ৳4,500',
            duration: '2–4 hours',
            icon: 'gear',
            image: '/images/service-belts.jpg',
        },
        {
            id: 'wash-detailing',
            title: 'Car wash & detailing',
            short: 'Careful cleaning and finishing inside and out.',
            description:
                'From exterior dust to interior stains, we clean both with care. Choose a quick wash or go for polish and ceramic-coated detailing packages.',
            features: [
                'Foam wash and underbody clean',
                'Interior vacuum and dashboard care',
                'Polish or ceramic coat options',
            ],
            price: 'From ৳1,500',
            duration: '90 min',
            icon: 'sparkle',
            image: '/images/service-wash.jpg',
        },
        {
            id: 'brakes-suspension',
            title: 'Brakes & suspension',
            short: 'A full brake, disc and suspension check-up for confident stopping.',
            description:
                'Brake pads, discs and fluid are inspected and replaced as needed. Shock absorbers and suspension bushings are checked at the same time.',
            features: [
                'Brake pad and disc inspection',
                'Brake fluid and line bleeding',
                'Shock absorber and suspension check',
            ],
            price: 'From ৳2,000',
            duration: '1–2 hours',
            icon: 'brake',
        },
        {
            id: 'tyres-battery',
            title: 'Tyres, battery & electricals',
            short: 'Tyres, wheel alignment, battery and electricals — all sorted.',
            description:
                'From tyre changes, wheel balancing and alignment to battery and electrical faults, we fix the small problems quickly before they strand you.',
            features: [
                'Wheel alignment and balancing',
                'Battery health and charging check',
                'Starter, alternator and lighting',
            ],
            price: 'From ৳800',
            duration: '30–60 min',
            icon: 'tire',
            image: '/images/service-tyres.jpg',
        },
    ],
    why: {
        eyebrow: 'Why Carvice',
        title: 'A car is trust — and trust is built with care',
        description:
            'We do more than fix cars. We respect your time, your budget and your safety, which is why every job starts with a clear estimate and regular updates.',
        points: [
            'Certified and experienced technicians',
            '100% genuine spare parts',
            'Clear estimate before work begins',
            'Free pickup and drop across Dhaka',
        ],
        imageAlt: 'A technician working on an engine at the Carvice workshop',
        chipTitle: '12+',
        chipText: 'years of experience',
        badgeTitle: '60-day',
        badgeText: 'repair warranty',
    },
    process: {
        eyebrow: 'How it works',
        title: 'Four steps to a car that feels new',
        description:
            'From booking to handover, you always know what is happening to your car and what it will cost.',
        steps: [
            {
                title: 'Book your slot',
                text: 'Fill in the form on our website or call us. We confirm a time that works for you.',
            },
            {
                title: 'Inspection & estimate',
                text: 'As soon as the car arrives, a 24-point check-up ends with a clear written estimate.',
            },
            {
                title: 'Service & quality check',
                text: 'Work begins after your approval, with a technician and supervisor double-check at each stage.',
            },
            {
                title: 'Handover',
                text: 'After a final test drive, the car is cleaned and delivered to your door or ready for pickup.',
            },
        ],
    },
    testimonials: {
        eyebrow: 'Customer stories',
        title: 'People who trust us with their cars',
        description: 'Real experiences from drivers across Dhaka.',
        ratingLabel: 'Rated 5 out of 5',
        items: [
            {
                quote: 'There was a noise in the engine that two garages couldn’t trace. Carvice diagnostics found the cause, gave a clear estimate and fixed it right.',
                name: 'Tania Rahman',
                meta: 'Honda Civic · Dhanmondi',
                initials: 'TR',
            },
            {
                quote: 'I called in the morning, they picked the car up by noon and delivered it by evening. Brakes and wash both done beautifully.',
                name: 'Fuad Hossain',
                meta: 'Toyota Allion · Uttara',
                initials: 'FH',
            },
            {
                quote: 'No hidden costs at all. The final bill matched the estimate and every part came with a receipt. Our whole office fleet is serviced here now.',
                name: 'Sabrina Ahmed',
                meta: 'Fleet Manager · Gulshan',
                initials: 'SA',
            },
        ],
    },
    cta: {
        eyebrow: 'Get started today',
        title: 'When your car feels right, every road feels easier',
        text: 'Fill in the booking form or call us directly — we’ll confirm the next available slot for your car today.',
        primary: 'Book a service',
        secondary: 'Call us',
    },
    servicesPage: {
        heroEyebrow: 'Services',
        heroTitle: 'Every service, done with care',
        heroText:
            'From regular maintenance to urgent repairs, every job is finished by certified hands with genuine parts and a 24-point quality check.',
        includesLabel: 'What’s included',
        packagesEyebrow: 'Service packages',
        packagesTitle: 'Save with a monthly care plan',
        packagesText:
            'Three simple plans for cars that run every day — pick one and leave the rest to us.',
        packages: [
            {
                name: 'Basic Care',
                tagline: 'For everyday city driving',
                price: '৳1,999',
                unit: '/month',
                features: [
                    '1 engine oil change',
                    '2 full car washes',
                    'Free 24-point inspection',
                    'Tyre pressure and battery check',
                ],
                cta: 'Choose plan',
            },
            {
                name: 'Complete Care',
                tagline: 'Best for the family car',
                price: '৳4,499',
                unit: '/month',
                features: [
                    'Engine oil and filter change',
                    'Brake and suspension check-up',
                    '4 full washes with detailing',
                    '1 free pickup & drop every month',
                    'Priority slots and free roadside support',
                ],
                cta: 'Choose plan',
                featured: true,
            },
            {
                name: 'Premium Care',
                tagline: 'For premium cars and fleets',
                price: '৳8,999',
                unit: '/month',
                features: [
                    'Everything in Complete Care',
                    'Engine and transmission diagnostics',
                    'Seasonal detailing and ceramic coat',
                    'Dedicated service manager',
                    '24/7 roadside assistance',
                ],
                cta: 'Choose plan',
            },
        ],
        popular: 'Most popular',
        faqEyebrow: 'FAQ',
        faqTitle: 'Questions you might have',
        faqText:
            'Didn’t find your answer? Call us or send a message from the contact page.',
        faq: [
            {
                q: 'How long will my car stay in the workshop?',
                a: 'An oil change or minor service usually takes 1–2 hours, while bigger jobs take 1–2 days. We always share an estimated time before starting.',
            },
            {
                q: 'Can the cost go above the estimate?',
                a: 'No. If the inspection finds an extra issue, we call you for approval before doing any additional work.',
            },
            {
                q: 'What kind of parts do you use?',
                a: 'Only OEM or genuine parts. Every part comes with a bill and warranty card that we hand over to you.',
            },
            {
                q: 'How does pickup and drop work?',
                a: 'Free pickup and drop is available in selected areas of Dhaka. Mention your area in the booking form and our team will confirm a pickup time.',
            },
            {
                q: 'How long is the service warranty?',
                a: 'Every repair and part carries a 60-day warranty. If the same issue returns within that period, we fix it at no extra cost.',
            },
        ],
    },
    aboutPage: {
        heroEyebrow: 'About us',
        heroTitle: 'A workshop born from a love for cars',
        heroText:
            'It started in 2013 as a small two-bay garage in Dhanmondi — today Carvice is part of the daily routine for thousands of cars in Dhaka.',
        storyEyebrow: 'Our story',
        storyTitle: 'Cars deserve care, not shortcuts',
        story: [
            'Carvice began with a simple belief: good service needs skilled hands, honest advice and a little patience. From day one we have treated every car like our own.',
            'Today we run 12 bays, a modern diagnostic lab and a team of 24 certified technicians. The rule hasn’t changed — understand the problem first, quote clearly, and return the car on time.',
        ],
        storyAlt:
            'An experienced mechanic standing beside a car at the Carvice workshop',
        sinceTitle: 'Since 2013',
        sinceText: 'Dhanmondi, Dhaka',
        storyCta: 'Talk to our team',
        valuesEyebrow: 'What we stand for',
        valuesTitle: 'Four things we never compromise on',
        values: [
            {
                icon: 'wrench',
                title: 'Skill',
                text: 'Every technician starts with brand-specific training and certification before touching a car.',
            },
            {
                icon: 'shield',
                title: 'Transparency',
                text: 'Parts, labour — every cost is listed separately in the written estimate.',
            },
            {
                icon: 'sparkle',
                title: 'Care',
                text: 'A wash and final quality check before handover is part of our routine, not an add-on.',
            },
            {
                icon: 'award',
                title: 'Accountability',
                text: 'Every job is backed by a 60-day warranty and a team that stands behind it.',
            },
        ],
        workshopTitle: 'Inside our workshop',
        workshopItems: [
            '12 service bays and 2 hydraulic lifts',
            'Modern computerised diagnostic lab',
            'Genuine parts store and waiting lounge',
            'Free Wi-Fi and a work-from-workshop corner',
        ],
        teamEyebrow: 'Our team',
        teamTitle: 'The people behind every smooth ride',
        teamText:
            'More than a decade of combined experience and one shared goal — keeping your car safe on the road.',
        team: [
            {
                image: '/images/team-1.jpg',
                name: 'Eng. Rafid Hasan',
                role: 'Founder & Chief Mechanic',
            },
            {
                image: '/images/team-2.jpg',
                name: 'Nusrat Jahan',
                role: 'Service Manager',
            },
            {
                image: '/images/team-3.jpg',
                name: 'Kamrul Islam',
                role: 'Workshop Supervisor',
            },
            {
                image: '/images/team-4.jpg',
                name: 'Tanvir Ahmed',
                role: 'Diagnostics Lead',
            },
        ],
    },
    contactPage: {
        heroEyebrow: 'Contact',
        heroTitle: 'Tell us about your car, we’ll take it from there',
        heroText:
            'Fill in the form, give us a call or drop by the workshop — we reply to every message the same working day.',
        callTitle: 'Call us',
        callText: '+880 1712-345678',
        emailTitle: 'Email us',
        emailText: 'hello@carvice.com.bd',
        addressTitle: 'Workshop',
        addressText: 'House 27, Road 11, Dhanmondi, Dhaka 1209',
        hoursTitle: 'Opening hours',
        hoursText: 'Sat–Thu: 9:00 AM – 8:00 PM\nFriday: Closed',
        mapPin: 'Carvice Workshop',
        mapNote: 'A 2-minute walk from Dhanmondi 27 intersection',
        directions: 'Get directions',
        formTitle: 'Book a service',
        formText:
            'Share a few details and our team will call you to confirm your slot.',
        fields: {
            name: { label: 'Your name', placeholder: 'e.g. Rahim Ahmed' },
            phone: { label: 'Mobile number', placeholder: '01XXX-XXXXXX' },
            car: {
                label: 'Car model',
                placeholder: 'e.g. Toyota Corolla 2018',
            },
            service: {
                label: 'Which service do you need?',
                placeholder: 'Select a service',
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
        privacy:
            'This is a front-end demo — nothing is stored or sent anywhere.',
        errors: {
            name: 'Please enter your name.',
            phone: 'Enter a valid mobile number (e.g. 017XXXXXXXX).',
            car: 'Enter your car model.',
            service: 'Choose a service.',
            date: 'Pick a preferred date.',
            slot: 'Pick a time slot.',
        },
        successTitle: 'Request received!',
        successText:
            'Thanks, {name}! Our team will call you at {phone} shortly to confirm your slot.',
        successRef: 'Reference',
        successName: 'Name',
        successPhone: 'Mobile',
        successService: 'Service',
        successSchedule: 'Schedule',
        another: 'Make another booking',
    },
    footer: {
        about: 'A Dhanmondi-born workshop where every car gets certified hands and honest advice.',
        quickTitle: 'Quick links',
        servicesTitle: 'Services',
        contactTitle: 'Contact',
        rights: '© 2026 Carvice. All rights reserved.',
        madeIn: 'Built with care in Dhaka',
        privacy: 'Privacy Policy',
        terms: 'Terms & Conditions',
    },
};

export const dictionaries: Record<Lang, Dict> = { bn, en };

type LanguageContextValue = {
    lang: Lang;
    copy: Dict;
    setLang: (lang: Lang) => void;
    toggleLang: () => void;
};

const COOKIE_NAME = 'carvice_lang';
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
    // The server reads the same cookie, so the initial render always matches it.
    const { props } = usePage<{
        locale?: string;
        branding?: { favicon?: string | null };
    }>();
    const serverLocale: Lang = props.locale === 'en' ? 'en' : 'bn';
    const [lang, setLangState] = useState<Lang>(serverLocale);
    const branding = resolveBranding(props.branding);
    const { favicon } = branding;
    const previousBrandName = useRef(branding.name);

    useEffect(() => {
        const previousName = previousBrandName.current;

        if (previousName !== branding.name) {
            const suffix = ` — ${previousName}`;

            if (document.title.endsWith(suffix)) {
                document.title =
                    document.title.slice(0, -suffix.length) +
                    ` — ${branding.name}`;
            } else if (document.title === previousName) {
                document.title = branding.name;
            }

            previousBrandName.current = branding.name;
        }
    }, [branding.name]);

    // Follow the site default when it changes, but never override a visitor's
    // manually saved language choice (the cookie is only written on toggle).
    useEffect(() => {
        const hasSavedChoice = document.cookie
            .split(';')
            .some((entry) => entry.trim().startsWith(`${COOKIE_NAME}=`));

        if (!hasSavedChoice) {
            setLangState(serverLocale);
        }
    }, [serverLocale]);

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    const value = useMemo<LanguageContextValue>(() => {
        const persist = (next: Lang) => {
            document.cookie = `${COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax`;
            setLangState(next);
        };

        return {
            lang,
            copy: dictionaries[lang],
            setLang: persist,
            toggleLang: () => persist(lang === 'bn' ? 'en' : 'bn'),
        };
    }, [lang]);

    return (
        <LanguageContext.Provider value={value}>
            <Head>
                {favicon ? (
                    <>
                        <link
                            rel="icon"
                            href={favicon}
                            {...{ 'head-key': 'site-favicon' }}
                        />
                        <link
                            rel="apple-touch-icon"
                            href={favicon}
                            {...{ 'head-key': 'site-apple-touch-icon' }}
                        />
                    </>
                ) : (
                    <>
                        <link
                            rel="icon"
                            href="/favicon.ico"
                            sizes="any"
                            {...{ 'head-key': 'site-favicon' }}
                        />
                        <link
                            rel="icon"
                            href="/favicon.svg"
                            type="image/svg+xml"
                            {...{ 'head-key': 'site-favicon-svg' }}
                        />
                        <link
                            rel="apple-touch-icon"
                            href="/apple-touch-icon.png"
                            {...{ 'head-key': 'site-apple-touch-icon' }}
                        />
                    </>
                )}
            </Head>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage(): LanguageContextValue {
    const context = useContext(LanguageContext);

    if (!context) {
        throw new Error('useLanguage must be used inside a LanguageProvider.');
    }

    return context;
}
