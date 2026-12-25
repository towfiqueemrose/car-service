import type { Lang } from '@/lib/i18n';

export type LegalSection = {
    id: string;
    title: string;
    paragraphs?: string[];
    bullets?: string[];
    note?: { title: string; text: string };
};

export type LegalPageContent = {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    description: string;
    updatedIso: string;
    tocLabel: string;
    updatedLabel: string;
    contactEyebrow: string;
    summaryTitle: string;
    summaryPoints: string[];
    sections: LegalSection[];
    contactTitle: string;
    contactText: string;
    contactCta: string;
    callCta: string;
};

export type LegalCopy = {
    breadcrumbAria: string;
    sideHelpText: string;
    sideHelpCta: string;
    otherLabel: string;
    privacy: LegalPageContent;
    terms: LegalPageContent;
};

const UPDATED_ISO = '2026-12-25';

export const legalCopy: Record<Lang, LegalCopy> = {
    bn: {
        breadcrumbAria: 'ব্রেডক্রাম্ব',
        sideHelpText:
            'কোনো বিষয় স্পষ্ট না হলে বা আপনার তথ্য নিয়ে প্রশ্ন থাকলে আমাদের টিমের সাথে যোগাযোগ করুন।',
        sideHelpCta: 'যোগাযোগ করুন',
        otherLabel: 'এটিও পড়ুন',
        privacy: {
            metaTitle: 'প্রাইভেসি পলিসি',
            metaDescription:
                'Carvice কীভাবে আপনার ব্যক্তিগত তথ্য সংগ্রহ, ব্যবহার, শেয়ার ও সুরক্ষিত রাখে—সার্ভিস বুকিং, শপ অর্ডার, ট্র্যাকিং ও ওয়েবসাইট ব্যবহারের ক্ষেত্রে।',
            eyebrow: 'আইনি তথ্য · গোপনীয়তা',
            title: 'প্রাইভেসি পলিসি',
            description:
                'Carvice কীভাবে আপনার ব্যক্তিগত তথ্য সংগ্রহ, ব্যবহার, শেয়ার ও সুরক্ষিত রাখে—সহজ ভাষায়।',
            updatedIso: UPDATED_ISO,
            tocLabel: 'এই পাতায়',
            updatedLabel: 'সর্বশেষ হালনাগাদ',
            contactEyebrow: 'আমরা পাশে আছি',
            summaryTitle: 'সংক্ষেপে',
            summaryPoints: [
                'আপনার গাড়ির সার্ভিস, অর্ডার ও ডেলিভারির জন্য যা দরকার, শুধু তা-ই আমরা সংগ্রহ করি।',
                'আপনার ব্যক্তিগত তথ্য আমরা কখনো বিক্রি বা ভাড়া করি না।',
                'এই ডেমো সাইটে কার্ট ও উইশলিস্ট শুধু আপনার ব্রাউজারে থাকে এবং ফর্মের তথ্য সংরক্ষণ করা হয় না।',
            ],
            sections: [
                {
                    id: 'scope',
                    title: 'এই নীতির পরিধি',
                    paragraphs: [
                        'Carvice Auto Care Studio (“Carvice”, “আমরা”) এই ওয়েবসাইট পরিচালনা করে—যার মধ্যে রয়েছে অনলাইন সার্ভিস বুকিং, স্পেয়ার পার্টস শপ, লাইভ সার্ভিস ট্র্যাকিং ও ক্লায়েন্ট পোর্টাল। আপনি এই সেবাগুলো ব্যবহার করলে বা ধানমন্ডি, ঢাকা ১২০৯-এর হাউস ২৭, রোড ১১-তে অবস্থিত আমাদের ওয়ার্কশপে এলে আপনার ব্যক্তিগত তথ্য কীভাবে হাতে আসে ও ব্যবহৃত হয়, এই নীতি তাতে ব্যাখ্যা করে।',
                        'আমাদের ওয়েবসাইট ব্যবহার করে বা আমাদের কোনো তথ্য দিয়ে আপনি এখানে বর্ণিত নীতিতে সম্মত হচ্ছেন। সম্মত না হলে অনুগ্রহ করে সাইটটি ব্যবহার করবেন না বা ব্যক্তিগত তথ্য দেবেন না।',
                    ],
                },
                {
                    id: 'information-we-collect',
                    title: 'আমরা যেসব তথ্য সংগ্রহ করি',
                    paragraphs: [
                        'আপনার সাথে যোগাযোগ রাখতে এবং গাড়ির সেবা দিতে আমাদের যতটুকু দরকার, ততটুকুই আমরা চাই। আপনি কীভাবে আমাদের সাথে যুক্ত হচ্ছেন তার ওপর ভিত্তি করে তথ্যগুলোর মধ্যে থাকতে পারে:',
                    ],
                    bullets: [
                        'যোগাযোগের তথ্য — আপনার নাম, মোবাইল নম্বর, ইমেইল ঠিকানা এবং (হোম ডেলিভারির ক্ষেত্রে) ঠিকানা।',
                        'গাড়ির তথ্য — ব্র্যান্ড, মডেল, উৎপাদন বছর, রেজিস্ট্রেশন নম্বর ও মাইলেজ, যাতে সঠিক সার্ভিস বা পার্টস বোঝাতে পারি।',
                        'সার্ভিস ও অর্ডারের তথ্য — বুকিং, জব কার্ডের নোট, ইন্সপেকশনের ফলাফল, এস্টিমেট, অর্ডার করা পার্টস, ফিটিং পছন্দ ও পেমেন্টের অবস্থা।',
                        'বার্তা ও সহায়তার অনুরোধ — যোগাযোগ ফর্ম, হোয়াটসঅ্যাপ, ফোন বা ইমেইলের মাধ্যমে আপনি যা পাঠান।',
                        'প্রযুক্তিগত তথ্য — ব্রাউজারের ধরন, ডিভাইসের ধরন ও কোন পাতাগুলো দেখছেন এমন সাধারণ তথ্য, যা সাইটকে নিরাপদ ও নির্ভরযোগ্য রাখতে ব্যবহৃত হয়।',
                    ],
                    note: {
                        title: 'সংবেদনশীল তথ্য পাঠাবেন না',
                        text: 'পাসওয়ার্ড, কার্ডের পিন বা জাতীয় পরিচয়পত্রের নম্বর ওয়েবসাইট বা হোয়াটসঅ্যাপে পাঠাবেন না। পেমেন্টের জন্য শুধু আমাদের নিশ্চিত করা মাধ্যম ব্যবহার করুন।',
                    },
                },
                {
                    id: 'how-we-use',
                    title: 'তথ্য কীভাবে ব্যবহার করি',
                    paragraphs: [
                        'আমরা আপনার তথ্য ব্যবহার করি আমাদের ওয়ার্কশপ পরিচালনা করতে এবং আপনাকে সময়মতো জানাতে। নির্দিষ্টভাবে, আমরা এগুলো ব্যবহার করি:',
                    ],
                    bullets: [
                        'সার্ভিস বুকিং, অ্যাপয়েন্টমেন্ট ও ওয়ার্কশপে ফিটিং নিশ্চিত ও ব্যবস্থাপনা করতে।',
                        'এস্টিমেট তৈরি করতে, অতিরিক্ত কাজের আগে আপনার অনুমোদন নিতে এবং সম্পন্ন কাজের রেকর্ড রাখতে।',
                        'শপের অর্ডার প্রক্রিয়া ও ডেলিভারি করতে, ফিটিংয়ের ব্যবস্থা করতে এবং রিটার্ন বা ওয়ারেন্টি দাবি নিষ্পত্তি করতে।',
                        'ফোন, এসএমএস, ইমেইল বা হোয়াটসঅ্যাপে সার্ভিসের আপডেট, রিমাইন্ডার ও আপনার প্রশ্নের উত্তর পাঠাতে।',
                        'আমাদের সেবা, ওয়েবসাইট ও পণ্যের পরিসর উন্নত করতে এবং হিসাব, কর ও আইনি বাধ্যবাধকতা পূরণ করতে।',
                    ],
                    note: {
                        title: 'আমরা আপনার তথ্য বিক্রি করি না',
                        text: 'আমরা কোনো অবস্থাতেই আপনার ব্যক্তিগত তথ্য বিক্রি, ভাড়া বা ব্যবসায়িক বিনিময়ে অন্য কারো কাছে হস্তান্তর করি না।',
                    },
                },
                {
                    id: 'sharing',
                    title: 'কখন তথ্য শেয়ার করি',
                    paragraphs: [
                        'আমরা শুধু প্রয়োজনে এবং শুধু সেই পক্ষগুলোর সাথে তথ্য শেয়ার করি যাদের আপনার সেবা দিতে তা দরকার:',
                    ],
                    bullets: [
                        'আমাদের নিজস্ব টেকনিশিয়ান ও সার্ভিস অ্যাডভাইজার, যাদের গাড়ির কাজ ও আপনাকে আপডেট দিতে আপনার তথ্য দরকার।',
                        'ডেলিভারি ও কুরিয়ার অংশীদার, যাতে অর্ডার আপনার দেওয়া ঠিকানায় পৌঁছায়।',
                        'পেমেন্ট ও ব্যাংকিং প্রতিষ্ঠান, অনলাইন বা কার্ড পেমেন্ট চালু হলে লেনদেন নিরাপদে নিষ্পত্তির জন্য।',
                        'পেশাদার উপদেষ্টা ও সেবা প্রদানকারী (যেমন হোস্টিং, মেসেজিং বা আইটি সাপোর্ট), যারা ব্যবসা পরিচালনায় সহায়তা করে।',
                        'সরকারি কর্তৃপক্ষ বা আদালত, যেখানে আইনগতভাবে তথ্য দেওয়া আমাদের বাধ্যতামূলক।',
                    ],
                    note: {
                        title: 'সীমিত ব্যবহার',
                        text: 'প্রতিটি পক্ষ শুধু নিজের কাজের জন্য প্রয়োজনীয় তথ্যটুকুই পায় এবং নিজেদের মার্কেটিংয়ে ব্যবহার করতে পারে না।',
                    },
                },
                {
                    id: 'retention-security',
                    title: 'কতদিন রাখি ও কীভাবে সুরক্ষিত রাখি',
                    paragraphs: [
                        'আপনার গাড়ি যতদিন আমাদের কাছে সার্ভিস করাবেন এবং তার পরেও যুক্তিসংগত একটি সময় আমরা সার্ভিস রেকর্ড রাখি—যাতে ওয়ারেন্টি দাবি নিরুপণ ও সঠিক সার্ভিস হিস্ট্রি দেওয়া যায়। অর্ডার ও ইনভয়েসের রেকর্ড কর ও হিসাব সংক্রান্ত আইনে যতদিন প্রয়োজন ততদিন রাখা হয়; মার্কেটিং পছন্দ আপনি পরিবর্তন না করা পর্যন্ত সংরক্ষিত থাকে।',
                        'শুধু যাদের কাজের প্রয়োজনে দরকার তারাই ব্যক্তিগত তথ্যে প্রবেশ করতে পারেন। আমরা নিরাপদ অ্যাকাউন্ট ব্যবহার করি এবং কাগজের জব কার্ড নিয়ন্ত্রিত জায়গায় রাখি। তবে ইন্টারনেটে তথ্য পাঠানো বা সংরক্ষণের কোনো পদ্ধতিই শতভাগ নিরাপদ নয়, তাই অনুগ্রহ করে সুরক্ষিত নয় এমন মাধ্যমে সংবেদনশীল তথ্য পাঠাবেন না।',
                    ],
                },
                {
                    id: 'your-rights',
                    title: 'আপনার অধিকার ও পছন্দ',
                    paragraphs: [
                        'আপনার ব্যক্তিগত তথ্যের নিয়ন্ত্রণ আপনারই হাতে। আপনি আমাদের কাছে অনুরোধ করতে পারেন:',
                    ],
                    bullets: [
                        'আপনার সম্পর্কে আমাদের কাছে কী তথ্য আছে তা জানতে ও তার একটি কপি পেতে।',
                        'ভুল বা অসম্পূর্ণ তথ্য সংশোধন করতে।',
                        'যে তথ্য আর দরকার নেই তা মুছে ফেলতে—তবে আইনি বা ওয়ারেন্টির প্রয়োজনে যা রাখতে হয় তা ছাড়া।',
                        'যেকোনো সময় মার্কেটিং বার্তা বন্ধ করতে—আমাদের জানান বা “STOP” লিখে উত্তর দিন।',
                        'যেখানে ভিত্তি সম্মতি, সেখানে সম্মতি প্রত্যাহার করতে—তবে ইতিমধ্যে করা কাজের ওপর তার প্রভাব পড়বে না।',
                    ],
                    note: {
                        title: 'অনুরোধ করার উপায়',
                        text: 'নিচের যোগাযোগের তথ্য ব্যবহার করে আমাদের জানান। নিরাপত্তার স্বার্থে অনুরোধ নিষ্পত্তির আগে আপনার পরিচয় যাচাই করতে হতে পারে।',
                    },
                },
                {
                    id: 'cookies-storage',
                    title: 'কুকি ও ব্রাউজার স্টোরেজ',
                    paragraphs: [
                        'আমরা যতটা সম্ভব কম কুকি ব্যবহার করি। আপনি কোন ভাষা বেছে নিয়েছেন তা একটি কুকিতে রাখা হয়, যাতে পরের বার সাইটটি আপনার পছন্দের ভাষাতেই খোলে।',
                        'আপনার শপিং কার্ট ও উইশলিস্ট আপনার ব্রাউজারের লোকাল স্টোরেজে সংরক্ষিত থাকে, যাতে আপনি ফিরে এলে সেগুলো আগের মতো পান। এগুলো আপনার ডিভাইসেই থাকে এবং ব্রাউজারের সেটিংস থেকে যেকোনো সময় মুছে ফেলা যায়।',
                        'আমরা বিজ্ঞাপনভিত্তিক ট্র্যাকার চালাই না বা ব্রাউজিং তথ্য বিক্রি করি না। ভবিষ্যতে বিশ্লেষণ সেবা যোগ করলে আমরা এই নীতি হালনাগাদ করব এবং প্রয়োজনে আপনার সম্মতি নেব।',
                    ],
                },
                {
                    id: 'demo-site',
                    title: 'এই ডেমো ওয়েবসাইট সম্পর্কে',
                    paragraphs: [
                        'এই ওয়েবসাইটের বর্তমান সংস্করণটি একটি ডেমো। বুকিং, যোগাযোগ, সার্ভিস ট্র্যাকিং, সাইন-ইন ও রেজিস্ট্রেশন ফর্মগুলো আসল অ্যাকাউন্ট তৈরি করে না বা আপনার দেওয়া তথ্য কোনো ডাটাবেসে পাঠায় ও সংরক্ষণ করে না।',
                        'ডেমো ফর্মে আপনি যা লেখেন তা শুধু আপনার ব্রাউজারেই আপনার ভিজিটের সময়টুকু থাকে এবং আপনাকে যোগাযোগ করার কাজে ব্যবহৃত হয় না। কার্ট ও উইশলিস্টের তথ্য উপরে বর্ণিত উপায়ে আপনার ব্রাউজারে থাকে।',
                    ],
                    note: {
                        title: 'আসল সেবা চালু হলে',
                        text: 'যখন বুকিং ও অ্যাকাউন্ট সত্যিকার অর্থে চালু হবে, তখন সেই তথ্যের ক্ষেত্রেও এই নীতি প্রযোজ্য হবে এবং আমরা “সর্বশেষ হালনাগাদ” তারিখটি বদলে জানিয়ে দেব।',
                    },
                },
                {
                    id: 'third-parties',
                    title: 'তৃতীয় পক্ষের লিংক ও সেবা',
                    paragraphs: [
                        'আমাদের ওয়েবসাইটে Google Maps, WhatsApp, Facebook, Instagram ও YouTube-এর মতো তৃতীয় পক্ষের সেবার লিংক থাকে। ওই লিংকে গেলে সংশ্লিষ্ট প্ল্যাটফর্মের নিজস্ব প্রাইভেসি পলিসি প্রযোজ্য হয়।',
                        'ওই প্ল্যাটফর্মগুলো কীভাবে আপনার তথ্য পরিচালনা করে তা আমাদের নিয়ন্ত্রণে নয়, তাই সেখানে তথ্য শেয়ার করার আগে তাদের নীতিমালা পড়ে নেওয়ার অনুরোধ করি।',
                    ],
                },
                {
                    id: 'changes',
                    title: 'এই নীতির পরিবর্তন',
                    paragraphs: [
                        'আমাদের সেবা বা আইন পরিবর্তনের সাথে সাথে আমরা এই নীতি হালনাগাদ করতে পারি। সর্বশেষ সংস্করণ সবসময় “সর্বশেষ হালনাগাদ” তারিখসহ এই পাতায় প্রকাশিত থাকে। কোনো পরিবর্তন গুরুত্বপূর্ণ হলে তা কার্যকর হওয়ার আগে ফোন, ইমেইল বা ওয়েবসাইটে নোটিশের মাধ্যমে আপনাকে জানানো হবে।',
                    ],
                },
            ],
            contactTitle: 'গোপনীয়তা নিয়ে প্রশ্ন আছে?',
            contactText:
                'আপনার তথ্য কীভাবে সংগ্রহ, ব্যবহার বা সুরক্ষিত হয় তা নিয়ে যেকোনো প্রশ্ন করুন—অথবা তথ্যের কপি, সংশোধন বা মুছে ফেলার অনুরোধ জানান।',
            contactCta: 'যোগাযোগ করুন',
            callCta: 'কল করুন',
        },
        terms: {
            metaTitle: 'শর্তাবলী ও নিয়মাবলী',
            metaDescription:
                'Carvice-এর সার্ভিস বুকিং, শপ অর্ডার, ডেলিভারি, ওয়ার্কশপ ফিটিং, ওয়ারেন্টি, রিটার্ন ও ওয়েবসাইট ব্যবহারের শর্তাবলী।',
            eyebrow: 'আইনি তথ্য · শর্তাবলী',
            title: 'শর্তাবলী ও নিয়মাবলী',
            description:
                'সার্ভিস বুকিং, শপ অর্ডার, ডেলিভারি, ওয়ার্কশপ ফিটিং ও আমাদের ওয়েবসাইট ব্যবহারের সাধারণ নিয়মাবলী।',
            updatedIso: UPDATED_ISO,
            tocLabel: 'এই পাতায়',
            updatedLabel: 'সর্বশেষ হালনাগাদ',
            contactEyebrow: 'আমরা পাশে আছি',
            summaryTitle: 'সংক্ষেপে',
            summaryPoints: [
                'আমাদের টিম নিশ্চিত করার পরেই বুকিং বা অর্ডার চূড়ান্ত হয়।',
                'অতিরিক্ত যেকোনো কাজের আগে আমরা এস্টিমেট দিই এবং আপনার অনুমোদন নিই।',
                'জেনুইন পার্টসে প্রস্তুতকারকের ওয়ারেন্টি থাকে; ব্যবহৃত, ফিট করা বা বিশেষ অর্ডারের পণ্য ফেরত নেওয়া যায় না।',
                'এই ডেমো সাইটে আসল বুকিং, অর্ডার বা পেমেন্ট সম্পন্ন হয় না।',
            ],
            sections: [
                {
                    id: 'agreement',
                    title: 'আমাদের ওয়েবসাইট ব্যবহার',
                    paragraphs: [
                        'এই শর্তাবলী Carvice Auto Care Studio-র ওয়েবসাইট এবং আমাদের সেবা ব্যবহারের ক্ষেত্রে প্রযোজ্য—যার মধ্যে রয়েছে সার্ভিস বুকিং, স্পেয়ার পার্টস শপ, হোম ডেলিভারি, ওয়ার্কশপ ফিটিং ও সার্ভিস ট্র্যাকিং।',
                        'সাইট ব্রাউজ করা, বুকিং দেওয়া, অর্ডার করা বা আমাদের সাথে যোগাযোগ করার মাধ্যমে আপনি এই শর্তাবলীতে সম্মত হচ্ছেন। সম্মত না হলে অনুগ্রহ করে ওয়েবসাইট ব্যবহার করবেন না। কোনো নির্দিষ্ট কাজ বা অর্ডারের জন্য আলাদাভাবে লিখিতভাবে যা সম্মত হয়, তা এই শর্তাবলীর পাশাপাশি প্রযোজ্য হবে।',
                    ],
                },
                {
                    id: 'services-bookings',
                    title: 'সার্ভিস বুকিং ও এস্টিমেট',
                    bullets: [
                        'আমাদের টিম বুকিং গ্রহণ করে আপনার সাথে সময় নিশ্চিত করার আগ পর্যন্ত অনুরোধটি চূড়ান্ত বুকিং নয়। সময় নির্ভর করে স্লট ও ওয়ার্কশপের ব্যস্ততার ওপর।',
                        'সার্ভিস প্যাকেজে প্রদর্শিত দাম নির্দিষ্ট গাড়ির ধরনের জন্য শুরুর একটি আনুমানিক হিসাব। গাড়ি ইন্সপেকশনের পর আমরা লিখিত এস্টিমেট দেব এবং অতিরিক্ত যেকোনো কাজ শুরুর আগে আপনার অনুমোদন নেব।',
                        'ইন্সপেকশনে নিরাপত্তার জন্য জরুরি কিছু ধরা পড়লে আমরা অতিরিক্ত কাজের পরামর্শ দিতে পারি। আপনার অনুমোদন ছাড়া কোনো অতিরিক্ত কাজ করা হয় না বা তার জন্য চার্জ নেওয়া হয় না।',
                        'কাজ শেষ হওয়ার সময় একটি আনুমানিক হিসাব—পার্টসের সরবরাহে বিলম্ব, অনুমোদিত অতিরিক্ত কাজ বা আবহাওয়া ও যানজটের কারণে তা বদলে যেতে পারে।',
                    ],
                },
                {
                    id: 'shop-orders',
                    title: 'শপের পার্টস, দাম ও স্টক',
                    bullets: [
                        'শপের সব দাম বাংলাদেশি টাকায় (৳) দেখানো হয় এবং প্রোডাক্ট পেজে উল্লেখ থাকলে তাতে VAT অন্তর্ভুক্ত। অর্ডার নিশ্চিত হওয়ার আগে দাম পরিবর্তন হতে পারে।',
                        'প্রোডাক্টের ছবি ও ইলাস্ট্রেশন শুধু পণ্য চেনার জন্য; ব্র্যান্ড, ব্যাচ বা সরবরাহকারী অনুযায়ী প্যাকেজিং, লেবেল বা পার্ট নম্বর ভিন্ন হতে পারে।',
                        'ওয়েবসাইটে দেওয়া অর্ডার একটি অনুরোধ। স্টক, চূড়ান্ত মূল্য, ডেলিভারি বা ফিটিং ও পেমেন্ট নিয়ে নিশ্চিত করতে আমাদের টিম আপনার সাথে যোগাযোগ করবে।',
                        'আমরা শুধু অনুমোদিত সূত্র থেকে আসা জেনুইন পার্টস ও অ্যাক্সেসরিজ সরবরাহ করি। কোনো পার্টস জোগান দিতে না পারলে আমরা উপযুক্ত বিকল্প বা তার জন্য দেওয়া সম্পূর্ণ টাকা ফেরতের প্রস্তাব দেব।',
                    ],
                },
                {
                    id: 'fulfilment',
                    title: 'হোম ডেলিভারি ও ওয়ার্কশপ ফিটিং',
                    bullets: [
                        'হোম ডেলিভারির চার্জ ও সময় আপনার অবস্থান অনুযায়ী নির্ভর করে এবং প্রোডাক্ট বা চেকআউটের ধাপে দেখানো হয়। প্রযোজ্য ক্ষেত্রে ফ্রি ডেলিভারির সীমা অন্য কোনো চার্জের আগের সাবটোটালের ওপর হিসাব হয়।',
                        'ওয়ার্কশপ ফিটিং মানে বুক করা সময়ে আপনি গাড়ি নিয়ে আমাদের ধানমন্ডির সার্ভিস সেন্টারে আসবেন। ফিটিং চার্জ পার্টসের দাম থেকে আলাদা এবং প্রতিটি প্রোডাক্টে তা দেখানো থাকে।',
                        'আসার সময় বুকিংয়ের নিশ্চিতকরণ বা জব কার্ড এবং যোগাযোগের নম্বর সাথে রাখুন। ওয়ার্কশপ ব্যস্ত থাকলে দেরিতে এলে নতুন সময় নিতে হতে পারে।',
                        'ফিটিংয়ের সময় নির্দিষ্ট পার্টসের জন্য আনুমানিক। ফিটিং করার সময় অতিরিক্ত কাজের প্রয়োজন দেখা দিলে তা আলাদাভাবে আপনার অনুমোদনের জন্য জানানো হবে।',
                    ],
                },
                {
                    id: 'fitment',
                    title: 'ফিটমেন্ট ও কম্প্যাটিবিলিটি',
                    paragraphs: [
                        'এই ওয়েবসাইটে স্বয়ংক্রিয় গাড়ি কম্প্যাটিবিলিটি চেকার নেই। সঠিক পার্টস বেছে নিতে প্রোডাক্ট পেজে ফিটমেন্টের নির্দেশনা ও পার্ট নম্বর দেওয়া থাকে, তবে একই মডেলের উৎপাদন বছর ও ভ্যারিয়েন্ট আলাদা হতে পারে।',
                        'পার্টসটি আপনার গাড়িতে ফিট হবে কিনা নিশ্চিত না হলে অর্ডারের আগে গাড়ির ব্র্যান্ড, মডেল, উৎপাদন বছর ও রেজিস্ট্রেশন নম্বর দিয়ে আমাদের জানান। আমাদের টিম ফিটমেন্ট নিশ্চিত করবে বা সঠিক পার্টসের পরামর্শ দেবে।',
                    ],
                    note: {
                        title: 'একটু সময় দিলেই ভুল কমে',
                        text: 'ভুল পার্টস অর্ডার করে ফেরত দিতে গেলে সময় নষ্ট হয়। অর্ডারের আগে একটি কল বা হোয়াটসঅ্যাপ বার্তা দুটো পক্ষেরই সময় বাঁচায়।',
                    },
                },
                {
                    id: 'warranty-returns',
                    title: 'ওয়ারেন্টি, রিটার্ন ও রিফান্ড',
                    bullets: [
                        'সব পার্টসে প্রস্তুতকারক বা সরবরাহকারীর ওয়ারেন্টি থাকে উৎপাদন ত্রুটির বিরুদ্ধে। ব্র্যান্ড ও পণ্য অনুযায়ী ওয়ারেন্টির মেয়াদ আলাদা এবং তা প্রোডাক্ট পেজ বা ইনভয়েসে উল্লেখ থাকে।',
                        'স্বাভাবিক ক্ষয়, কনজিউমেবল, দুর্ঘটনার ক্ষতি, অন্য কোথাও ভুলভাবে ফিট করা, অসতর্ক ব্যবহার বা ভুল গাড়িতে পার্টস ব্যবহারের ফলে হওয়া সমস্যা ওয়ারেন্টির আওতায় পড়ে না।',
                        'ব্যবহার না করা, আসল প্যাকেজিংয়ে থাকা পণ্য ইনভয়েস বা SKU সহ ডেলিভারি বা সংগ্রহের ৭ দিনের মধ্যে ফেরত দেওয়া যায়। তরল (ফ্লুইড), ব্যবহৃত বা গাড়িতে ফিট করা পার্টস এবং বিশেষ অর্ডারে আনা পণ্য ত্রুটিপূর্ণ না হলে ফেরত নেওয়া হয় না।',
                        'পণ্য ভাঙা অবস্থায় পৌঁছালে বা ওয়ারেন্টি মেয়াদের মধ্যে সমস্যা দেখা দিলে অর্ডারের তথ্য ও ছবিসহ আমাদের জানান। পরীক্ষা করে প্রয়োজন অনুযায়ী বদল, মেরামত বা রিফান্ডের ব্যবস্থা করা হবে।',
                    ],
                    note: {
                        title: 'আমাদের ফিটিং কাজের নিশ্চয়তা',
                        text: 'আমাদের টিম যে ফিটিং করে, তার জন্য ৭ দিনের ওয়ার্কম্যানশিপ চেক প্রযোজ্য। ফিটিং নিয়ে কোনো সমস্যা দেখা দিলে ৭ দিনের মধ্যে জানালে আমরা গাড়ি পরীক্ষা করে দেখব।',
                    },
                },
                {
                    id: 'cancellations',
                    title: 'বাতিল ও সময় পরিবর্তন',
                    bullets: [
                        'ফোন বা মেসেজের মাধ্যমে সার্ভিস বুকিং বা ফিটিং স্লট বাতিল বা সময় পরিবর্তন করতে পারবেন। অন্য গাড়ি যেন সেই সময় পায়, সেজন্য যতটা সম্ভব আগে জানান।',
                        'আমাদের দিক থেকে বাতিল বা সময় পরিবর্তন করতে হলে যত দ্রুত সম্ভব আপনাকে জানিয়ে পরবর্তী উপলব্ধ সময়ের প্রস্তাব দেওয়া হবে।',
                        'ডেলিভারি বা ফিটিং শুরুর আগে বাতিল করলে কোনো খরচ নেই। শুধু আপনার জন্য বিশেষভাবে অর্ডার করা পার্টস হলে সরবরাহকারীর রিস্টকিং খরচ থাকতে পারে—কোনো চার্জ করার আগে তা স্পষ্টভাবে জানানো হবে।',
                    ],
                },
                {
                    id: 'payments',
                    title: 'পেমেন্ট',
                    paragraphs: [
                        'কাজ শুরুর বা অর্ডার পাঠানোর আগে দাম, চার্জ ও প্রযোজ্য VAT আমাদের টিম নিশ্চিত করে জানাবে। সার্ভিস সেন্টারে অথবা অর্ডার নিশ্চিত করার সময় আমাদের জানানো পদ্ধতিতেই পেমেন্ট করতে হবে।',
                        'এই ওয়েবসাইটে বর্তমানে অনলাইন পেমেন্ট প্রক্রিয়া করা হয় না এবং কার্ড, ওয়ালেট বা ব্যাংক অ্যাকাউন্টের তথ্য নেওয়া হয় না। শুধু Carvice-এর নিশ্চিত করা মাধ্যমেই টাকা পাঠান—কোনো অযাচাইকৃত নম্বরে টাকা পাঠাবেন না।',
                        'আপনার নিশ্চিতকরণ ছাড়া কোনো অতিরিক্ত কাজ বা পেমেন্টসহ কোনো পার্টস ফিট করা হয় না।',
                    ],
                },
                {
                    id: 'demo-site',
                    title: 'ডেমো ওয়েবসাইট সম্পর্কে নোটিশ',
                    paragraphs: [
                        'এই ওয়েবসাইটটি বর্তমানে একটি ডেমো সংস্করণ। বুকিং, যোগাযোগ, ট্র্যাকিং, সাইন-ইন ও রেজিস্ট্রেশন ফর্ম দেখায় যে সম্পূর্ণ পোর্টালটি কীভাবে কাজ করবে; কিন্তু এগুলো আসল বুকিং, অ্যাকাউন্ট, অর্ডার বা পেমেন্ট তৈরি করে না।',
                        'প্রোডাক্ট তালিকা, দাম, রিভিউ, স্টকের পরিমাণ ও ডেমো ছবিগুলো শুধু উদাহরণ হিসেবে দেওয়া এবং আজকের প্রকৃত স্টকের সাথে মিল না-ও থাকতে পারে। আসল অর্ডার বা সার্ভিস বুক করতে সরাসরি আমাদের টিমকে কল বা হোয়াটসঅ্যাপ করুন।',
                    ],
                    note: {
                        title: 'সত্যিকার বুকিং করতে চান?',
                        text: '+৮৮০ ১৭১২-৩৪৫৬৭৮ নম্বরে কল করুন বা হোয়াটসঅ্যাপে মেসেজ দিন—আমাদের টিম সরাসরি আপনাকে সাহায্য করবে।',
                    },
                },
                {
                    id: 'acceptable-use',
                    title: 'গ্রহণযোগ্য ব্যবহার ও মেধাস্বত্ব',
                    bullets: [
                        'ওয়েবসাইট শুধু বৈধ ব্যক্তিগত বা পেশাগত কাজে আমাদের সেবার সাথে সম্পর্কিত উদ্দেশ্যে ব্যবহার করুন। সাইটের স্বাভাবিক কার্যক্রম ব্যাহত করা, অননুমোদিত প্রবেশের চেষ্টা, তথ্য সংগ্রহ (স্ক্র্যাপিং) বা ফর্মের অপব্যবহার করবেন না।',
                        'Carvice-এর নাম, লোগো, পাতার ডিজাইন, ইলাস্ট্রেশন, লেখা ও ছবি Carvice বা তার অনুমোদনকারীদের সম্পত্তি। লিখিত অনুমতি ছাড়া এগুলো কপি বা পুনর্ব্যবহার করা যাবে না।',
                        'বিভিন্ন গাড়ি ব্র্যান্ডের নাম, পার্ট নম্বর ও প্রস্তুতকারকের চিহ্ন তাদের নিজ নিজ মালিকের; এগুলো শুধু পণ্য বর্ণনার জন্য ব্যবহৃত হয়।',
                    ],
                },
                {
                    id: 'liability',
                    title: 'দায়বদ্ধতা',
                    paragraphs: [
                        'আমরা ওয়েবসাইটের তথ্য নির্ভুল ও সেবা সচল রাখতে যত্নসহকারে কাজ করি, তবে এটি “যেমন আছে তেমন” দেওয়া হয় এবং সবসময় নিরবচ্ছিন্ন বা ত্রুটিমুক্ত থাকবে বলে নিশ্চয়তা দেওয়া যায় না। পণ্যের তথ্য, স্টক ও সময় পরিবর্তন হতে পারে।',
                        'আইন যতটা অনুমোদন করে, ওয়েবসাইট ব্যবহার থেকে উদ্ভূত পরোক্ষ বা আনুষঙ্গিক ক্ষতির জন্য Carvice দায়ী থাকবে না। তবে প্রযোজ্য ভোক্তা সুরক্ষা আইনে আপনার যে অধিকার রয়েছে, এই শর্তাবলী তার কোনোটিই সীমিত বা বাতিল করে না।',
                    ],
                },
                {
                    id: 'changes-law',
                    title: 'প্রযোজ্য আইন ও শর্তের পরিবর্তন',
                    paragraphs: [
                        'এই শর্তাবলী বাংলাদেশের আইন অনুযায়ী পরিচালিত এবং আইনি বিরোধ ঢাকার আদালতের এখতিয়ারে থাকবে। এই শর্তের কোনো অংশ প্রয়োগযোগ্য না হলে বাকি অংশগুলো বহাল থাকবে।',
                        'আমরা সময়ে সময়ে এই শর্তাবলী হালনাগাদ করতে পারি। সর্বশেষ সংস্করণ “সর্বশেষ হালনাগাদ” তারিখসহ সবসময় এই পাতায় প্রকাশিত থাকে।',
                    ],
                },
            ],
            contactTitle: 'শর্তাবলী নিয়ে প্রশ্ন আছে?',
            contactText:
                'বুকিং, ওয়ারেন্টি দাবি বা অর্ডার নিয়ে সাহায্য দরকার? আমাদের টিম ধাপে ধাপে আপনাকে সহায়তা করবে।',
            contactCta: 'যোগাযোগ করুন',
            callCta: 'কল করুন',
        },
    },
    en: {
        breadcrumbAria: 'Breadcrumb',
        sideHelpText:
            'If anything is unclear or you have a question about your information, our team is happy to help.',
        sideHelpCta: 'Contact us',
        otherLabel: 'Also read',
        privacy: {
            metaTitle: 'Privacy Policy',
            metaDescription:
                'How Carvice collects, uses, shares and protects your personal information across service bookings, shop orders, tracking and our website.',
            eyebrow: 'Legal · Privacy',
            title: 'Privacy Policy',
            description:
                'How Carvice collects, uses, shares and protects your personal information — in plain language.',
            updatedIso: UPDATED_ISO,
            tocLabel: 'On this page',
            updatedLabel: 'Last updated',
            contactEyebrow: 'Here to help',
            summaryTitle: 'The short version',
            summaryPoints: [
                'We collect only what we need to service your car, fulfil orders and deliver them.',
                'We never sell or rent your personal information.',
                'On this demo site, your cart and wishlist stay in your browser and form entries are not saved.',
            ],
            sections: [
                {
                    id: 'scope',
                    title: 'Scope of this policy',
                    paragraphs: [
                        'Carvice Auto Care Studio (“Carvice”, “we”, “us”) operates this website, including online service booking, the spare parts shop, live service tracking and the client portal. This Privacy Policy explains how we handle personal information when you use these services or visit our workshop at House 27, Road 11, Dhanmondi, Dhaka 1209.',
                        'By using our website or sharing information with us, you agree to the practices described here. If you do not agree, please do not use the site or share personal information with us.',
                    ],
                },
                {
                    id: 'information-we-collect',
                    title: 'Information we collect',
                    paragraphs: [
                        'We only ask for what we need to respond to you and deliver car care services. Depending on how you interact with us, this may include:',
                    ],
                    bullets: [
                        'Contact details — your name, mobile number, email address and, for home delivery, your address.',
                        'Vehicle details — make, model, year, registration number and mileage, so we can recommend the right service or part.',
                        'Service and order details — bookings, job notes, inspection findings, estimates, parts ordered, fitting preferences and payment status.',
                        'Messages and support requests — whatever you send us through contact forms, WhatsApp, phone or email.',
                        'Technical data — basic information such as browser type, device type and pages visited, used to keep the site reliable and secure.',
                    ],
                    note: {
                        title: 'Please don’t send sensitive information',
                        text: 'Never send passwords, card PINs or national ID numbers through the website or WhatsApp. Use only payment methods confirmed by our team.',
                    },
                },
                {
                    id: 'how-we-use',
                    title: 'How we use your information',
                    paragraphs: [
                        'We use personal information to run our workshop and keep you informed. Specifically, we use it to:',
                    ],
                    bullets: [
                        'Confirm and manage service bookings, appointments and workshop fitting.',
                        'Prepare estimates, request your approval before extra work, and keep a record of the work carried out.',
                        'Process and deliver shop orders, arrange fitting or home delivery, and handle returns or warranty claims.',
                        'Send service updates, reminders and replies to your questions by phone, SMS, email or WhatsApp.',
                        'Improve our services, website and product range, and meet accounting, tax and legal obligations.',
                    ],
                    note: {
                        title: 'We never sell your data',
                        text: 'We do not sell, rent or trade your personal information to anyone, for any reason.',
                    },
                },
                {
                    id: 'sharing',
                    title: 'When we share information',
                    paragraphs: [
                        'We share personal information only when it is necessary and only with parties who need it to support you:',
                    ],
                    bullets: [
                        'Our own technicians and service advisors, who need your details to work on your vehicle and keep you updated.',
                        'Delivery and courier partners, so your orders reach the address you provide.',
                        'Payment and banking providers, once online or card payments are enabled, to process transactions securely.',
                        'Professional advisers and service providers — such as hosting, messaging or IT support — who help us run the business.',
                        'Government authorities or courts, where the law requires us to disclose information.',
                    ],
                    note: {
                        title: 'Limited use',
                        text: 'Each party receives only the information needed for its task and is not allowed to use it for its own marketing.',
                    },
                },
                {
                    id: 'retention-security',
                    title: 'How long we keep it and how we protect it',
                    paragraphs: [
                        'We keep service records for as long as your vehicle is serviced with us and for a reasonable period afterwards, so we can honour warranties and keep an accurate service history. Order and invoice records are kept as long as tax and accounting rules require, and marketing preferences are kept until you change them.',
                        'Access to personal information is limited to staff who need it. We use secure accounts and keep paper job cards in a controlled area. No method of transmission or storage is completely secure, so please avoid sending sensitive information through unencrypted channels.',
                    ],
                },
                {
                    id: 'your-rights',
                    title: 'Your rights and choices',
                    paragraphs: [
                        'You remain in control of your personal information. You can ask us to:',
                    ],
                    bullets: [
                        'Tell you what personal information we hold about you and give you a copy.',
                        'Correct information that is wrong or incomplete.',
                        'Delete information we no longer need, unless we must keep it for legal or warranty reasons.',
                        'Stop sending you marketing messages at any time — just tell us or reply “STOP”.',
                        'Withdraw consent where that is our basis for processing, without affecting work already carried out.',
                    ],
                    note: {
                        title: 'How to make a request',
                        text: 'Contact us using the details below. To protect your privacy, we may need to verify your identity before acting on a request.',
                    },
                },
                {
                    id: 'cookies-storage',
                    title: 'Cookies and browser storage',
                    paragraphs: [
                        'We keep cookies to a minimum. Your language choice is stored in a cookie so the site opens in the language you prefer next time.',
                        'Your shopping cart and wishlist are saved in your own browser’s local storage so they are still there when you return. They stay on your device and can be cleared at any time from your browser settings.',
                        'We do not run advertising trackers or sell browsing data. If we add analytics in future, we will update this policy and, where required, ask for your consent.',
                    ],
                },
                {
                    id: 'demo-site',
                    title: 'About this demo website',
                    paragraphs: [
                        'The current version of this website is a demonstration build. Booking, contact, service tracking, sign-in and registration forms do not create real accounts or send and save your details to a database.',
                        'Anything you type into a demo form stays in your browser for the length of your visit and is not used to contact you. Cart and wishlist data stays in your browser as described above.',
                    ],
                    note: {
                        title: 'When live services launch',
                        text: 'When real bookings and accounts go live, this policy will apply to that information too, and we will update the “last updated” date above.',
                    },
                },
                {
                    id: 'third-parties',
                    title: 'Third-party links and services',
                    paragraphs: [
                        'Our website links to third-party services such as Google Maps, WhatsApp, Facebook, Instagram and YouTube. When you open those links, the third party’s own privacy policy applies.',
                        'We do not control how those platforms handle your data, so we encourage you to read their policies before sharing information there.',
                    ],
                },
                {
                    id: 'changes',
                    title: 'Changes to this policy',
                    paragraphs: [
                        'We may update this policy as our services or the law change. The latest version is always posted on this page with its “last updated” date. If a change is significant, we will tell you by phone, email or a notice on the website before it takes effect.',
                    ],
                },
            ],
            contactTitle: 'Questions about your privacy?',
            contactText:
                'Ask us anything about how your information is collected, used or protected — or request a copy, correction or deletion.',
            contactCta: 'Contact us',
            callCta: 'Call us',
        },
        terms: {
            metaTitle: 'Terms & Conditions',
            metaDescription:
                'Terms for Carvice service bookings, shop orders, home delivery, workshop fitting, warranty, returns and use of our website.',
            eyebrow: 'Legal · Terms',
            title: 'Terms & Conditions',
            description:
                'The ground rules for service bookings, shop orders, delivery, workshop fitting and using our website.',
            updatedIso: UPDATED_ISO,
            tocLabel: 'On this page',
            updatedLabel: 'Last updated',
            contactEyebrow: 'Here to help',
            summaryTitle: 'The short version',
            summaryPoints: [
                'A booking or order is confirmed only after our team accepts it and contacts you.',
                'We always share an estimate and get your approval before extra work begins.',
                'Genuine parts carry the manufacturer’s warranty; used, fitted or special-order items can’t be returned.',
                'This demo site does not process real bookings, orders or payments.',
            ],
            sections: [
                {
                    id: 'agreement',
                    title: 'Using our website',
                    paragraphs: [
                        'These Terms & Conditions govern your use of the Carvice Auto Care Studio website and our services, including service bookings, the spare parts shop, home delivery, workshop fitting and service tracking.',
                        'By browsing the site, making a booking, placing an order or contacting us, you agree to these terms. If you do not agree, please do not use the website. Anything agreed separately in writing for a specific job or order applies alongside these terms.',
                    ],
                },
                {
                    id: 'services-bookings',
                    title: 'Service bookings and estimates',
                    bullets: [
                        'A booking request is not confirmed until our team accepts it and agrees a slot with you. Slots depend on availability and workshop capacity.',
                        'The price shown for a service package is a starting estimate for the listed vehicle type. After inspecting your car, we share a written estimate and ask for your approval before any extra work begins.',
                        'If an inspection reveals an urgent safety issue, we may recommend additional work. Nothing extra is carried out or charged without your approval.',
                        'Completion times are estimates and may change if parts are delayed, additional work is approved, or weather and traffic affect delivery.',
                    ],
                },
                {
                    id: 'shop-orders',
                    title: 'Shop parts, prices and availability',
                    bullets: [
                        'All shop prices are shown in Bangladeshi Taka (৳) and include VAT where the product page says so. Prices may change before an order is confirmed.',
                        'Product images and illustrations are for identification. Packaging, labels or part numbers may differ between brands, batches or suppliers.',
                        'An order placed through the website is a request. Our team will contact you to confirm stock, the final price, delivery or fitting, and payment.',
                        'We supply only genuine parts and accessories from authorised sources. If a part cannot be supplied, we will offer a suitable alternative or a full refund of any amount paid for it.',
                    ],
                },
                {
                    id: 'fulfilment',
                    title: 'Home delivery and workshop fitting',
                    bullets: [
                        'Home delivery charges and timings depend on your location and are shown on the product or at checkout. Free-delivery thresholds, where offered, apply to the order subtotal before other charges.',
                        'Workshop fitting means bringing your car to our Dhanmondi service center at a booked time. Fitting charges are separate from the part price and are shown for each product.',
                        'Please bring your booking confirmation or job card and contact number when you arrive. Late arrivals may need to be rescheduled if the workshop is busy.',
                        'Fitting times are estimates for the specific part. If extra work is needed during fitting, it is quoted separately for your approval.',
                    ],
                },
                {
                    id: 'fitment',
                    title: 'Fitment and compatibility',
                    paragraphs: [
                        'This website does not include an automated vehicle compatibility checker. Product pages give fitment guidance and part numbers to help you choose, but model years and variants can differ.',
                        'If you are unsure whether a part fits your car, contact us with the make, model, year and registration number before ordering. Our team will confirm fitment or suggest the correct part.',
                    ],
                    note: {
                        title: 'A quick message saves time',
                        text: 'Ordering the wrong part and returning it takes time. A call or WhatsApp message before you order usually saves both sides a trip.',
                    },
                },
                {
                    id: 'warranty-returns',
                    title: 'Warranty, returns and refunds',
                    bullets: [
                        'All parts carry the manufacturer’s or supplier’s warranty against manufacturing defects. Warranty periods vary by brand and product and are shown on the product page or invoice.',
                        'The warranty does not cover normal wear and tear, consumables, accident damage, incorrect fitting by someone else, misuse, or a part fitted to the wrong vehicle.',
                        'Unused items in their original packaging can be returned within 7 days of delivery or pickup with the invoice or SKU. Fluids, used or fitted parts, and special-order items are non-refundable unless defective.',
                        'If a product arrives damaged or fails within its warranty period, contact us with your order details and photos. We will arrange inspection, replacement, repair or refund as appropriate.',
                    ],
                    note: {
                        title: 'Our fitting workmanship',
                        text: 'Fitting carried out by our team is covered by a 7-day workmanship check. If you notice an issue with how a part was fitted, tell us within 7 days and we will inspect it.',
                    },
                },
                {
                    id: 'cancellations',
                    title: 'Cancellations and rescheduling',
                    bullets: [
                        'You can cancel or reschedule a service booking or fitting slot by calling or messaging us. Please give as much notice as possible so another car can use the slot.',
                        'If we need to cancel or reschedule, we will tell you as soon as possible and offer the next available slot.',
                        'There is no charge for cancelling before dispatch or fitting begins. If a part was specially ordered for you, supplier restocking costs may apply — we will explain these clearly before charging anything.',
                    ],
                },
                {
                    id: 'payments',
                    title: 'Payments',
                    paragraphs: [
                        'Prices, charges and any applicable VAT are confirmed by our team before work begins or an order is dispatched. Please pay using the methods we confirm at the service center or during order confirmation.',
                        'This website currently does not process online payments or collect card, wallet or bank account details. Only pay through methods confirmed by Carvice — never send money to an unverified number.',
                        'No extra work or paid part is fitted without your confirmation.',
                    ],
                },
                {
                    id: 'demo-site',
                    title: 'Demo website notice',
                    paragraphs: [
                        'This website is currently a demonstration build. Booking, contact, tracking, sign-in and registration forms show how the finished portal will work, but they do not create real bookings, accounts, orders or payments.',
                        'Product listings, prices, reviews, stock levels and demo illustrations are examples only and may not reflect today’s availability. To place a real order or book a service, call or WhatsApp our team directly.',
                    ],
                    note: {
                        title: 'Ready to book for real?',
                        text: 'Call +880 1712-345678 or send us a WhatsApp message — our team will help you directly.',
                    },
                },
                {
                    id: 'acceptable-use',
                    title: 'Acceptable use and intellectual property',
                    bullets: [
                        'Use the website only for lawful personal or business purposes connected with our services. Do not disrupt it, attempt unauthorised access, scrape content or misuse the forms.',
                        'The Carvice name, logo, page design, illustrations, text and images on this site belong to Carvice or its licensors. You may not copy or reuse them without written permission.',
                        'Vehicle brand names, part numbers and manufacturer marks belong to their respective owners and are used only to describe products.',
                    ],
                },
                {
                    id: 'liability',
                    title: 'Liability',
                    paragraphs: [
                        'We work carefully to keep the website accurate and available, but it is provided “as is” and we cannot promise it will always be uninterrupted or free of errors. Product information, stock and timings may change.',
                        'To the extent permitted by law, Carvice is not liable for indirect or consequential losses arising from use of the website. Nothing in these terms limits or excludes your rights under applicable consumer protection law.',
                    ],
                },
                {
                    id: 'changes-law',
                    title: 'Governing law and changes',
                    paragraphs: [
                        'These terms are governed by the laws of Bangladesh, and legal disputes are subject to the courts of Dhaka. If any part of these terms is found unenforceable, the remaining parts still apply.',
                        'We may update these terms from time to time. The latest version is always posted on this page with its “last updated” date.',
                    ],
                },
            ],
            contactTitle: 'Questions about these terms?',
            contactText:
                'Need help with a booking, warranty claim or an order? Our team will walk you through it step by step.',
            contactCta: 'Contact us',
            callCta: 'Call us',
        },
    },
};
