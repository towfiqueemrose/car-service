import type { Lang } from '@/lib/i18n';
import type { StockStatus } from '@/lib/productTypes';

export type ProductDetailUiCopy = {
    breadcrumb: { aria: string; home: string; shop: string };
    gallery: {
        aria: string;
        thumbLabel: string;
        openZoom: string;
        close: string;
        prev: string;
        next: string;
        zoomHint: string;
        zoomIn: string;
        zoomOut: string;
        counter: string;
    };
    summary: {
        skuLabel: string;
        stock: Record<StockStatus, string>;
        notifyTitle: string;
        notifyPlaceholder: string;
        notifyButton: string;
        notifySuccess: string;
        saveTemplate: string;
        quantity: string;
        decreaseQty: string;
        increaseQty: string;
        addToCart: string;
        buyNow: string;
        wishlistAdd: string;
        wishlistAdded: string;
        addedToCart: string;
        outOfStockNote: string;
        fulfillmentTitle: string;
        delivery: string;
        fitting: string;
        chargeFree: string;
        chargeLabel: string;
        etaLabel: string;
        timeLabel: string;
        fittingLink: string;
    };
    fitment: {
        eyebrow: string;
        title: string;
        text: string;
        contact: string;
        call: string;
        whatsapp: string;
        whatsappText: string;
    };
    tabs: {
        aria: string;
        description: string;
        specs: string;
        warranty: string;
        highlights: string;
        specCaption: string;
    };
    reviews: {
        eyebrow: string;
        title: string;
        subtitle: string;
        outOf: string;
        verified: string;
        basedOn: string;
        starsLabel: string;
        empty: string;
    };
    fbt: {
        eyebrow: string;
        title: string;
        subtitle: string;
        totalLabel: string;
        saveTemplate: string;
        addBundle: string;
        added: string;
    };
    related: {
        eyebrow: string;
        title: string;
        subtitle: string;
        from: string;
        view: string;
        empty: string;
    };
    trust: { items: { title: string; text: string }[] };
    loading: { reviews: string; related: string; fbt: string };
    cart: {
        open: string;
        title: string;
        close: string;
        emptyTitle: string;
        emptyText: string;
        browse: string;
        decrease: string;
        increase: string;
        remove: string;
        subtotal: string;
        checkout: string;
        note: string;
        deliveryLabel: string;
        fittingLabel: string;
    };
    shopIndex: {
        metaTitle: string;
        metaDescription: string;
        eyebrow: string;
        title: string;
        subtitle: string;
        empty: string;
    };
};

export const productDetailCopy: Record<Lang, ProductDetailUiCopy> = {
    bn: {
        breadcrumb: { aria: 'ব্রেডক্রাম্ব', home: 'হোম', shop: 'শপ' },
        gallery: {
            aria: 'প্রোডাক্টের ছবি',
            thumbLabel: 'ছবি {n} দেখুন',
            openZoom: 'বড় করে দেখুন',
            close: 'বন্ধ করুন',
            prev: 'আগের ছবি',
            next: 'পরের ছবি',
            zoomHint: 'জুম করতে ছবির ওপর মাউস আনুন, বড় করে দেখতে ক্লিক করুন',
            zoomIn: 'জুম করুন',
            zoomOut: 'জুম বন্ধ করুন',
            counter: '{current} / {total}',
        },
        summary: {
            skuLabel: 'SKU / পার্ট নম্বর',
            stock: {
                in_stock: 'স্টকে আছে',
                low_stock: 'সীমিত স্টক',
                out_of_stock: 'স্টকে নেই',
            },
            notifyTitle: 'স্টকে এলে জানান',
            notifyPlaceholder: 'আপনার ইমেইল ঠিকানা',
            notifyButton: 'আমাকে জানান',
            notifySuccess: 'প্রোডাক্টটি স্টকে এলে আমরা আপনাকে ইমেইল করব।',
            saveTemplate: '{percent}% ছাড়',
            quantity: 'পরিমাণ',
            decreaseQty: 'পরিমাণ কমান',
            increaseQty: 'পরিমাণ বাড়ান',
            addToCart: 'কার্টে যোগ করুন',
            buyNow: 'এখনই কিনুন',
            wishlistAdd: 'উইশলিস্টে যোগ করুন',
            wishlistAdded: 'উইশলিস্টে আছে',
            addedToCart: 'কার্টে যোগ হয়েছে',
            outOfStockNote:
                'এই পার্টটি এই মুহূর্তে স্টকে নেই। স্টকে ফিরলে জানতে উইশলিস্টে যোগ করুন বা আমাদের সাথে যোগাযোগ করুন।',
            fulfillmentTitle: 'ডেলিভারি নাকি ফিটিং?',
            delivery: 'হোম ডেলিভারি',
            fitting: 'সার্ভিস সেন্টারে ফিট করুন',
            chargeFree: 'ফ্রি',
            chargeLabel: 'চার্জ',
            etaLabel: 'সময়',
            timeLabel: 'সময়',
            fittingLink: 'ফিটিং স্লট বুক করুন',
        },
        fitment: {
            eyebrow: 'ফিটমেন্ট নিশ্চিত করুন',
            title: 'আপনার গাড়িতে এটি ফিট হবে কিনা নিশ্চিত নন?',
            text: 'আমাদের সাথে যোগাযোগ করুন—গাড়ির মডেল, বছর বা chassis নম্বর জানালে আমরা ফিটমেন্ট নিশ্চিত করে জানাব।',
            contact: 'যোগাযোগ করুন',
            call: 'হটলাইনে কল করুন',
            whatsapp: 'হোয়াটসঅ্যাপে জিজ্ঞাসা',
            whatsappText:
                'আসসালামু আলাইকুম, আমি "{product}" (SKU: {sku}) সম্পর্কে জানতে চাই। এটি আমার গাড়িতে ফিট হবে কিনা নিশ্চিত হতে সাহায্য দরকার।',
        },
        tabs: {
            aria: 'প্রোডাক্টের বিস্তারিত',
            description: 'বিবরণ',
            specs: 'টেকনিক্যাল স্পেসিফিকেশন',
            warranty: 'ওয়ারেন্টি ও রিটার্ন',
            highlights: 'মূল বৈশিষ্ট্য',
            specCaption: 'টেকনিক্যাল স্পেসিফিকেশন',
        },
        reviews: {
            eyebrow: 'গ্রাহক রিভিউ',
            title: 'যাঁরা এই পার্টটি কিনেছেন',
            subtitle: 'যাচাই করা ক্রেতাদের অভিজ্ঞতা।',
            outOf: '/৫',
            verified: 'যাচাইকৃত',
            basedOn: '{count}+ যাচাইকৃত রিভিউ',
            starsLabel: '{rating} এর মধ্যে ৫ রেটিং',
            empty: 'এখনো কোনো রিভিউ নেই।',
        },
        fbt: {
            eyebrow: 'একসাথে নিলে ভালো',
            title: 'একসাথে কিনলে সাশ্রয়',
            subtitle: 'এই পার্টগুলোর সাথে একসাথে অর্ডার করলে বান্ডেলে ৫% ছাড়।',
            totalLabel: 'বান্ডেল মূল্য',
            saveTemplate: 'সাশ্রয় {amount}',
            addBundle: 'বান্ডেল কার্টে যোগ করুন',
            added: 'বান্ডেল কার্টে যোগ হয়েছে',
        },
        related: {
            eyebrow: 'সম্পর্কিত পার্টস',
            title: 'যেগুলোও কাজে লাগতে পারে',
            subtitle: 'একই গাড়ির জন্য আরও প্রয়োজনীয় পার্টস ও অ্যাক্সেসরিজ।',
            from: 'শুরু',
            view: 'বিস্তারিত দেখুন',
            empty: 'সম্পর্কিত কোনো পার্ট নেই।',
        },
        trust: {
            items: [
                {
                    title: '১০০% জেনুইন পার্ট',
                    text: 'অনুমোদিত সরবরাহকারী থেকে সংগ্রহ করা অরিজিনাল পার্টস।',
                },
                {
                    title: 'বিশেষজ্ঞ সাপোর্ট',
                    text: 'ফিটমেন্ট ও ব্যবহার নিয়ে ফোন বা হোয়াটসঅ্যাপে সহায়তা।',
                },
                {
                    title: 'সহজ রিটার্ন',
                    text: 'শর্তসাপেক্ষে ৭ দিনের রিটার্ন ও সহজ এক্সচেঞ্জ।',
                },
                {
                    title: 'নিরাপদ পেমেন্ট',
                    text: 'ক্যাশ অন ডেলিভারি ও নিরাপদ অনলাইন পেমেন্টের সুবিধা।',
                },
            ],
        },
        loading: {
            reviews: 'রিভিউ লোড হচ্ছে…',
            related: 'সম্পর্কিত পার্টস লোড হচ্ছে…',
            fbt: 'বান্ডেল লোড হচ্ছে…',
        },
        cart: {
            open: 'কার্ট খুলুন',
            title: 'আপনার কার্ট',
            close: 'কার্ট বন্ধ করুন',
            emptyTitle: 'কার্ট এখন খালি',
            emptyText: 'পছন্দের পার্টস যোগ করে অর্ডার শুরু করুন।',
            browse: 'শপে ফিরুন',
            decrease: 'পরিমাণ কমান',
            increase: 'পরিমাণ বাড়ান',
            remove: 'বাদ দিন',
            subtotal: 'সাবটোটাল',
            checkout: 'চেকআউটে যান',
            note: 'চেকআউট এই ডেমোতে সংযুক্ত নয়—অর্ডার নিশ্চিত করতে আমাদের টিম আপনার সাথে যোগাযোগ করবে।',
            deliveryLabel: 'হোম ডেলিভারি',
            fittingLabel: 'সার্ভিস সেন্টারে ফিটিং',
        },
        shopIndex: {
            metaTitle: 'শপ — কার পার্টস ও অ্যাক্সেসরিজ',
            metaDescription:
                'গাড়ির জন্য জেনুইন ইঞ্জিন অয়েল, ব্রেক প্যাড, ব্যাটারি, ফিল্টার ও অ্যাক্সেসরিজ—হোম ডেলিভারি বা সার্ভিস সেন্টারে ফিটিংসহ।',
            eyebrow: 'শপ',
            title: 'গাড়ির যত্নে প্রয়োজনীয় পার্টস ও অ্যাক্সেসরিজ',
            subtitle: 'জেনুইন পার্টস, স্বচ্ছ দাম আর ফিটিং সহায়তা—একই জায়গায়।',
            empty: 'এখনো কোনো প্রোডাক্ট যোগ করা হয়নি।',
        },
    },
    en: {
        breadcrumb: { aria: 'Breadcrumb', home: 'Home', shop: 'Shop' },
        gallery: {
            aria: 'Product images',
            thumbLabel: 'View image {n}',
            openZoom: 'Open zoomed view',
            close: 'Close',
            prev: 'Previous image',
            next: 'Next image',
            zoomHint:
                'Hover over the image to zoom, click to open the full view',
            zoomIn: 'Zoom in',
            zoomOut: 'Zoom out',
            counter: '{current} / {total}',
        },
        summary: {
            skuLabel: 'SKU / Part Number',
            stock: {
                in_stock: 'In Stock',
                low_stock: 'Low Stock',
                out_of_stock: 'Out of Stock',
            },
            notifyTitle: 'Back in stock alert',
            notifyPlaceholder: 'Your email address',
            notifyButton: 'Notify me',
            notifySuccess:
                'We will email you when this product is back in stock.',
            saveTemplate: '{percent}% off',
            quantity: 'Quantity',
            decreaseQty: 'Decrease quantity',
            increaseQty: 'Increase quantity',
            addToCart: 'Add to Cart',
            buyNow: 'Buy Now',
            wishlistAdd: 'Add to Wishlist',
            wishlistAdded: 'In Wishlist',
            addedToCart: 'Added to cart',
            outOfStockNote:
                'This part is currently out of stock. Add it to your wishlist or contact us to be notified when it returns.',
            fulfillmentTitle: 'Delivery or fitting?',
            delivery: 'Home Delivery',
            fitting: 'Fit at Service Center',
            chargeFree: 'Free',
            chargeLabel: 'Charge',
            etaLabel: 'ETA',
            timeLabel: 'Time',
            fittingLink: 'Book fitting slot',
        },
        fitment: {
            eyebrow: 'Fitment check',
            title: 'Unsure if this fits your car?',
            text: 'Contact us to confirm — share your car model, year or chassis number and we will verify fitment for you.',
            contact: 'Contact Us',
            call: 'Call Hotline',
            whatsapp: 'WhatsApp Us',
            whatsappText:
                'Hello, I would like to ask about "{product}" (SKU: {sku}). Could you help me confirm whether it fits my car?',
        },
        tabs: {
            aria: 'Product details',
            description: 'Description',
            specs: 'Specifications',
            warranty: 'Warranty & Returns',
            highlights: 'Key highlights',
            specCaption: 'Technical specifications',
        },
        reviews: {
            eyebrow: 'Customer reviews',
            title: 'What buyers say',
            subtitle: 'Feedback from verified buyers.',
            outOf: '/5',
            verified: 'Verified',
            basedOn: '{count}+ verified reviews',
            starsLabel: 'Rated {rating} out of 5',
            empty: 'No reviews yet.',
        },
        fbt: {
            eyebrow: 'Better together',
            title: 'Frequently bought together',
            subtitle: 'Order these with your part and save 5% on the bundle.',
            totalLabel: 'Bundle price',
            saveTemplate: 'Save {amount}',
            addBundle: 'Add bundle to cart',
            added: 'Bundle added to cart',
        },
        related: {
            eyebrow: 'Related parts',
            title: 'You might also need',
            subtitle: 'More essentials and accessories for your car.',
            from: 'From',
            view: 'View details',
            empty: 'No related parts yet.',
        },
        trust: {
            items: [
                {
                    title: '100% Genuine Part',
                    text: 'Original parts sourced through authorised distributors.',
                },
                {
                    title: 'Expert Support',
                    text: 'Fitment and usage help over phone or WhatsApp.',
                },
                {
                    title: 'Easy Returns',
                    text: '7-day returns and simple exchanges as per policy.',
                },
                {
                    title: 'Secure Payment',
                    text: 'Cash on delivery and secure online payment options.',
                },
            ],
        },
        loading: {
            reviews: 'Loading reviews…',
            related: 'Loading related parts…',
            fbt: 'Loading bundle…',
        },
        cart: {
            open: 'Open cart',
            title: 'Your cart',
            close: 'Close cart',
            emptyTitle: 'Your cart is empty',
            emptyText: 'Add parts you need to start your order.',
            browse: 'Browse shop',
            decrease: 'Decrease quantity',
            increase: 'Increase quantity',
            remove: 'Remove',
            subtotal: 'Subtotal',
            checkout: 'Proceed to Checkout',
            note: 'Checkout is not connected in this demo — our team will contact you to confirm the order.',
            deliveryLabel: 'Home delivery',
            fittingLabel: 'Fitting at service center',
        },
        shopIndex: {
            metaTitle: 'Shop — Car Parts & Accessories',
            metaDescription:
                'Genuine engine oil, brake pads, batteries, filters and accessories for your car — with home delivery or fitting at our service center.',
            eyebrow: 'Shop',
            title: 'Parts & essentials for your car',
            subtitle:
                'Genuine parts, transparent prices and fitting support — all in one place.',
            empty: 'No products have been added yet.',
        },
    },
};
