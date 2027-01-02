import type { Lang } from '@/lib/i18n';

export type ClientSection =
    | 'dashboard'
    | 'bookings'
    | 'vehicles'
    | 'services'
    | 'profile'
    | 'book';

export type ClientCopy = {
    common: {
        portalEyebrow: string;
        navAria: string;
        openMenu: string;
        closeMenu: string;
        backToWebsite: string;
        languageLabel: string;
        nav: {
            dashboard: string;
            bookings: string;
            vehicles: string;
            services: string;
            profile: string;
        };
        signedInAs: string;
        signOut: string;
        bookService: string;
        bookAgain: string;
        viewDetails: string;
        viewAll: string;
        backToDashboard: string;
        prev: string;
        next: string;
        pageOf: string;
        fallbackService: string;
        notProvided: string;
    };
    sections: Record<ClientSection, { title: string; description: string }>;
    approvals: {
        pendingEyebrow: string;
        pendingTitle: string;
        pendingText: string;
        additionalCost: string;
        itemsTitle: string;
        itemsCount: string;
        noteLabel: string;
        approve: string;
        approving: string;
        reject: string;
        rejecting: string;
        confirmReject: string;
        cancel: string;
        rejectReasonLabel: string;
        rejectReasonPlaceholder: string;
        optional: string;
        approvedBanner: string;
        rejectedBanner: string;
        errorFallback: string;
        historyTitle: string;
        decidedAt: string;
        reasonLabel: string;
        viaStaff: string;
        reviewCta: string;
        statuses: Record<string, string>;
    };
    dashboard: {
        metaTitle: string;
        greeting: string;
        greetingText: string;
        stats: {
            bookings: string;
            upcoming: string;
            active: string;
            completed: string;
        };
        quick: {
            eyebrow: string;
            title: string;
            bookTitle: string;
            bookText: string;
            rebookTitle: string;
            rebookText: string;
            rebookEmpty: string;
            historyTitle: string;
            historyText: string;
            profileTitle: string;
            profileText: string;
        };
        activeJob: {
            eyebrow: string;
            title: string;
            emptyTitle: string;
            emptyText: string;
            eta: string;
            service: string;
            booking: string;
            updated: string;
        };
        upcoming: {
            eyebrow: string;
            title: string;
            emptyTitle: string;
            emptyText: string;
            reference: string;
            service: string;
            date: string;
            slot: string;
        };
        recent: {
            eyebrow: string;
            title: string;
            empty: string;
            jobCard: string;
            service: string;
            status: string;
            updated: string;
        };
    };
    bookings: {
        metaTitle: string;
        eyebrow: string;
        title: string;
        description: string;
        emptyTitle: string;
        emptyText: string;
        reference: string;
        service: string;
        vehicle: string;
        schedule: string;
        status: string;
        jobCard: string;
        totalCost: string;
        statuses: Record<string, string>;
        created: string;
        new: {
            metaTitle: string;
            detailsEyebrow: string;
            detailsTitle: string;
            detailsNote: string;
            emailLabel: string;
            emailHint: string;
            vehicleSelectLabel: string;
            vehicleSelectPlaceholder: string;
            vehicleSelectHint: string;
            vehicleSelectEmpty: string;
            manageVehicles: string;
            serviceEyebrow: string;
            serviceTitle: string;
            servicesHint: string;
            incompatibleService: string;
            submit: string;
            submitting: string;
            cancel: string;
            fixErrors: string;
            summaryEyebrow: string;
            summaryTitle: string;
            contactNote: string;
        };
        details: {
            metaTitle: string;
            back: string;
            eyebrow: string;
            title: string;
            bookedOn: string;
            summaryTitle: string;
            service: string;
            vehicle: string;
            vehicleType: string;
            date: string;
            slot: string;
            status: string;
            reference: string;
            contactTitle: string;
            name: string;
            phone: string;
            email: string;
            notes: string;
            noNotes: string;
            jobCardTitle: string;
            jobCardText: string;
            jobCardEmpty: string;
            openJobCard: string;
            trackTitle: string;
            trackText: string;
            openTracking: string;
            rebookTitle: string;
            rebookText: string;
            rebookCta: string;
        };
    };
    vehicles: {
        metaTitle: string;
        addButton: string;
        editButton: string;
        deleteButton: string;
        formAddTitle: string;
        formEditTitle: string;
        formText: string;
        registrationLabel: string;
        registrationPlaceholder: string;
        registrationHint: string;
        carLabel: string;
        carPlaceholder: string;
        typeLabel: string;
        save: string;
        saving: string;
        update: string;
        updating: string;
        cancel: string;
        emptyTitle: string;
        emptyText: string;
        deleteConfirm: string;
        deleteConfirmButton: string;
        keepButton: string;
        created: string;
        updated: string;
        deleted: string;
        countLabel: string;
        vehicleTypes: Record<string, string>;
        errors: {
            registration: string;
            registrationTaken: string;
            car: string;
            vehicleType: string;
        };
    };
    services: {
        metaTitle: string;
        eyebrow: string;
        title: string;
        description: string;
        emptyTitle: string;
        emptyText: string;
        jobCard: string;
        service: string;
        vehicle: string;
        booking: string;
        updated: string;
        total: string;
        details: {
            metaTitle: string;
            back: string;
            eyebrow: string;
            title: string;
            lastUpdated: string;
            workTitle: string;
            workEmpty: string;
            serviceHeader: string;
            priceHeader: string;
            total: string;
            tasksTitle: string;
            tasksNote: string;
            tasksEmpty: string;
            bookingTitle: string;
            bookingReference: string;
            service: string;
            viewBooking: string;
            trackTitle: string;
            trackText: string;
            openTracking: string;
            rebookTitle: string;
            rebookText: string;
            rebookCta: string;
        };
    };
    profile: {
        metaTitle: string;
        details: {
            eyebrow: string;
            title: string;
            text: string;
            name: string;
            namePlaceholder: string;
            email: string;
            emailPlaceholder: string;
            phone: string;
            phonePlaceholder: string;
            save: string;
            saving: string;
            updated: string;
            errors: {
                name: string;
                email: string;
                emailTaken: string;
                phone: string;
            };
        };
        security: {
            eyebrow: string;
            title: string;
            text: string;
            current: string;
            currentPlaceholder: string;
            new: string;
            newPlaceholder: string;
            confirm: string;
            confirmPlaceholder: string;
            save: string;
            saving: string;
            updated: string;
            show: string;
            hide: string;
            errors: {
                current: string;
                new: string;
                min: string;
                confirm: string;
                mismatch: string;
            };
        };
        account: {
            eyebrow: string;
            title: string;
            joined: string;
            signedInAs: string;
        };
        delete: {
            eyebrow: string;
            title: string;
            text: string;
            password: string;
            passwordPlaceholder: string;
            confirmLabel: string;
            submit: string;
            submitting: string;
            show: string;
            hide: string;
            errors: {
                password: string;
                confirm: string;
            };
        };
    };
};

export const clientCopy: Record<Lang, ClientCopy> = {
    bn: {
        common: {
            portalEyebrow: 'ক্লায়েন্ট পোর্টাল',
            navAria: 'ক্লায়েন্ট প্যানেল নেভিগেশন',
            openMenu: 'মেনু খুলুন',
            closeMenu: 'মেনু বন্ধ করুন',
            backToWebsite: 'ওয়েবসাইটে ফিরুন',
            languageLabel: 'ভাষা',
            nav: {
                dashboard: 'ওভারভিউ',
                bookings: 'আমার বুকিং',
                vehicles: 'আমার গাড়ি',
                services: 'সার্ভিস হিস্ট্রি',
                profile: 'প্রোফাইল',
            },
            signedInAs: 'সাইন ইন করা আছে',
            signOut: 'সাইন আউট',
            bookService: 'সার্ভিস বুক করুন',
            bookAgain: 'আবার বুক করুন',
            viewDetails: 'বিস্তারিত দেখুন',
            viewAll: 'সব দেখুন',
            backToDashboard: 'ওভারভিউতে ফিরুন',
            prev: 'আগের',
            next: 'পরের',
            pageOf: 'পৃষ্ঠা {current} / {last}',
            fallbackService: 'কার সার্ভিস',
            notProvided: 'দেওয়া হয়নি',
        },
        sections: {
            dashboard: {
                title: 'ওভারভিউ',
                description:
                    'আপনার বুকিং, চলমান সার্ভিসের অবস্থা আর দ্রুত কাজগুলো এক জায়গায় দেখুন।',
            },
            bookings: {
                title: 'আমার বুকিং',
                description:
                    'আপনার অ্যাকাউন্ট থেকে করা সব সার্ভিস বুকিং ও তাদের সর্বশেষ অবস্থা।',
            },
            vehicles: {
                title: 'আমার গাড়ি',
                description:
                    'আপনার অ্যাকাউন্টের সব গাড়ি রেজিস্ট্রেশন নম্বর দিয়ে আলাদা করে রাখুন।',
            },
            services: {
                title: 'সার্ভিস হিস্ট্রি',
                description:
                    'আপনার গাড়ির প্রতিটি সার্ভিস জব কার্ড, টাইমলাইন ও খরচের হিসাব।',
            },
            profile: {
                title: 'প্রোফাইল',
                description: 'আপনার যোগাযোগের তথ্য ও অ্যাকাউন্টের পাসওয়ার্ড হালনাগাদ করুন।',
            },
            book: {
                title: 'সার্ভিস বুক করুন',
                description:
                    'সার্ভিস ও সময় বেছে নিন—আপনার অ্যাকাউন্টের তথ্য আগে থেকেই ভরা আছে।',
            },
        },
        approvals: {
            pendingEyebrow: 'অনুমোদন প্রয়োজন',
            pendingTitle: 'নতুন কাজের অনুমোদন দরকার',
            pendingText:
                'ওয়ার্কশপ আপনার গাড়ির জন্য অতিরিক্ত কাজের অনুমোদন চেয়েছে। কাজ শুরু করার আগে দেখে নিন।',
            additionalCost: 'মোট অতিরিক্ত খরচ',
            itemsTitle: 'অনুরোধ করা কাজ',
            itemsCount: '{count}টি কাজ',
            noteLabel: 'ওয়ার্কশপের নোট',
            approve: 'অনুমোদন দিন',
            approving: 'অনুমোদন দেওয়া হচ্ছে…',
            reject: 'প্রত্যাখ্যান করুন',
            rejecting: 'প্রত্যাখ্যান করা হচ্ছে…',
            confirmReject: 'প্রত্যাখ্যান নিশ্চিত করুন',
            cancel: 'বাতিল',
            rejectReasonLabel: 'প্রত্যাখ্যানের কারণ',
            rejectReasonPlaceholder:
                'কেন এই কাজগুলো এখন করতে চান না, সংক্ষেপে লিখুন…',
            optional: 'ঐচ্ছিক',
            approvedBanner:
                'ধন্যবাদ! অতিরিক্ত কাজগুলো অনুমোদন করা হয়েছে এবং সার্ভিসে যোগ করা হয়েছে।',
            rejectedBanner:
                'আপনি অতিরিক্ত কাজের অনুরোধ প্রত্যাখ্যান করেছেন। কিছুই যোগ করা হয়নি।',
            errorFallback:
                'অনুরোধটি আর পরিবর্তন করা যাচ্ছে না—পেজ রিফ্রেশ করে আবার চেষ্টা করুন।',
            historyTitle: 'অনুমোদনের ইতিহাস',
            decidedAt: 'সিদ্ধান্তের সময়',
            reasonLabel: 'কারণ',
            viaStaff: 'ফোনে অনুমোদিত',
            reviewCta: 'দেখে অনুমোদন দিন',
            statuses: {
                pending: 'অপেক্ষমাণ',
                approved: 'অনুমোদিত',
                rejected: 'প্রত্যাখ্যাত',
                cancelled: 'বাতিল',
            },
        },
        dashboard: {
            metaTitle: 'ওভারভিউ — ক্লায়েন্ট পোর্টাল',
            greeting: 'স্বাগতম, {name}!',
            greetingText:
                'আপনার গাড়ির সার্ভিসের সর্বশেষ খবর আর পরবর্তী কাজগুলো এখান থেকে দেখে নিন।',
            stats: {
                bookings: 'মোট বুকিং',
                upcoming: 'আসন্ন বুকিং',
                active: 'চলমান সার্ভিস',
                completed: 'সম্পন্ন সার্ভিস',
            },
            quick: {
                eyebrow: 'দ্রুত কাজ',
                title: 'এখন কী করতে চান?',
                bookTitle: 'নতুন সার্ভিস বুক করুন',
                bookText: 'পছন্দের সার্ভিস ও সময় বেছে নিয়ে নতুন বুকিং করুন।',
                rebookTitle: 'আগের সার্ভিস আবার নিন',
                rebookText: 'আগের গাড়ি ও সার্ভিস আগে থেকেই ভরা অবস্থায় বুকিং ফর্ম খুলুন।',
                rebookEmpty: 'রি-বুক করার জন্য আগে অন্তত একটি বুকিং থাকতে হবে।',
                historyTitle: 'সার্ভিস হিস্ট্রি দেখুন',
                historyText: 'আগের সব জব কার্ড, কাজের ধাপ ও মোট খরচ দেখুন।',
                profileTitle: 'প্রোফাইল হালনাগাদ করুন',
                profileText: 'নাম, ফোন, ইমেইল বা পাসওয়ার্ড বদলান।',
            },
            activeJob: {
                eyebrow: 'লাইভ সার্ভিস',
                title: 'চলমান সার্ভিসের অবস্থা',
                emptyTitle: 'এখন কোনো চলমান সার্ভিস নেই',
                emptyText:
                    'গাড়ি ওয়ার্কশপে এলে বা নতুন বুকিং করলে এখানে লাইভ অবস্থা দেখা যাবে।',
                eta: 'সম্ভাব্য সম্পন্ন হওয়ার সময়',
                service: 'সার্ভিস',
                booking: 'বুকিং রেফারেন্স',
                updated: 'সর্বশেষ হালনাগাদ',
            },
            upcoming: {
                eyebrow: 'পরবর্তী সময়সূচি',
                title: 'আসন্ন বুকিং',
                emptyTitle: 'কোনো আসন্ন বুকিং নেই',
                emptyText: 'নতুন সার্ভিসের জন্য এখনই একটি সময় বেছে নিতে পারেন।',
                reference: 'রেফারেন্স',
                service: 'সার্ভিস',
                date: 'তারিখ',
                slot: 'সময়',
            },
            recent: {
                eyebrow: 'সাম্প্রতিক কাজ',
                title: 'সাম্প্রতিক সার্ভিস',
                empty: 'এখনো কোনো সার্ভিস জব কার্ড তৈরি হয়নি।',
                jobCard: 'জব কার্ড',
                service: 'সার্ভিস',
                status: 'অবস্থা',
                updated: 'হালনাগাদ',
            },
        },
        bookings: {
            metaTitle: 'আমার বুকিং — ক্লায়েন্ট পোর্টাল',
            eyebrow: 'বুকিং',
            title: 'আমার বুকিং',
            description: 'আপনার সব সার্ভিস বুকিংয়ের তালিকা ও অবস্থা।',
            emptyTitle: 'এখনো কোনো বুকিং নেই',
            emptyText:
                'অ্যাকাউন্টে সাইন ইন অবস্থায় করা বুকিংগুলো এখানে দেখা যাবে। প্রথম সার্ভিসের জন্য এখনই বুক করুন।',
            reference: 'রেফারেন্স',
            service: 'সার্ভিস',
            vehicle: 'গাড়ি',
            schedule: 'তারিখ ও সময়',
            status: 'অবস্থা',
            jobCard: 'জব কার্ড',
            totalCost: 'আনুমানিক মোট খরচ',
            statuses: {
                pending: 'অপেক্ষমাণ',
                confirmed: 'নিশ্চিত',
                in_progress: 'চলমান',
                completed: 'সম্পন্ন',
                cancelled: 'বাতিল',
            },
            created:
                'আপনার বুকিং সফলভাবে জমা হয়েছে। আমাদের টিম শীঘ্রই সময় নিশ্চিত করতে যোগাযোগ করবে।',
            new: {
                metaTitle: 'নতুন বুকিং — ক্লায়েন্ট পোর্টাল',
                detailsEyebrow: 'আপনার তথ্য',
                detailsTitle: 'অ্যাকাউন্ট থেকে আগে থেকেই ভরা',
                detailsNote:
                    'নাম ও মোবাইল নম্বর প্রয়োজনে বদলাতে পারেন; ইমেইল আপনার অ্যাকাউন্টের সাথেই যুক্ত থাকবে।',
                emailLabel: 'ইমেইল ঠিকানা',
                emailHint: 'অ্যাকাউন্টের ইমেইল—এখানে পরিবর্তন করা যাবে না।',
                vehicleSelectLabel: 'আমার গাড়ি থেকে নির্বাচন করুন',
                vehicleSelectPlaceholder: 'নিজে লিখুন / গাড়ি নির্বাচন করুন',
                vehicleSelectHint:
                    'সেভ করা গাড়ি নির্বাচন করলে গাড়ির মডেল ও ধরন স্বয়ংক্রিয়ভাবে বসে যাবে।',
                vehicleSelectEmpty:
                    'আপনার এখনো কোনো সেভ করা গাড়ি নেই। চাইলে নিজে লিখতে পারেন, অথবা',
                manageVehicles: 'আমার গাড়ি থেকে যোগ করুন',
                serviceEyebrow: 'সার্ভিস ও সময়',
                serviceTitle: 'কী কী সার্ভিস, কখন?',
                servicesHint:
                    'একাধিক সার্ভিস বেছে নিতে পারবেন—সবগুলো একই বুকিংয়ে যাবে।',
                incompatibleService:
                    'এই সার্ভিসটি বর্তমান নির্বাচনের সাথে একই গাড়ির ধরনে পাওয়া যায় না। অন্য সার্ভিস বাদ দিয়ে আবার চেষ্টা করুন।',
                submit: 'বুকিং নিশ্চিত করুন',
                submitting: 'বুকিং পাঠানো হচ্ছে…',
                cancel: 'বাতিল করুন',
                fixErrors: 'ফর্মে চিহ্নিত তথ্যগুলো ঠিক করে আবার চেষ্টা করুন।',
                summaryEyebrow: 'বুকিং সারসংক্ষেপ',
                summaryTitle: 'নির্বাচিত সার্ভিসগুলো',
                contactNote:
                    'বুকিং পাঠানোর পর আমাদের টিম ফোন করে সময় ও আনুমানিক খরচ নিশ্চিত করবে। কোনো অগ্রিম পেমেন্ট লাগবে না।',
            },
            details: {
                metaTitle: 'বুকিং {reference} — ক্লায়েন্ট পোর্টাল',
                back: 'সব বুকিং',
                eyebrow: 'বুকিং বিবরণ',
                title: 'বুকিং {reference}',
                bookedOn: 'বুক করা হয়েছে',
                summaryTitle: 'সার্ভিস ও গাড়ির তথ্য',
                service: 'সার্ভিসসমূহ',
                vehicle: 'গাড়ি',
                vehicleType: 'গাড়ির ধরন',
                date: 'পছন্দের তারিখ',
                slot: 'সময়স্লট',
                status: 'বুকিং অবস্থা',
                reference: 'রেফারেন্স নম্বর',
                contactTitle: 'যোগাযোগ ও নোট',
                name: 'নাম',
                phone: 'মোবাইল নম্বর',
                email: 'ইমেইল',
                notes: 'আপনার নোট',
                noNotes: 'কোনো অতিরিক্ত নোট দেওয়া হয়নি।',
                jobCardTitle: 'সার্ভিস জব কার্ড',
                jobCardText:
                    'এই বুকিংয়ের সাথে যুক্ত জব কার্ডে কাজের সর্বশেষ অবস্থা ও খরচ দেখুন।',
                jobCardEmpty: 'এই বুকিংয়ের সাথে এখনো কোনো জব কার্ড যুক্ত হয়নি।',
                openJobCard: 'জব কার্ড দেখুন',
                trackTitle: 'পাবলিক ট্র্যাকিং লিংক',
                trackText:
                    'জব কার্ড নম্বর ও ফোন নম্বর দিয়ে যে কেউ এই সার্ভিস ট্র্যাক করতে পারবে।',
                openTracking: 'ট্র্যাকিং পেজ খুলুন',
                rebookTitle: 'একই সার্ভিস আবার দরকার?',
                rebookText:
                    'আগের গাড়ি ও সার্ভিস আগে থেকেই ভরা অবস্থায় নতুন বুকিং শুরু করুন।',
                rebookCta: 'এই সার্ভিস আবার বুক করুন',
            },
        },
        vehicles: {
            metaTitle: 'আমার গাড়ি — ক্লায়েন্ট পোর্টাল',
            addButton: 'নতুন গাড়ি যোগ করুন',
            editButton: 'এডিট',
            deleteButton: 'মুছুন',
            formAddTitle: 'নতুন গাড়ি যোগ করুন',
            formEditTitle: 'গাড়ির তথ্য এডিট করুন',
            formText:
                'রেজিস্ট্রেশন নম্বর দিয়ে প্রতিটি গাড়ি আলাদা করে রাখুন। একই রেজিস্ট্রেশন নম্বর একবারই যোগ করা যাবে।',
            registrationLabel: 'রেজিস্ট্রেশন নম্বর',
            registrationPlaceholder: 'যেমন: DHAKA METRO-GA-11-2345',
            registrationHint:
                'ছোট-বড় হাতের অক্ষর বা স্পেসের পার্থক্য থাকলেও একই রেজিস্ট্রেশন দুইবার যোগ করা যাবে না।',
            carLabel: 'গাড়ির মডেল',
            carPlaceholder: 'যেমন: Toyota Corolla 2018',
            typeLabel: 'গাড়ির ধরন',
            save: 'গাড়ি সংরক্ষণ করুন',
            saving: 'সংরক্ষণ হচ্ছে…',
            update: 'পরিবর্তন সংরক্ষণ করুন',
            updating: 'সংরক্ষণ হচ্ছে…',
            cancel: 'বাতিল',
            emptyTitle: 'এখনো কোনো গাড়ি যোগ করা হয়নি',
            emptyText:
                'আপনার প্রথম গাড়িটি যোগ করুন—রেজিস্ট্রেশন নম্বর, মডেল ও গাড়ির ধরন দিলেই হবে।',
            deleteConfirm: 'এই গাড়িটি মুছে ফেলবেন?',
            deleteConfirmButton: 'হ্যাঁ, মুছে ফেলুন',
            keepButton: 'রাখুন',
            created: 'আপনার গাড়ি সফলভাবে যোগ করা হয়েছে।',
            updated: 'গাড়ির তথ্য সফলভাবে হালনাগাদ করা হয়েছে।',
            deleted: 'গাড়িটি মুছে ফেলা হয়েছে।',
            countLabel: 'মোট {count}টি গাড়ি',
            vehicleTypes: {
                sedan: 'সেডান / হ্যাচব্যাক',
                suv: 'এসইউভি / ক্রসওভার',
                microbus: 'মাইক্রোবাস / কমার্শিয়াল',
            },
            errors: {
                registration: 'সঠিক রেজিস্ট্রেশন নম্বর লিখুন (কমপক্ষে ৪ অক্ষর)।',
                registrationTaken:
                    'এই রেজিস্ট্রেশন নম্বর দিয়ে আগে থেকেই একটি গাড়ি যোগ করা আছে।',
                car: 'গাড়ির মডেল লিখুন।',
                vehicleType: 'গাড়ির ধরন নির্বাচন করুন।',
            },
        },
        services: {
            metaTitle: 'সার্ভিস হিস্ট্রি — ক্লায়েন্ট পোর্টাল',
            eyebrow: 'সার্ভিস হিস্ট্রি',
            title: 'আপনার গাড়ির সার্ভিস হিস্ট্রি',
            description: 'প্রতিটি জব কার্ডের কাজের ধাপ, খরচ ও সর্বশেষ অবস্থা।',
            emptyTitle: 'এখনো কোনো সার্ভিস হিস্ট্রি নেই',
            emptyText: 'বুকিং থেকে তৈরি হওয়া জব কার্ডগুলো এখানে দেখা যাবে।',
            jobCard: 'জব কার্ড',
            service: 'সার্ভিস',
            vehicle: 'গাড়ি',
            booking: 'বুকিং',
            updated: 'হালনাগাদ',
            total: 'মোট খরচ',
            details: {
                metaTitle: '{jobCardId} — সার্ভিস হিস্ট্রি',
                back: 'সব সার্ভিস',
                eyebrow: 'জব কার্ড বিবরণ',
                title: 'সার্ভিস {jobCardId}',
                lastUpdated: 'সর্বশেষ হালনাগাদ',
                workTitle: 'কাজের বিবরণ',
                workEmpty: 'এই জব কার্ডে এখনো কোনো সার্ভিস বা খরচ যোগ করা হয়নি।',
                serviceHeader: 'সার্ভিস',
                priceHeader: 'মূল্য',
                total: 'মোট খরচ',
                tasksTitle: 'কাজের তালিকা',
                tasksNote:
                    'ওয়ার্কশপ টিম এই সার্ভিসে যে কাজগুলো যুক্ত করেছে সেগুলো এখানে দেখানো হয়েছে।',
                tasksEmpty: 'এখনো কোনো কাজের তালিকা যোগ করা হয়নি।',
                bookingTitle: 'সম্পর্কিত বুকিং',
                bookingReference: 'বুকিং রেফারেন্স',
                service: 'সার্ভিস',
                viewBooking: 'বুকিং দেখুন',
                trackTitle: 'লাইভ ট্র্যাকিং',
                trackText:
                    'জব কার্ড নম্বর ও ফোন নম্বর দিয়ে পাবলিক ট্র্যাকিং পেজে এই সার্ভিসের অবস্থা দেখুন।',
                openTracking: 'ট্র্যাকিং পেজ খুলুন',
                rebookTitle: 'একই সার্ভিস আবার দরকার?',
                rebookText:
                    'আগের গাড়ি ও সার্ভিস আগে থেকেই ভরা অবস্থায় নতুন বুকিং শুরু করুন।',
                rebookCta: 'এই সার্ভিস আবার বুক করুন',
            },
        },
        profile: {
            metaTitle: 'প্রোফাইল — ক্লায়েন্ট পোর্টাল',
            details: {
                eyebrow: 'ব্যক্তিগত তথ্য',
                title: 'প্রোফাইল তথ্য',
                text: 'নাম, ইমেইল ও মোবাইল নম্বর হালনাগাদ করুন। এই ইমেইল দিয়েই আপনি সাইন ইন করেন।',
                name: 'পুরো নাম',
                namePlaceholder: 'যেমন: তানভীর আহমেদ',
                email: 'ইমেইল ঠিকানা',
                emailPlaceholder: 'you@example.com',
                phone: 'মোবাইল নম্বর',
                phonePlaceholder: '01XXXXXXXXX',
                save: 'তথ্য সংরক্ষণ করুন',
                saving: 'সংরক্ষণ হচ্ছে…',
                updated: 'আপনার প্রোফাইল তথ্য সংরক্ষণ করা হয়েছে।',
                errors: {
                    name: 'পুরো নাম লিখুন',
                    email: 'সঠিক ইমেইল ঠিকানা লিখুন',
                    emailTaken: 'এই ইমেইল দিয়ে আগে থেকেই একটি অ্যাকাউন্ট আছে।',
                    phone: 'সঠিক বাংলাদেশি মোবাইল নম্বর লিখুন (যেমন: ০১৭XXXXXXXX)',
                },
            },
            security: {
                eyebrow: 'নিরাপত্তা',
                title: 'পাসওয়ার্ড পরিবর্তন',
                text: 'নতুন পাসওয়ার্ড ঠিক করার আগে বর্তমান পাসওয়ার্ড দিয়ে নিশ্চিত করুন।',
                current: 'বর্তমান পাসওয়ার্ড',
                currentPlaceholder: 'বর্তমান পাসওয়ার্ড লিখুন',
                new: 'নতুন পাসওয়ার্ড',
                newPlaceholder: 'কমপক্ষে ৮ অক্ষর',
                confirm: 'নতুন পাসওয়ার্ড নিশ্চিত করুন',
                confirmPlaceholder: 'আবার নতুন পাসওয়ার্ড লিখুন',
                save: 'পাসওয়ার্ড পরিবর্তন করুন',
                saving: 'পরিবর্তন হচ্ছে…',
                updated: 'আপনার পাসওয়ার্ড পরিবর্তন করা হয়েছে।',
                show: 'পাসওয়ার্ড দেখুন',
                hide: 'পাসওয়ার্ড লুকান',
                errors: {
                    current: 'বর্তমান পাসওয়ার্ড লিখুন',
                    new: 'নতুন পাসওয়ার্ড লিখুন',
                    min: 'নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে',
                    confirm: 'নতুন পাসওয়ার্ডটি আবার লিখুন',
                    mismatch: 'দুটি নতুন পাসওয়ার্ড মিলছে না',
                },
            },
            account: {
                eyebrow: 'অ্যাকাউন্ট',
                title: 'অ্যাকাউন্টের সারসংক্ষেপ',
                joined: 'যোগদানের তারিখ',
                signedInAs: 'সাইন ইন করা ইমেইল',
            },
            delete: {
                eyebrow: 'ডেঞ্জার জোন',
                title: 'অ্যাকাউন্ট ডিলিট করুন',
                text: 'আপনার অ্যাকাউন্ট ডিলিট করলে আপনি আর ক্লায়েন্ট প্যানেলে লগইন করতে পারবেন না। আপনার বুকিং ও সার্ভিসের নাম/কন্ট্যাক্ট তথ্য রেকর্ড হিসেবে থাকবে, তবে অ্যাকাউন্ট লিংক থাকবে না।',
                password: 'বর্তমান পাসওয়ার্ড',
                passwordPlaceholder: 'আপনার পাসওয়ার্ড লিখুন',
                confirmLabel: 'আমি বুঝেছি, আমার অ্যাকাউন্ট স্থায়ীভাবে ডিলিট হবে',
                submit: 'অ্যাকাউন্ট ডিলিট করুন',
                submitting: 'ডিলিট হচ্ছে…',
                show: 'পাসওয়ার্ড দেখুন',
                hide: 'পাসওয়ার্ড লুকান',
                errors: {
                    password: 'অ্যাকাউন্ট ডিলিট করতে আপনার পাসওয়ার্ড দিন',
                    confirm: 'ডিলিট করার আগে নিশ্চিত করুন',
                },
            },
        },
    },
    en: {
        common: {
            portalEyebrow: 'Client Portal',
            navAria: 'Client panel navigation',
            openMenu: 'Open menu',
            closeMenu: 'Close menu',
            backToWebsite: 'Back to website',
            languageLabel: 'Language',
            nav: {
                dashboard: 'Overview',
                bookings: 'My Bookings',
                vehicles: 'My Vehicles',
                services: 'Service History',
                profile: 'Profile',
            },
            signedInAs: 'Signed in as',
            signOut: 'Sign out',
            bookService: 'Book a service',
            bookAgain: 'Book again',
            viewDetails: 'View details',
            viewAll: 'View all',
            backToDashboard: 'Back to overview',
            prev: 'Previous',
            next: 'Next',
            pageOf: 'Page {current} of {last}',
            fallbackService: 'Car service',
            notProvided: 'Not provided',
        },
        sections: {
            dashboard: {
                title: 'Overview',
                description:
                    'Your bookings, live service progress and quick actions in one place.',
            },
            bookings: {
                title: 'My Bookings',
                description:
                    'Every service booking made from your account and its latest status.',
            },
            vehicles: {
                title: 'My Vehicles',
                description:
                    'Keep every car on your account separate with its registration number.',
            },
            services: {
                title: 'Service History',
                description:
                    'Every job card for your cars, with the work timeline and costs.',
            },
            profile: {
                title: 'Profile',
                description:
                    'Keep your contact details and account password up to date.',
            },
            book: {
                title: 'Book a Service',
                description:
                    'Pick a service and time — your account details are already filled in.',
            },
        },
        approvals: {
            pendingEyebrow: 'Approval needed',
            pendingTitle: 'New work needs your approval',
            pendingText:
                'The workshop has requested approval for additional work on your car. Please review before work starts.',
            additionalCost: 'Total additional cost',
            itemsTitle: 'Requested work',
            itemsCount: '{count} items',
            noteLabel: 'Note from the workshop',
            approve: 'Approve',
            approving: 'Approving…',
            reject: 'Reject',
            rejecting: 'Rejecting…',
            confirmReject: 'Confirm rejection',
            cancel: 'Cancel',
            rejectReasonLabel: 'Reason for rejection',
            rejectReasonPlaceholder:
                'Briefly tell us why this work should not be done now…',
            optional: 'Optional',
            approvedBanner:
                'Thank you! The additional work has been approved and added to your service.',
            rejectedBanner:
                'You rejected the additional work request. Nothing was added.',
            errorFallback:
                'This request can no longer be changed — refresh the page and try again.',
            historyTitle: 'Approval history',
            decidedAt: 'Decided',
            reasonLabel: 'Reason',
            viaStaff: 'Approved by phone',
            reviewCta: 'Review & approve',
            statuses: {
                pending: 'Pending',
                approved: 'Approved',
                rejected: 'Rejected',
                cancelled: 'Cancelled',
            },
        },
        dashboard: {
            metaTitle: 'Overview — Client Portal',
            greeting: 'Welcome back, {name}!',
            greetingText:
                'Catch up on your car’s service progress and take care of what comes next.',
            stats: {
                bookings: 'Total bookings',
                upcoming: 'Upcoming bookings',
                active: 'Active services',
                completed: 'Completed services',
            },
            quick: {
                eyebrow: 'Quick actions',
                title: 'What would you like to do?',
                bookTitle: 'Book a new service',
                bookText:
                    'Pick the service and time that suits you and send a new booking.',
                rebookTitle: 'Book a previous service again',
                rebookText:
                    'Open the booking form with your previous car and service already filled in.',
                rebookEmpty:
                    'You need at least one previous booking before you can re-book.',
                historyTitle: 'Review service history',
                historyText:
                    'See every job card, its progress stages and the total cost.',
                profileTitle: 'Update your profile',
                profileText: 'Change your name, phone, email or password.',
            },
            activeJob: {
                eyebrow: 'Live service',
                title: 'Current service status',
                emptyTitle: 'No active service right now',
                emptyText:
                    'Once your car is in the workshop or you make a new booking, live progress will appear here.',
                eta: 'Estimated completion',
                service: 'Service',
                booking: 'Booking reference',
                updated: 'Last updated',
            },
            upcoming: {
                eyebrow: 'What’s next',
                title: 'Upcoming booking',
                emptyTitle: 'No upcoming bookings',
                emptyText:
                    'You can pick a time for your next service right now.',
                reference: 'Reference',
                service: 'Service',
                date: 'Date',
                slot: 'Time',
            },
            recent: {
                eyebrow: 'Recent work',
                title: 'Recent services',
                empty: 'No service job cards have been created yet.',
                jobCard: 'Job card',
                service: 'Service',
                status: 'Status',
                updated: 'Updated',
            },
        },
        bookings: {
            metaTitle: 'My Bookings — Client Portal',
            eyebrow: 'Bookings',
            title: 'My Bookings',
            description: 'All your service bookings and their current status.',
            emptyTitle: 'No bookings yet',
            emptyText:
                'Bookings made while signed in to your account will appear here. Book your first service now.',
            reference: 'Reference',
            service: 'Service',
            vehicle: 'Vehicle',
            schedule: 'Date & time',
            status: 'Status',
            jobCard: 'Job card',
            totalCost: 'Estimated total',
            statuses: {
                pending: 'Pending',
                confirmed: 'Confirmed',
                in_progress: 'In progress',
                completed: 'Completed',
                cancelled: 'Cancelled',
            },
            created:
                'Your booking has been submitted. Our team will contact you shortly to confirm your slot.',
            new: {
                metaTitle: 'New Booking — Client Portal',
                detailsEyebrow: 'Your details',
                detailsTitle: 'Prefilled from your account',
                detailsNote:
                    'You can change your name and mobile number if needed; the email stays linked to your account.',
                emailLabel: 'Email address',
                emailHint: 'Account email — this cannot be changed here.',
                vehicleSelectLabel: 'Choose from My Vehicles',
                vehicleSelectPlaceholder: 'Enter manually / select a vehicle',
                vehicleSelectHint:
                    'Selecting a saved vehicle fills in the car model and vehicle type automatically.',
                vehicleSelectEmpty:
                    'You do not have a saved vehicle yet. You can enter it manually, or',
                manageVehicles: 'add one from My Vehicles',
                serviceEyebrow: 'Service & schedule',
                serviceTitle: 'What do you need, and when?',
                servicesHint:
                    'You can select more than one service — all of them will be included in this booking.',
                incompatibleService:
                    'This service is not available for the same vehicle type as your current selection. Remove another service and try again.',
                submit: 'Confirm booking',
                submitting: 'Sending booking…',
                cancel: 'Cancel',
                fixErrors: 'Please fix the highlighted fields and try again.',
                summaryEyebrow: 'Booking summary',
                summaryTitle: 'Selected services',
                contactNote:
                    'After you submit, our team will call to confirm your slot and estimated cost. No advance payment is needed.',
            },
            details: {
                metaTitle: 'Booking {reference} — Client Portal',
                back: 'All bookings',
                eyebrow: 'Booking details',
                title: 'Booking {reference}',
                bookedOn: 'Booked on',
                summaryTitle: 'Service & vehicle details',
                service: 'Services',
                vehicle: 'Vehicle',
                vehicleType: 'Vehicle type',
                date: 'Preferred date',
                slot: 'Time slot',
                status: 'Booking status',
                reference: 'Reference number',
                contactTitle: 'Contact & notes',
                name: 'Name',
                phone: 'Mobile number',
                email: 'Email',
                notes: 'Your notes',
                noNotes: 'No extra notes were provided.',
                jobCardTitle: 'Service job card',
                jobCardText:
                    'Open the job card linked to this booking to see the latest progress and costs.',
                jobCardEmpty:
                    'No job card has been linked to this booking yet.',
                openJobCard: 'View job card',
                trackTitle: 'Public tracking link',
                trackText:
                    'Anyone with the job card number and phone number can track this service.',
                openTracking: 'Open tracking page',
                rebookTitle: 'Need the same service again?',
                rebookText:
                    'Start a new booking with your previous car and service already filled in.',
                rebookCta: 'Book this service again',
            },
        },
        vehicles: {
            metaTitle: 'My Vehicles — Client Portal',
            addButton: 'Add a vehicle',
            editButton: 'Edit',
            deleteButton: 'Delete',
            formAddTitle: 'Add a new vehicle',
            formEditTitle: 'Edit vehicle details',
            formText:
                'Identify each car by its registration number. The same registration can only be added once.',
            registrationLabel: 'Registration number',
            registrationPlaceholder: 'e.g. DHAKA METRO-GA-11-2345',
            registrationHint:
                'Letter case and spacing differences still count as the same registration number.',
            carLabel: 'Car model',
            carPlaceholder: 'e.g. Toyota Corolla 2018',
            typeLabel: 'Vehicle type',
            save: 'Save vehicle',
            saving: 'Saving…',
            update: 'Save changes',
            updating: 'Saving…',
            cancel: 'Cancel',
            emptyTitle: 'No vehicles added yet',
            emptyText:
                'Add your first car with its registration number, model and vehicle type.',
            deleteConfirm: 'Delete this vehicle?',
            deleteConfirmButton: 'Yes, delete',
            keepButton: 'Keep',
            created: 'Your vehicle has been added.',
            updated: 'Vehicle details have been updated.',
            deleted: 'The vehicle has been deleted.',
            countLabel: '{count} vehicles',
            vehicleTypes: {
                sedan: 'Sedan / Hatchback',
                suv: 'SUV / Crossover',
                microbus: 'Microbus / Commercial',
            },
            errors: {
                registration:
                    'Enter a valid registration number (at least 4 characters).',
                registrationTaken:
                    'A vehicle with this registration number already exists in your account.',
                car: 'Enter the car model.',
                vehicleType: 'Choose a vehicle type.',
            },
        },
        services: {
            metaTitle: 'Service History — Client Portal',
            eyebrow: 'Service History',
            title: 'Your car’s service history',
            description: 'Each job card’s progress, costs and latest status.',
            emptyTitle: 'No service history yet',
            emptyText: 'Job cards created from your bookings will appear here.',
            jobCard: 'Job card',
            service: 'Service',
            vehicle: 'Vehicle',
            booking: 'Booking',
            updated: 'Updated',
            total: 'Total cost',
            details: {
                metaTitle: '{jobCardId} — Service History',
                back: 'All services',
                eyebrow: 'Job card details',
                title: 'Service {jobCardId}',
                lastUpdated: 'Last updated',
                workTitle: 'Work summary',
                workEmpty:
                    'No services or costs have been added to this job card yet.',
                serviceHeader: 'Service',
                priceHeader: 'Price',
                total: 'Total cost',
                tasksTitle: 'Work list',
                tasksNote:
                    'These are the tasks the workshop team has added for this service.',
                tasksEmpty: 'No work list has been added yet.',
                bookingTitle: 'Linked booking',
                bookingReference: 'Booking reference',
                service: 'Service',
                viewBooking: 'View booking',
                trackTitle: 'Live tracking',
                trackText:
                    'Check this service on the public tracking page with the job card number and phone number.',
                openTracking: 'Open tracking page',
                rebookTitle: 'Need the same service again?',
                rebookText:
                    'Start a new booking with your previous car and service already filled in.',
                rebookCta: 'Book this service again',
            },
        },
        profile: {
            metaTitle: 'Profile — Client Portal',
            details: {
                eyebrow: 'Personal details',
                title: 'Profile information',
                text: 'Update your name, email and mobile number. This email is the one you sign in with.',
                name: 'Full name',
                namePlaceholder: 'e.g. Tanvir Ahmed',
                email: 'Email address',
                emailPlaceholder: 'you@example.com',
                phone: 'Mobile number',
                phonePlaceholder: '01XXXXXXXXX',
                save: 'Save details',
                saving: 'Saving…',
                updated: 'Your profile details have been saved.',
                errors: {
                    name: 'Enter your full name',
                    email: 'Enter a valid email address',
                    emailTaken: 'An account with this email already exists.',
                    phone: 'Enter a valid Bangladeshi mobile number (e.g. 017XXXXXXXX)',
                },
            },
            security: {
                eyebrow: 'Security',
                title: 'Change password',
                text: 'Confirm with your current password before setting a new one.',
                current: 'Current password',
                currentPlaceholder: 'Enter your current password',
                new: 'New password',
                newPlaceholder: 'At least 8 characters',
                confirm: 'Confirm new password',
                confirmPlaceholder: 'Re-enter your new password',
                save: 'Change password',
                saving: 'Updating…',
                updated: 'Your password has been changed.',
                show: 'Show password',
                hide: 'Hide password',
                errors: {
                    current: 'Enter your current password',
                    new: 'Enter a new password',
                    min: 'New password must be at least 8 characters',
                    confirm: 'Re-enter your new password',
                    mismatch: 'The new passwords do not match',
                },
            },
            account: {
                eyebrow: 'Account',
                title: 'Account summary',
                joined: 'Member since',
                signedInAs: 'Signed in with',
            },
            delete: {
                eyebrow: 'Danger zone',
                title: 'Delete account',
                text: 'Deleting your account will remove your client panel access. Your booking and service name/contact records will be kept for service history, but they will no longer be linked to a client account.',
                password: 'Current password',
                passwordPlaceholder: 'Enter your password',
                confirmLabel: 'I understand my account will be permanently deleted',
                submit: 'Delete account',
                submitting: 'Deleting…',
                show: 'Show password',
                hide: 'Hide password',
                errors: {
                    password: 'Enter your password to delete your account',
                    confirm: 'Please confirm before deleting your account',
                },
            },
        },
    },
};
