<?php

namespace App\Support;

final class ServiceCatalog
{
    /**
     * @var array<string, array<string, mixed>>|null
     */
    private static ?array $services = null;

    /**
     * @return array<string, array<string, mixed>>
     */
    public static function all(): array
    {
        return self::$services ??= self::build();
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function find(string $slug): ?array
    {
        return self::all()[$slug] ?? null;
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function summaries(): array
    {
        return array_values(array_map(
            fn (array $service): array => [
                'slug' => $service['slug'],
                'title' => $service['title'],
                'category' => $service['category'],
                'priceFrom' => $service['priceFrom'],
                'estimatedTime' => $service['estimatedTime'],
                'bannerImage' => $service['bannerImage'],
                'bannerAlt' => $service['bannerAlt'],
                'pricingByVehicle' => $service['pricingByVehicle'],
            ],
            self::all(),
        ));
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function related(string $slug, int $limit = 4): array
    {
        $all = self::all();
        $service = $all[$slug] ?? null;

        if ($service === null) {
            return [];
        }

        $related = [];

        foreach ($service['relatedSlugs'] as $relatedSlug) {
            if ($relatedSlug === $slug || ! isset($all[$relatedSlug])) {
                continue;
            }

            $item = $all[$relatedSlug];

            $related[] = [
                'slug' => $item['slug'],
                'title' => $item['title'],
                'category' => $item['category'],
                'shortDescription' => $item['shortDescription'],
                'bannerImage' => $item['bannerImage'],
                'bannerAlt' => $item['bannerAlt'],
                'priceFrom' => $item['priceFrom'],
                'estimatedTime' => $item['estimatedTime'],
            ];
        }

        return array_slice($related, 0, $limit);
    }

    /**
     * @return array{bn: string, en: string}
     */
    private static function loc(string $bn, string $en): array
    {
        return ['bn' => $bn, 'en' => $en];
    }

    /**
     * @return array{title: array{bn: string, en: string}, description: array{bn: string, en: string}}
     */
    private static function item(string $bn, string $en, string $bnDesc, string $enDesc): array
    {
        return [
            'title' => self::loc($bn, $en),
            'description' => self::loc($bnDesc, $enDesc),
        ];
    }

    /**
     * @return list<array{id: string, label: array{bn: string, en: string}, examples: array{bn: string, en: string}, price: int}>
     */
    private static function pricing(int $sedan, int $suv, int $microbus): array
    {
        return [
            [
                'id' => 'sedan',
                'label' => self::loc('সেডান / হ্যাচব্যাক', 'Sedan / Hatchback'),
                'examples' => self::loc('Corolla, Premio, Axio, Civic', 'Corolla, Premio, Axio, Civic'),
                'price' => $sedan,
            ],
            [
                'id' => 'suv',
                'label' => self::loc('এসইউভি / ক্রসওভার', 'SUV / Crossover'),
                'examples' => self::loc('Harrier, Prado, CR-V, X-Trail', 'Harrier, Prado, CR-V, X-Trail'),
                'price' => $suv,
            ],
            [
                'id' => 'microbus',
                'label' => self::loc('মাইক্রোবাস / কমার্শিয়াল', 'Microbus / Commercial'),
                'examples' => self::loc('Hiace, Noah, Caravan', 'Hiace, Noah, Caravan'),
                'price' => $microbus,
            ],
        ];
    }

    /**
     * @return list<array{title: array{bn: string, en: string}, text: array{bn: string, en: string}}>
     */
    private static function processSteps(): array
    {
        return [
            [
                'title' => self::loc('বুকিং ও চেক-ইন', 'Booking & Check-in'),
                'text' => self::loc(
                    'অনলাইনে স্লট নিন বা কল করুন—পিকআপ বা ড্রপ-অফের সময় নিশ্চিত করে জব কার্ড খোলা হয়।',
                    'Book a slot online or call — we confirm pickup or drop-off and open a job card.',
                ),
            ],
            [
                'title' => self::loc('ইন্সপেকশন', 'Inspection'),
                'text' => self::loc(
                    'গাড়ি আসামাত্রই ইন্সপেকশন শুরু; কাজ শুরুর আগে ফলাফল লিখিত এস্টিমেটে যোগ করা হয়।',
                    'The car is inspected on arrival; findings are added to a written estimate before work begins.',
                ),
            ],
            [
                'title' => self::loc('সার্ভিস ও কোয়ালিটি চেক', 'Service & QC'),
                'text' => self::loc(
                    'আপনার অনুমোদনের পর সার্টিফায়েড টেকনিশিয়ান কাজ শেষ করেন, এরপর সুপারভাইজার আরেকবার যাচাই করেন।',
                    'After your approval a certified technician completes the job, then a supervisor double-checks it.',
                ),
            ],
            [
                'title' => self::loc('ডেলিভারি', 'Delivery'),
                'text' => self::loc(
                    'ফাইনাল টেস্ট ড্রাইভ, ওয়াশ ও হ্যান্ডওভার—সাথে বিল, ওয়ারেন্টি কার্ড ও বদলানো পার্টসের হিসাব।',
                    'Final test drive, wash and handover — with the bill, warranty card and a note of parts replaced.',
                ),
            ],
        ];
    }

    /**
     * @return array{title: array{bn: string, en: string}, points: list<array{bn: string, en: string}>}
     */
    private static function warrantyPolicy(): array
    {
        return [
            'title' => self::loc('৩০ দিন / ১,০০০ কিমি সার্ভিস ওয়ারেন্টি', '30-Day / 1,000 KM Service Warranty'),
            'points' => [
                self::loc('সার্ভিসে ব্যবহৃত পার্টস ও শ্রম—দুটোই কভার করা হয়।', 'Both the parts fitted and the labour are covered.'),
                self::loc('৩০ দিন বা ১,০০০ কিমি—যেটি আগে শেষ হয়, সেটিই ওয়ারেন্টির সীমা।', 'Whichever comes first: 30 days or 1,000 km.'),
                self::loc('একই সমস্যা ফিরে এলে ওয়ারেন্টির মধ্যে বিনা খরচে সমাধান।', 'If the same issue returns within the period, we fix it free of charge.'),
            ],
        ];
    }

    /**
     * @return array{q: array{bn: string, en: string}, a: array{bn: string, en: string}}
     */
    private static function faq(string $bnQ, string $enQ, string $bnA, string $enA): array
    {
        return [
            'q' => self::loc($bnQ, $enQ),
            'a' => self::loc($bnA, $enA),
        ];
    }

    /**
     * @return array{name: array{bn: string, en: string}, car: array{bn: string, en: string}, rating: int, comment: array{bn: string, en: string}}
     */
    private static function review(string $bnName, string $enName, string $car, int $rating, string $bnComment, string $enComment): array
    {
        return [
            'name' => self::loc($bnName, $enName),
            'car' => self::loc($car, $car),
            'rating' => $rating,
            'comment' => self::loc($bnComment, $enComment),
        ];
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private static function build(): array
    {
        $warranty = self::loc('৩০ দিন / ১,০০০ কিমি', '30 Days / 1,000 KM');

        $services = [];

        $services['full-synthetic-engine-oil-change'] = [
            'slug' => 'full-synthetic-engine-oil-change',
            'title' => self::loc('ফুল সিন্থেটিক ইঞ্জিন অয়েল চেঞ্জ', 'Full Synthetic Engine Oil Change'),
            'category' => self::loc('ইঞ্জিন ও অয়েল', 'Engine & Oil'),
            'shortDescription' => self::loc(
                'মডেল অনুযায়ী সঠিক গ্রেডের ফুল সিন্থেটিক অয়েল, নতুন ফিল্টার ও ১৫ পয়েন্ট সেফটি চেক—ইঞ্জিন থাকবে সুরক্ষিত ও স্মুথ।',
                'The right grade of full synthetic oil, fresh filters and a 15-point safety check — protection and smoothness for your engine.',
            ),
            'bannerImage' => '/images/service-oil.jpg',
            'bannerAlt' => self::loc(
                'ইঞ্জিনে ফুল সিন্থেটিক অয়েল ঢালছেন কারভাইসের একজন টেকনিশিয়ান',
                'A Carvice technician pouring full synthetic engine oil into an engine',
            ),
            'estimatedTime' => self::loc('৪৫–৬০ মিনিট', '45–60 Mins'),
            'warranty' => $warranty,
            'priceFrom' => 3900,
            'rating' => ['average' => 4.8, 'count' => 126],
            'includedItems' => [
                self::item('ইঞ্জিন অয়েল ড্রেন ও ফ্লাশ', 'Engine oil drain & flush', 'পুরোনো অয়েল সম্পূর্ণ বের করে ফ্লাশ করা হয়, যাতে নতুন অয়েল বিশুদ্ধ থাকে।', 'Old oil is fully drained and flushed so the fresh fill stays clean.'),
                self::item('মডেল অনুযায়ী ফুল সিন্থেটিক অয়েল রিফিল', 'Full synthetic refill matched to model', 'নির্মাতার নির্দেশিত গ্রেড (0W-20, 5W-30, 5W-40) ব্যবহার করা হয়।', 'We use the manufacturer-recommended grade (0W-20, 5W-30, 5W-40).'),
                self::item('নতুন অয়েল ফিল্টার ও ড্রেন প্লাগ ওয়াশার', 'New oil filter & drain plug washer', 'প্রতিটি সার্ভিসে নতুন ফিল্টার ও ওয়াশার—রিসাইকেল করা পার্টস নয়।', 'A new filter and washer on every service — never re-used parts.'),
                self::item('এয়ার ফিল্টার ক্লিনিং', 'Air filter cleaning', 'ধুলাবালি বেশি থাকলে প্রয়োজন অনুযায়ী ফিল্টার পরিবর্তনের পরামর্শ দেওয়া হয়।', 'If dust is heavy, we recommend a replacement filter where needed.'),
                self::item('ফ্লুইড টপ-আপ', 'Fluid top-up', 'কুল্যান্ট, ব্রেক ফ্লুইড ও উইন্ডশিল্ড ওয়াশার মিশ্রণ প্রয়োজন অনুযায়ী।', 'Coolant, brake fluid and washer fluid topped up as needed.'),
                self::item('১৫ পয়েন্ট সেফটি চেক ও সার্ভিস রিমাইন্ডার রিসেট', '15-point safety check & service reminder reset', 'টায়ার, ব্রেক, ব্যাটারি ও বেল্টসহ ১৫টি পয়েন্টের সংক্ষিপ্ত রিপোর্ট।', 'A short report covering 15 points including tyres, brakes, battery and belts.'),
            ],
            'pricingByVehicle' => self::pricing(3900, 4800, 5500),
            'processSteps' => self::processSteps(),
            'brands' => ['Mobil 1', 'Shell Helix', 'Castrol EDGE', 'Toyota Genuine Parts', 'Denso'],
            'warrantyPolicy' => self::warrantyPolicy(),
            'faqs' => [
                self::faq(
                    'ফুল সিন্থেটিক অয়েল কত কিমি পর বদলানো উচিত?',
                    'How often should full synthetic oil be changed?',
                    'সাধারণত ৮,০০০–১০,০০০ কিমি বা ১ বছর—যেটি আগে আসে। ধুলাবালিতে বেশি চললে ৭,০০০ কিমিতেই বদলানো ভালো।',
                    'Usually every 8,000–10,000 km or once a year, whichever comes first. For heavy dusty driving, change closer to 7,000 km.',
                ),
                self::faq(
                    'আমার গাড়ির জন্য কোন গ্রেডের অয়েল ঠিক?',
                    'Which oil grade is right for my car?',
                    'গাড়ির মডেল, ইঞ্জিন ও মাইলেজ দেখে নির্মাতার নির্দেশিত গ্রেড নিশ্চিত করা হয়—যেমন Corolla-তে 5W-30 বা 0W-20।',
                    'We confirm the manufacturer’s grade for your model, engine and mileage — for example 5W-30 or 0W-20 for a Corolla.',
                ),
                self::faq(
                    'অয়েল ফিল্টার কি প্রতিবার বদলাতে হয়?',
                    'Does the oil filter need changing every time?',
                    'হ্যাঁ, পুরোনো ফিল্টার নতুন অয়েলের গুণ নষ্ট করে; তাই প্রতিটি অয়েল চেঞ্জে ফিল্টার পরিবর্তন করা হয়।',
                    'Yes — a used filter contaminates fresh oil, so we replace it with every oil change.',
                ),
                self::faq(
                    'সার্ভিসে কতক্ষণ লাগে, গাড়ি রেখে যেতে হবে?',
                    'How long does it take? Do I need to leave the car?',
                    'সাধারণত ৪৫–৬০ মিনিট; অ্যাপয়েন্টমেন্ট থাকলে অপেক্ষা করে নিয়েই গাড়ি নিতে পারেন।',
                    'Typically 45–60 minutes; with an appointment you can wait and take the car the same visit.',
                ),
                self::faq(
                    'কোন ব্র্যান্ডের অয়েল ব্যবহার করা হয়?',
                    'Which oil brands do you use?',
                    'Mobil 1, Shell Helix ও Castrol EDGE-সহ অনুমোদিত ফুল সিন্থেটিক ব্র্যান্ড—আপনি চাইলে পছন্দ জানাতে পারেন।',
                    'Approved full synthetic brands such as Mobil 1, Shell Helix and Castrol EDGE — tell us your preference when booking.',
                ),
            ],
            'reviews' => [
                self::review(
                    'ফারহান রহমান',
                    'Farhan Rahman',
                    'Toyota Corolla 2018',
                    5,
                    'অয়েল চেঞ্জের পাশাপাশি ১৫ পয়েন্ট চেকের রিপোর্ট দিয়েছেন—ব্যাটারি আর ব্রেক প্যাডের অবস্থাও আগে থেকে জানিয়ে রেখেছেন।',
                    'Along with the oil change they gave me the 15-point report and flagged the battery and brake pads early.',
                ),
                self::review(
                    'সাদিয়া আফরিন',
                    'Sadia Afrin',
                    'Honda Civic 2019',
                    5,
                    'ফুল সিন্থেটিক অয়েলের দাম আর বিলে কোনো পার্থক্য ছিল না। কাজ শেষে ইঞ্জিনের শব্দও অনেক স্মুথ।',
                    'The final bill matched the quoted price for full synthetic oil, and the engine sounds much smoother now.',
                ),
                self::review(
                    'তানজিলা করিম',
                    'Tanzila Karim',
                    'Toyota Premio 2016',
                    4,
                    'সার্ভিস ভালো, একটু ভিড় ছিল বলে অপেক্ষা করতে হয়েছে। তবে কাজের মান আর ব্যবহার দুটোই ভালো লেগেছে।',
                    'Good service overall — I had to wait a little because it was busy, but the work quality and staff were great.',
                ),
            ],
            'relatedSlugs' => ['engine-diagnostics-repair', 'timing-belt-transmission', 'car-wash-detailing'],
            'metaTitle' => self::loc(
                'ফুল সিন্থেটিক ইঞ্জিন অয়েল চেঞ্জের দাম ও সার্ভিস',
                'Full Synthetic Engine Oil Change Price & Service',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় ফুল সিন্থেটিক ইঞ্জিন অয়েল চেঞ্জ—সঠিক গ্রেডের অয়েল, নতুন ফিল্টার, ১৫ পয়েন্ট চেক ও ৩০ দিনের ওয়ারেন্টি। সেডান, এসইউভি ও মাইক্রোবাসের মূল্য দেখুন।',
                'Full synthetic engine oil change in Dhaka — correct grade, new filter, 15-point check and a 30-day warranty. See sedan, SUV and microbus pricing.',
            ),
        ];

        $services['engine-diagnostics-repair'] = [
            'slug' => 'engine-diagnostics-repair',
            'title' => self::loc('ইঞ্জিন ডায়াগনস্টিকস ও রিপেয়ার', 'Engine Diagnostics & Repair'),
            'category' => self::loc('ডায়াগনস্টিকস', 'Diagnostics'),
            'shortDescription' => self::loc(
                'চেক-ইঞ্জিন লাইট, আওয়াজ বা পাওয়ার লস—OBD-II স্ক্যান ও ফিজিক্যাল টেস্টে আসল কারণ বের করে লিখিত রিপোর্টের পর মেরামত।',
                'Check-engine light, noise or power loss — OBD-II scanning and physical tests find the real cause, followed by a written report and repair.',
            ),
            'bannerImage' => '/images/service-engine.jpg',
            'bannerAlt' => self::loc(
                'ইঞ্জিন বে-তে হাত দিয়ে সমস্যা যাচাই করছেন কারভাইসের ডায়াগনস্টিক টেকনিশিয়ান',
                'A Carvice diagnostic technician checking an engine bay by hand',
            ),
            'estimatedTime' => self::loc('৩০–৯০ মিনিট', '30–90 Mins'),
            'warranty' => $warranty,
            'priceFrom' => 1200,
            'rating' => ['average' => 4.7, 'count' => 98],
            'includedItems' => [
                self::item('OBD-II কম্পিউটারাইজড স্ক্যান', 'Computerised OBD-II scan', 'সব ইঞ্জিন, ট্রান্সমিশন ও ABS কোড পড়ে ক্রমানুসারে সাজানো হয়।', 'Engine, transmission and ABS codes are read and listed in order.'),
                self::item('লাইভ ডেটা ও সেন্সর রিডিং বিশ্লেষণ', 'Live data & sensor reading analysis', 'MAF, O2 সেন্সর, ফুয়েল ট্রিম ও কুল্যান্ট টেম্পারেচার রিয়েল টাইমে দেখা হয়।', 'MAF, O2 sensor, fuel trim and coolant temperature checked in real time.'),
                self::item('ফিজিক্যাল ইন্সপেকশন', 'Physical inspection', 'ইঞ্জিন, ভ্যাকুয়াম লাইন, ইগনিশন ও হোজ—চোখে দেখে ও হাতে নাড়িয়ে যাচাই।', 'Engine, vacuum lines, ignition and hoses checked visually and by hand.'),
                self::item('কম্প্রেশন ও ব্যাটারি/চার্জিং টেস্ট', 'Compression and battery/charging test', 'মেকানিক্যাল সমস্যা না ইলেকট্রিক্যাল—দুটো দিকই মাপা হয়।', 'Measures both sides — mechanical health and the charging system.'),
                self::item('লিখিত ডায়াগনস্টিক রিপোর্ট ও খরচের এস্টিমেট', 'Written diagnostic report & cost estimate', 'কোড, কারণ, প্রয়োজনীয় পার্টস ও আনুমানিক খরচ—সব এক পাতায়।', 'Codes, cause, required parts and estimated cost on a single sheet.'),
                self::item('টেস্ট ড্রাইভে ফলাফল যাচাই', 'Verification on a test drive', 'মেরামতের পর টেস্ট ড্রাইভে সমস্যা পুরোপুরি গেছে কি না নিশ্চিত করা হয়।', 'After the repair, a test drive confirms the fault is fully gone.'),
            ],
            'pricingByVehicle' => self::pricing(1200, 1500, 1700),
            'processSteps' => self::processSteps(),
            'brands' => ['Bosch', 'Denso', 'Delphi', 'NGK', 'Toyota Genuine Parts'],
            'warrantyPolicy' => self::warrantyPolicy(),
            'faqs' => [
                self::faq(
                    'ডায়াগনস্টিকসে কতক্ষণ লাগে?',
                    'How long does diagnostics take?',
                    'সাধারণত ৩০–৯০ মিনিট; জটিল ইলেকট্রিক্যাল সমস্যায় একটু বেশি সময় লাগতে পারে।',
                    'Usually 30–90 minutes; complex electrical faults can take a little longer.',
                ),
                self::faq(
                    'স্ক্যানারে সমস্যা ধরা পড়লেই কি মেরামত করতে হবে?',
                    'Do I have to get the repair done here?',
                    'না। লিখিত রিপোর্ট নিয়ে আপনি সিদ্ধান্ত নেবেন—মেরামত এখানেই করাতে হবে না।',
                    'No. You get the written report and decide — you are not obliged to repair here.',
                ),
                self::faq(
                    'ডায়াগনস্টিক ফিতে মেরামতের খরচ ধরা থাকে?',
                    'Does the diagnostic fee cover repairs?',
                    'না, ডায়াগনস্টিক ফি আলাদা; মেরামত করালে রিপোর্ট ও এস্টিমেট অনুযায়ী আলাদা বিল হয়।',
                    'No, the diagnostic fee is separate; approved repairs are billed per the estimate.',
                ),
                self::faq(
                    'চেক-ইঞ্জিন লাইট জ্বলে থাকলে গাড়ি চালানো যাবে?',
                    'Can I drive with the check-engine light on?',
                    'লাইট স্থির থাকলে ধীরে ওয়ার্কশপে আনুন; জ্বলতে থাকলে বা লাল লাইট হলে গাড়ি থামিয়ে ফোন করুন।',
                    'If the light is steady, drive gently to us; if it flashes or another red warning appears, stop and call us.',
                ),
            ],
            'reviews' => [
                self::review(
                    'ফুয়াদ হোসেন',
                    'Fuad Hossain',
                    'Toyota Allion 2015',
                    5,
                    'দুই জায়গায় স্ক্যান করেও সমস্যা ধরতে পারেনি। এখানে লাইভ ডেটা দেখিয়ে কয়েলের দুর্বলতা বুঝিয়ে দিলেন—আগে ধারণাই ছিল না।',
                    'Two other places scanned it without luck. Here they showed me live data, pointed to a weak coil and explained it clearly.',
                ),
                self::review(
                    'নাফিসা আক্তার',
                    'Nafisa Akter',
                    'Honda Vezel 2017',
                    4,
                    'রিপোর্টটা খুব গোছানো ছিল, কোন সেন্সর কেন বদলাতে হবে তা সহজ ভাষায় বুঝিয়েছেন।',
                    'The report was well organised and they explained in plain language which sensor needed replacing and why.',
                ),
            ],
            'relatedSlugs' => ['full-synthetic-engine-oil-change', 'timing-belt-transmission', 'brake-suspension-service'],
            'metaTitle' => self::loc(
                'ইঞ্জিন ডায়াগনস্টিকস ও চেক-ইঞ্জিন লাইট পরীক্ষা',
                'Engine Diagnostics & Check-Engine Light Scan',
            ),
            'metaDescription' => self::loc(
                'OBD-II স্ক্যান, লাইভ ডেটা বিশ্লেষণ ও লিখিত রিপোর্টসহ ঢাকায় ইঞ্জিন ডায়াগনস্টিকস—সেডান, এসইউভি ও মাইক্রোবাসের মূল্য দেখুন।',
                'Engine diagnostics in Dhaka with OBD-II scan, live data analysis and a written report — see pricing for sedans, SUVs and microbuses.',
            ),
        ];

        $services['brake-suspension-service'] = [
            'slug' => 'brake-suspension-service',
            'title' => self::loc('ব্রেক ও সাসপেনশন সার্ভিস', 'Brake & Suspension Service'),
            'category' => self::loc('ব্রেক ও সাসপেনশন', 'Brakes & Suspension'),
            'shortDescription' => self::loc(
                'ব্রেক প্যাড, ডিস্ক, ফ্লুইড ও শক অ্যাবজর্বার—পুরো সিস্টেমের ইন্সপেকশন, দরকার হলে শুধু প্রয়োজনীয় পার্টস পরিবর্তন।',
                'Pads, discs, fluid and shock absorbers — a full-system inspection, and only the parts that truly need changing.',
            ),
            'bannerImage' => '/images/service-tyres.jpg',
            'bannerAlt' => self::loc(
                'চাকা খুলে ব্রেক ও সাসপেনশন সিস্টেম পরীক্ষা করছেন কারভাইসের মেকানিক',
                'A Carvice mechanic inspecting the brake and suspension system with the wheel removed',
            ),
            'estimatedTime' => self::loc('১–২ ঘণ্টা', '1–2 Hours'),
            'warranty' => $warranty,
            'priceFrom' => 2000,
            'rating' => ['average' => 4.8, 'count' => 112],
            'includedItems' => [
                self::item('ব্রেক প্যাড ও ডিস্ক ওয়্যার চেক', 'Brake pad & disc wear check', 'প্যাডের পুরুত্ব ও ডিস্কের গ্রুভ মেপে রিপোর্ট দেওয়া হয়।', 'Pad thickness and disc grooves are measured and reported.'),
                self::item('ব্রেক ফ্লুইড লেভেল ও লাইন ব্লিডিং', 'Brake fluid level & line bleeding', 'আর্দ্রতা ও ফুটন্ত পয়েন্ট দেখে ফ্লুইড ঠিক আছে কি না যাচাই।', 'Fluid condition checked for moisture and boiling point.'),
                self::item('ক্যালিপার ক্লিনিং ও লুব্রিকেশন', 'Caliper cleaning & lubrication', 'আটকে থাকা ক্যালিপার খুলে পরিষ্কার করে স্লাইড পিন গ্রিজ করা হয়।', 'Sticking calipers are cleaned and slide pins re-greased.'),
                self::item('শক অ্যাবজর্বার ও বুশিং ইন্সপেকশন', 'Shock absorber & bushing inspection', 'লিক, ফাটা বুশিং বা ঢিলা মাউন্ট থাকলে আগে জানানো হয়।', 'Leaks, split bushings or loose mounts are flagged before work.'),
                self::item('হুইল বিয়ারিং প্লে ও টর্ক চেক', 'Wheel bearing play & torque check', 'চাকা খুলে বিয়ারিং ও হুইল নাটের টর্ক মেনে টাইট করা হয়।', 'Bearings checked and wheel nuts torqued to spec on refit.'),
                self::item('রোড টেস্ট ও ব্রেক পারফরম্যান্স যাচাই', 'Road test & brake performance verification', 'কাজের পর রোড টেস্ট করে ব্রেকিং ও স্টিয়ারিং নিশ্চিত করা হয়।', 'A road test confirms braking feel and straight-line stability.'),
            ],
            'pricingByVehicle' => self::pricing(2000, 2800, 3200),
            'processSteps' => self::processSteps(),
            'brands' => ['Toyota Genuine Parts', 'Bosch', 'Brembo', 'KYB', 'ABS'],
            'warrantyPolicy' => self::warrantyPolicy(),
            'faqs' => [
                self::faq(
                    'ব্রেক প্যাড কখন বদলাতে হয়?',
                    'When do brake pads need replacing?',
                    'সাধারণত ২৫,০০০–৪০,০০০ কিমি বা প্যাডের পুরুত্ব ৩ মিমির নিচে নামলে; চিৎকার বা লম্বা ব্রেকিং হলে দ্রুত চেক করান।',
                    'Usually every 25,000–40,000 km or when pad thickness drops below 3 mm; get it checked sooner if you hear squealing.',
                ),
                self::faq(
                    'ব্রেক ফ্লুইড কতদিন পর বদলানো উচিত?',
                    'How often should brake fluid be changed?',
                    'প্রতি ২ বছর বা ৪০,০০০ কিমি; ফ্লুইড আর্দ্রতা শুষে নেয় বলে নির্দিষ্ট সময়ে বদলানো নিরাপদ।',
                    'Every two years or 40,000 km — brake fluid absorbs moisture over time, so changing it on schedule is safer.',
                ),
                self::faq(
                    'শুধু সামনের ব্রেক নাকি চার চাকাই চেক হয়?',
                    'Do you check all four brakes or only the front?',
                    'চার চাকার প্যাড, ডিস্ক, ক্যালিপার ও ফ্লুইড—পুরো সিস্টেমই চেক করা হয়।',
                    'All four wheels — pads, discs, calipers and fluid are all inspected.',
                ),
                self::faq(
                    'সাসপেনশনের সমস্যা কীভাবে বোঝা যায়?',
                    'How do I know my suspension needs work?',
                    'গর্তে গেলে ঠকঠক শব্দ, গাড়ি একদিকে ঝুঁকে পড়া বা টায়ার অসমান ক্ষয় হওয়া—এসব লক্ষণে চেক করান।',
                    'Knocking over bumps, the car leaning to one side or uneven tyre wear are signs worth checking.',
                ),
            ],
            'reviews' => [
                self::review(
                    'তানজিলা করিম',
                    'Tanzila Karim',
                    'Nissan X-Trail 2016',
                    5,
                    'ব্রেকের আওয়াজ নিয়ে গিয়েছিলাম। পুরো সিস্টেম চেক করে শুধু প্যাড বদলেছে, ডিস্ক ঠিক ছিল—বাড়তি খরচ হয়নি।',
                    'Went in for a brake noise. They checked everything, replaced only the pads and confirmed the discs were fine — no unnecessary cost.',
                ),
                self::review(
                    'রাশেদুল হক',
                    'Rashedul Haque',
                    'Toyota Harrier 2019',
                    4,
                    'সামনের শক অ্যাবজর্বার বদলানোর পর গাড়ি অনেক স্টেবল লাগছে। কাজের আগে দাম পরিষ্কার বলে দিয়েছিলেন।',
                    'After replacing the front shock absorbers the car feels far more stable. They gave a clear price before starting.',
                ),
            ],
            'relatedSlugs' => ['wheel-alignment', 'tyre-battery-electricals', 'full-synthetic-engine-oil-change'],
            'metaTitle' => self::loc(
                'ব্রেক ও সাসপেনশন সার্ভিসের দাম ঢাকা',
                'Brake & Suspension Service Price in Dhaka',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় ব্রেক প্যাড, ডিস্ক, ফ্লুইড ও সাসপেনশন চেকআপ—জেনুইন পার্টস, ফ্রি ইন্সপেকশন রিপোর্ট ও ৩০ দিনের ওয়ারেন্টি। দাম দেখুন।',
                'Brake pad, disc, fluid and suspension check-up in Dhaka — genuine parts, inspection report and 30-day warranty. See pricing.',
            ),
        ];

        $services['ac-repair'] = [
            'slug' => 'ac-repair',
            'title' => self::loc('কার এসি রিপেয়ার ও গ্যাস রিফিল', 'Car AC Repair & Gas Refill'),
            'category' => self::loc('এসি ও ক্লাইমেট', 'AC & Climate'),
            'shortDescription' => self::loc(
                'এসি ঠান্ডা না হলে বা গ্যাস কমে গেলে—লিক টেস্ট, কম্প্রেসর চেক, কয়েল পরিষ্কার ও সঠিক চার্জে রিফিল।',
                'Weak cooling or low gas? Leak test, compressor check, coil cleaning and a refill with the exact refrigerant charge.',
            ),
            'bannerImage' => '/images/hero-hood.jpg',
            'bannerAlt' => self::loc(
                'কারভাইস ওয়ার্কশপে গাড়ির ইঞ্জিন বে-তে এসি কম্পোনেন্ট পরীক্ষা করছেন টেকনিশিয়ান',
                'A technician checking AC components inside a car’s engine bay at the Carvice workshop',
            ),
            'estimatedTime' => self::loc('২–৩ ঘণ্টা', '2–3 Hours'),
            'warranty' => $warranty,
            'priceFrom' => 1800,
            'rating' => ['average' => 4.7, 'count' => 86],
            'includedItems' => [
                self::item('এসি পারফরম্যান্স ও ভেন্ট টেম্পারেচার টেস্ট', 'AC performance & vent temperature test', 'ভেন্টের বাতাসের তাপমাত্রা মেপে কুলিং ঠিক আছে কি না যাচাই।', 'Vent air temperature is measured to check real cooling performance.'),
                self::item('লিক ডিটেকশন (ডাই ও প্রেশার টেস্ট)', 'Leak detection (dye & pressure test)', 'গ্যাস কোথায় কমছে তা UV ডাই ও প্রেশার দিয়ে শনাক্ত করা হয়।', 'UV dye and pressure tests locate exactly where refrigerant is escaping.'),
                self::item('কম্প্রেসর, ক্লাচ ও কনডেনসার ইন্সপেকশন', 'Compressor, clutch & condenser inspection', 'কম্প্রেসরের শব্দ, ক্লাচ এনগেজমেন্ট ও ফ্যান অপারেশন চেক।', 'Compressor noise, clutch engagement and condenser fan operation checked.'),
                self::item('কেবিন ও কনডেনসার কয়েল ক্লিনিং', 'Cabin & condenser coil cleaning', 'ধুলো-জমা কয়েল পরিষ্কার করে এয়ারফ্লো ও কুলিং ফিরিয়ে আনা হয়।', 'Dust-blocked coils are cleaned to restore airflow and cooling.'),
                self::item('কেবিন ফিল্টার চেক / রিপ্লেস', 'Cabin filter check / replacement', 'বন্ধ ঘরে বাতাস পরিষ্কার রাখতে দরকার হলে ফিল্টার বদলানো হয়।', 'The filter is replaced when needed to keep cabin air clean.'),
                self::item('সঠিক রেফ্রিজারেন্ট রিফিল ও পারফরম্যান্স টেস্ট', 'Correct refrigerant refill & performance test', 'নির্মাতার নির্দেশিত পরিমাণ ও ধরনের গ্যাস ভরে ফাইনাল টেস্ট।', 'Charged with the manufacturer-specified type and amount, then retested.'),
            ],
            'pricingByVehicle' => self::pricing(1800, 2400, 2900),
            'processSteps' => self::processSteps(),
            'brands' => ['Denso', 'Sanden', 'Toyota Genuine Parts', 'Bosch', 'Valeo'],
            'warrantyPolicy' => self::warrantyPolicy(),
            'faqs' => [
                self::faq(
                    'এসি গ্যাস কতদিনে রিফিল করতে হয়?',
                    'How often does AC gas need a refill?',
                    'সিস্টেমে লিক না থাকলে সাধারণত ২–৩ বছরেই যথেষ্ট; ঘন ঘন গ্যাস কমলে লিক টেস্ট করানো দরকার।',
                    'If there is no leak, a refill usually lasts 2–3 years; frequent loss means a leak test is needed.',
                ),
                self::faq(
                    'শুধু গ্যাস দিলেই কি এসি ঠান্ডা হবে?',
                    'Will a gas refill alone fix my AC?',
                    'না সবসময় নয়—লিক, দুর্বল কম্প্রেসর বা ময়লা কয়েল থাকলে আগে সেগুলো ঠিক করা হয়, তারপর গ্যাস ভরা হয়।',
                    'Not always — leaks, a weak compressor or blocked coils are fixed first, then the system is charged.',
                ),
                self::faq(
                    'কত ধরনের গ্যাস ব্যবহার করা হয়?',
                    'Which refrigerant do you use?',
                    'গাড়ির মডেল অনুযায়ী R134a বা R1234yf—নির্মাতার স্পেসিফিকেশন মেনে সঠিক গ্যাস দেওয়া হয়।',
                    'R134a or R1234yf as per your car’s model, always matched to the manufacturer specification.',
                ),
                self::faq(
                    'এসি সার্ভিসে কত সময় লাগে?',
                    'How long does AC service take?',
                    'গ্যাস রিফিল ও ক্লিনিংয়ে ২–৩ ঘণ্টা; বড় মেরামতের ক্ষেত্রে ১ দিন পর্যন্ত লাগতে পারে।',
                    '2–3 hours for a refill and clean; major repairs can take up to a day.',
                ),
            ],
            'reviews' => [
                self::review(
                    'মেহেদী হাসান',
                    'Mehedi Hasan',
                    'Toyota Corolla Axio 2017',
                    5,
                    'গ্যাস দিয়েও ঠান্ডা হচ্ছিল না। ওরা লিক টেস্ট করে কুলিং কয়েলে লিক ধরিয়ে দিয়েছে, তারপর ঠিকমতো রিপেয়ার করে গ্যাস দিয়েছে। এখন এসি বরফের মতো ঠান্ডা।',
                    'A plain refill hadn’t fixed the cooling. They ran a leak test, found a leak in the cooling coil, repaired it properly and refilled — ice cold now.',
                ),
                self::review(
                    'সুমাইয়া ইসলাম',
                    'Sumaiya Islam',
                    'Honda Fit 2015',
                    4,
                    'কয়েল ক্লিনিংয়ের পর বাতাসের দুর্গন্ধ চলে গেছে, ঠান্ডাও ভালো। একটু وقت লেগেছে তবে কাজ নিখুঁত।',
                    'The musty smell is gone after coil cleaning and cooling is strong. It took a while, but the job was spot on.',
                ),
            ],
            'relatedSlugs' => ['engine-diagnostics-repair', 'full-synthetic-engine-oil-change', 'car-wash-detailing'],
            'metaTitle' => self::loc(
                'কার এসি রিপেয়ার ও গ্যাস রিফিলের দাম ঢাকা',
                'Car AC Repair & Gas Refill Price in Dhaka',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় কার এসি সার্ভিস—লিক টেস্ট, কয়েল ক্লিনিং, কম্প্রেসর চেক ও সঠিক রেফ্রিজারেন্ট রিফিল। সেডান, এসইউভি ও মাইক্রোবাসের মূল্য দেখুন।',
                'Car AC service in Dhaka — leak test, coil cleaning, compressor check and correct refrigerant refill. See sedan, SUV and microbus pricing.',
            ),
        ];

        $services['wheel-alignment'] = [
            'slug' => 'wheel-alignment',
            'title' => self::loc('হুইল অ্যালাইনমেন্ট ও ব্যালান্সিং', 'Wheel Alignment & Balancing'),
            'category' => self::loc('টায়ার ও হুইল', 'Tyres & Wheels'),
            'shortDescription' => self::loc(
                'কম্পিউটারাইজড অ্যালাইনমেন্ট ও হুইল ব্যালান্সিং—স্টিয়ারিং টান, অসমান টায়ার ক্ষয় আর কম্পন কমিয়ে আনুন।',
                'Computerised alignment and wheel balancing — fix steering pull, uneven tyre wear and highway vibration.',
            ),
            'bannerImage' => '/images/services/wheel-alignment.jpg',
            'bannerAlt' => self::loc(
                'হুইল অ্যালাইনমেন্ট সেন্সর লাগিয়ে গাড়ির চাকা মাপছেন কারভাইসের টেকনিশিয়ান',
                'A Carvice technician measuring a wheel with an alignment sensor attached',
            ),
            'estimatedTime' => self::loc('৪৫–৬০ মিনিট', '45–60 Mins'),
            'warranty' => $warranty,
            'priceFrom' => 1200,
            'rating' => ['average' => 4.8, 'count' => 74],
            'includedItems' => [
                self::item('কম্পিউটারাইজড ৪-হুইল অ্যালাইনমেন্ট', 'Computerised 4-wheel alignment', 'চার চাকার রিডিং মেশিনে মেপে নির্মাতার রেঞ্জের মধ্যে আনা হয়।', 'All four wheels are measured and set within the manufacturer’s range.'),
                self::item('ক্যাম্বার, কাস্টার ও টো অ্যাঙ্গেল সমন্বয়', 'Camber, caster & toe angle adjustment', 'প্রতিটি অ্যাঙ্গেলের আগে-পরে রিডিং আপনাকে দেখানো হয়।', 'Before-and-after readings for every angle are shared with you.'),
                self::item('হুইল ব্যালান্সিং (৪ চাকা)', 'Wheel balancing (all 4 wheels)', 'হুইলের ওজন সমন্বয় করে হাইওয়ে কম্পন দূর করা হয়।', 'Wheel weights are balanced to remove highway-speed vibration.'),
                self::item('টায়ার প্রেশার ও ট্রেড ওয়্যার চেক', 'Tyre pressure & tread wear check', 'অসমান ক্ষয়ের ধরন দেখে সাসপেনশনের সমস্যাও আন্দাজ করা হয়।', 'Uneven wear patterns also help us spot suspension issues.'),
                self::item('স্টিয়ারিং ও সাসপেনশন প্লে ইন্সপেকশন', 'Steering & suspension play inspection', 'অ্যালাইনমেন্টের আগে । জয়েন্ট থাকলে জানানো হয়।', 'Loose joints are flagged before alignment begins.'),
                self::item('অ্যালাইনমেন্টের পর রোড টেস্ট', 'Post-alignment road test', 'স্টিয়ারিং সোজা ও কম্পনমুক্ত কি না রোড টেস্টে নিশ্চিত।', 'A road test confirms the steering is centred and vibration-free.'),
            ],
            'pricingByVehicle' => self::pricing(1200, 1600, 1900),
            'processSteps' => self::processSteps(),
            'brands' => ['Hunter', 'Bosch', 'Michelin', 'Yokohama', 'Maxxis'],
            'warrantyPolicy' => self::warrantyPolicy(),
            'faqs' => [
                self::faq(
                    'হুইল অ্যালাইনমেন্ট কতদিন পর করানো উচিত?',
                    'How often should wheel alignment be done?',
                    'প্রতি ৬ মাস বা ১০,০০০ কিমি পর—এবং বড় গর্তে ধাক্কা লাগলে বা টায়ার বদলানোর পর অবশ্যই করান।',
                    'Every 6 months or 10,000 km — and always after a hard pothole hit or a tyre change.',
                ),
                self::faq(
                    'অ্যালাইনমেন্ট লাগবে কি না বুঝব কীভাবে?',
                    'How do I know alignment is needed?',
                    'স্টিয়ারিং ছেড়ে দিলে গাড়ি একদিকে টানলে, সোজা রাস্তায় স্টিয়ারিং বাঁকা থাকলে বা টায়ার একপাশে বেশি ক্ষয় হলে।',
                    'If the car pulls when you release the steering, the wheel sits off-centre on a straight road, or tyres wear on one edge.',
                ),
                self::faq(
                    'ব্যালান্সিং আর অ্যালাইনমেন্ট কি একই জিনিস?',
                    'Are balancing and alignment the same thing?',
                    'না—ব্যালান্সিং হুইল ঘোরার কম্পন ঠিক করে, অ্যালাইনমেন্ট চাকার কৌণিক অবস্থান ঠিক করে। দুটোই আলাদা।',
                    'No — balancing fixes vibration from spinning wheels, alignment sets wheel angles. They are different jobs.',
                ),
                self::faq(
                    'অ্যালাইনমেন্টের পর টেস্ট ড্রাইভ করা হয়?',
                    'Is a test drive done afterwards?',
                    'হ্যাঁ, কাজের পর রোড টেস্ট করে স্টিয়ারিং সোজা ও কম্পনমুক্ত আছে কি না নিশ্চিত করা হয়।',
                    'Yes — a road test confirms the steering is centred and vibration-free.',
                ),
            ],
            'reviews' => [
                self::review(
                    'আরিফুল ইসলাম',
                    'Ariful Islam',
                    'Toyota Noah 2014',
                    5,
                    'হাইওয়েতে স্টিয়ারিং কাঁপত। ব্যালান্সিং আর অ্যালাইনমেন্টের পর একদম স্মুথ—আগে-পরে রিডিংও দেখিয়েছে।',
                    'The steering used to shake on the highway. After balancing and alignment it is perfectly smooth — they showed the before/after readings too.',
                ),
                self::review(
                    'নুসরাত ফেরদৌস',
                    'Nusrat Ferdous',
                    'Suzuki Swift 2019',
                    4,
                    'কাজ দ্রুত হয়েছে, ৪৫ মিনিটেই শেষ। দামটাও ঠিক ছিল।',
                    'Quick job, done in about 45 minutes, and the price was fair.',
                ),
            ],
            'relatedSlugs' => ['tyre-battery-electricals', 'brake-suspension-service', 'full-synthetic-engine-oil-change'],
            'metaTitle' => self::loc(
                'হুইল অ্যালাইনমেন্ট ও ব্যালান্সিংয়ের দাম ঢাকা',
                'Wheel Alignment & Balancing Price in Dhaka',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় কম্পিউটারাইজড হুইল অ্যালাইনমেন্ট ও ৪-হুইল ব্যালান্সিং—স্টিয়ারিং টান ও কম্পন দূর করুন। সেডান, এসইউভি ও মাইক্রোবাসের মূল্য দেখুন।',
                'Computerised wheel alignment and 4-wheel balancing in Dhaka — fix steering pull and vibration. See sedan, SUV and microbus pricing.',
            ),
        ];

        $services['car-wash-detailing'] = [
            'slug' => 'car-wash-detailing',
            'title' => self::loc('কার ওয়াশ ও ইন্টেরিয়র ডিটেইলিং', 'Car Wash & Interior Detailing'),
            'category' => self::loc('ক্লিনিং ও ডিটেইলিং', 'Cleaning & Detailing'),
            'shortDescription' => self::loc(
                'ফোম ওয়াশ থেকে ইন্টেরিয়র ডিপ ক্লিন—বাইরের ধুলা, ভেতরের দাগ আর দুর্গন্ধ দূর করে নতুনের অনুভূতি।',
                'From foam wash to deep interior cleaning — remove road dust, stains and odour for that just-new feel.',
            ),
            'bannerImage' => '/images/service-wash.jpg',
            'bannerAlt' => self::loc(
                'ওয়াশ জোনে ফোম ও প্রেশার ওয়াশার দিয়ে গাড়ি ধুচ্ছেন কারভাইসের টেকনিশিয়ান',
                'A Carvice technician foam-washing a car with a pressure washer in the wash zone',
            ),
            'estimatedTime' => self::loc('৯০ মিনিট', '90 Mins'),
            'warranty' => $warranty,
            'priceFrom' => 1500,
            'rating' => ['average' => 4.8, 'count' => 142],
            'includedItems' => [
                self::item('প্রেশার রিন্স ও স্নো-ফোম ওয়াশ', 'Pressure rinse & snow-foam wash', 'পেইন্টে স্ক্র্যাচ না লাগিয়ে ধুলা ও কাদা নরম করে ধোয়া হয়।', 'Dirt and mud are loosened safely without scratching the paint.'),
                self::item('হুইল ও টায়ার ক্লিনিং', 'Wheel & tyre cleaning', 'ব্রেক ডাস্ট ও কাদা আলাদা ব্রাশে পরিষ্কার করা হয়।', 'Brake dust and mud are cleaned with dedicated brushes.'),
                self::item('ইন্টেরিয়র ভ্যাকুয়াম ও ম্যাট ক্লিন', 'Interior vacuum & mat cleaning', 'সিটের ফাঁক, ফ্লোর ম্যাট ও ডিকি ভ্যাকুয়াম করা হয়।', 'Seat gaps, floor mats and the boot are fully vacuumed.'),
                self::item('ড্যাশবোর্ড ও ভিনাইল কন্ডিশনিং', 'Dashboard & vinyl conditioning', 'ডাস্ট ফ্রি ফিনিশ ও ইউভি প্রোটেকশন দেওয়া হয়।', 'Dust-free finish with UV protection applied.'),
                self::item('গ্লাস ক্লিনিং (ভেতর-বাহির)', 'Glass cleaning (inside & out)', 'দাগ ও ফিঙ্গারপ্রিন্ট ছাড়া ঝকঝকে গ্লাস।', 'Streak-free glass inside and out.'),
                self::item('টায়ার শাইন ও ফাইনাল ইন্সপেকশন', 'Tyre shine & final inspection', 'শুকনো গাড়িটি সুপারভাইজার মিলিয়ে চূড়ান্ত ছাড়পত্র দেন।', 'The dry car is checked by a supervisor before handover.'),
            ],
            'pricingByVehicle' => self::pricing(1500, 1900, 2300),
            'processSteps' => self::processSteps(),
            'brands' => ['3M', 'Meguiar’s', 'Sonax', 'Würth', 'Toyota Genuine Parts'],
            'warrantyPolicy' => self::warrantyPolicy(),
            'faqs' => [
                self::faq(
                    'ডিটেইলিং ওয়াশ আর সাধারণ ওয়াশের পার্থক্য কী?',
                    'How is detailing different from a regular wash?',
                    'সাধারণ ওয়াশে বাইরের ধুলা যায়; ডিটেইলিংয়ে ইন্টেরিয়র ডিপ ক্লিন, সিট ও কার্পেট স্পট ট্রিটমেন্ট এবং পেইন্ট ফিনিশিং যুক্ত হয়।',
                    'A regular wash cleans the outside; detailing adds deep interior cleaning, seat and carpet spot treatment and paint finishing.',
                ),
                self::faq(
                    'ওয়াশে কত সময় লাগে?',
                    'How long does the wash take?',
                    'সাধারণ ওয়াশ ও ইন্টেরিয়র ক্লিন মিলে প্রায় ৯০ মিনিট; অ্যাপয়েন্টমেন্ট নিলে অপেক্ষা কম হয়।',
                    'Around 90 minutes for the wash plus interior clean; booking ahead keeps the wait short.',
                ),
                self::faq(
                    'বৃষ্টির পর কি ওয়াশ করানো দরকার?',
                    'Should I wash after rain?',
                    'হ্যাঁ—বৃষ্টির পানি ও ধুলো মিলে পেইন্টে দাগ ফেলে; শুকিয়ে গেলে ক্লিন করা কঠিন হয়।',
                    'Yes — rainwater mixed with dust stains paint and gets harder to remove once dry.',
                ),
                self::faq(
                    'ইঞ্জিন বে ক্লিন করা হয় কি?',
                    'Do you clean the engine bay?',
                    'চাহিদা অনুযায়ী আলাদা ইঞ্জিন বে ক্লিনিং যোগ করা যায়; ওয়াশ প্যাকেজে এটি অন্তর্ভুক্ত নয়।',
                    'Engine bay cleaning can be added on request; it is not part of the standard wash package.',
                ),
            ],
            'reviews' => [
                self::review(
                    'সাবরিনা আহমেদ',
                    'Sabrina Ahmed',
                    'Toyota Corolla 2019',
                    5,
                    'ভেতরের সিটের দাগ পুরোপুরি উঠেছে, গাড়িতে তামাকের গন্ধও নেই। কাজের আগে-পরে ছবি পাঠিয়েছে।',
                    'Every seat stain came out and the old smoke smell is gone. They sent before-and-after photos.',
                ),
                self::review(
                    'তানভীর আহমেদ',
                    'Tanvir Ahmed',
                    'Honda CR-V 2016',
                    4,
                    'বাইরের ফিনিশ দারুণ, তবে ভিড়ের দিনে একটু দেরি হয়েছে।',
                    'The exterior finish is excellent, though there was a slight delay on a busy day.',
                ),
            ],
            'relatedSlugs' => ['full-synthetic-engine-oil-change', 'ac-repair', 'wheel-alignment'],
            'metaTitle' => self::loc(
                'কার ওয়াশ ও ইন্টেরিয়র ডিটেইলিং দাম ঢাকা',
                'Car Wash & Interior Detailing Price in Dhaka',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় ফোম ওয়াশ, ইন্টেরিয়র ডিপ ক্লিন ও ডিটেইলিং প্যাকেজ—সেডান, এসইউভি ও মাইক্রোবাসের মূল্য ও সময় দেখুন।',
                'Foam wash, deep interior cleaning and detailing packages in Dhaka — see pricing and duration for sedans, SUVs and microbuses.',
            ),
        ];

        $services['tyre-battery-electricals'] = [
            'slug' => 'tyre-battery-electricals',
            'title' => self::loc('টায়ার, ব্যাটারি ও ইলেকট্রিক্যাল সার্ভিস', 'Tyre, Battery & Electrical Service'),
            'category' => self::loc('টায়ার, ব্যাটারি ও ইলেকট্রিক্যাল', 'Tyres, Battery & Electricals'),
            'shortDescription' => self::loc(
                'টায়ার পরিবর্তন, প্রেশার ও ব্যাটারি হেলথ টেস্ট থেকে স্টার্টার ও লাইটিং—ইলেকট্রিক্যাল ছোট সমস্যা বড় হওয়ার আগেই সমাধান।',
                'From tyre changes, pressure and battery health tests to starters and lighting — fix electrical niggles before they grow.',
            ),
            'bannerImage' => '/images/services/tyre-service.jpg',
            'bannerAlt' => self::loc(
                'কারভাইস ওয়ার্কশপে গাড়ির চাকায় এয়ার প্রেশার দিচ্ছেন টেকনিশিয়ান',
                'A Carvice technician inflating a car tyre to the correct pressure in the workshop',
            ),
            'estimatedTime' => self::loc('৩০–৬০ মিনিট', '30–60 Mins'),
            'warranty' => $warranty,
            'priceFrom' => 800,
            'rating' => ['average' => 4.7, 'count' => 64],
            'includedItems' => [
                self::item('ব্যাটারি হেলথ, ভোল্টেজ ও চার্জিং টেস্ট', 'Battery health, voltage & charging test', 'ডিজিটাল টেস্টারে ব্যাটারির সিএসি ও অল্টারনেটর আউটপুট মাপা হয়।', 'Digital tester measures battery CCA and alternator output.'),
                self::item('টার্মিনাল ক্লিনিং ও কানেকশন চেক', 'Terminal cleaning & connection check', 'জমে থাকা সালফেট পরিষ্কার করে টার্মিনাল শক্ত করা হয়।', 'Sulphate build-up is cleaned and terminals tightened.'),
                self::item('টায়ার প্রেশার, ট্রেড ও স্পেয়ার চেক', 'Tyre pressure, tread & spare check', 'মডেল অনুযায়ী সঠিক প্রেশার ও স্পেয়ার টায়ারের অবস্থা দেখা হয়।', 'Correct pressures for your model plus spare tyre condition.'),
                self::item('টায়ার রোটেশন ও পাংচার রিপেয়ার', 'Tyre rotation & puncture repair', 'সমান ক্ষয়ের জন্য রোটেশন ও নিরাপদ পাংচার মেরামত।', 'Rotation for even wear and safe puncture repairs.'),
                self::item('স্টার্টার, অল্টারনেটর ও ফিউজ ইন্সপেকশন', 'Starter, alternator & fuse inspection', 'স্টার্টিং দেরি বা ব্যাটারি বারবার ডেড হলে কারণ খোঁজা হয়।', 'Slow cranking or repeated flat batteries are traced to the source.'),
                self::item('হেডলাইট, ইন্ডিকেটর ও হর্ন চেক', 'Headlight, indicator & horn check', 'সব লাইটের উজ্জ্বলতা ও কানেকশন যাচাই করা হয়।', 'Brightness and connections of every light are checked.'),
            ],
            'pricingByVehicle' => self::pricing(800, 1000, 1200),
            'processSteps' => self::processSteps(),
            'brands' => ['Exide', 'Lucas', 'Varta', 'Dunlop', 'Bridgestone'],
            'warrantyPolicy' => self::warrantyPolicy(),
            'faqs' => [
                self::faq(
                    'ব্যাটারি কখন বদলাতে হয়?',
                    'When should a car battery be replaced?',
                    'সাধারণত ২–৩ বছর; সকালে স্টার্ট ধীর হলে বা হেলথ টেস্টে ৬০%-এর নিচে নামলে বদলানো ভালো।',
                    'Usually every 2–3 years, or sooner if morning starts feel sluggish or a health test reads below 60%.',
                ),
                self::faq(
                    'গাড়িতে কি ব্যাটারি চার্জ করে দেওয়া যায়?',
                    'Can you recharge my battery?',
                    'হ্যাঁ, ডিভাইস দিয়ে টেস্ট করে দুর্বল হলে চার্জ দেওয়া হয়; সম্পূর্ণ ডেড হলে বদলানোর পরামর্শ দেওয়া হয়।',
                    'Yes — we test it with a device and charge a weak battery; a fully dead one is usually better replaced.',
                ),
                self::faq(
                    'পাংচার মেরামত করা যায় নাকি টায়ার বদলাতে হবে?',
                    'Can punctures be repaired or is a replacement needed?',
                    'ট্রেডের ওপরের ছোট পাংচার নিরাপদে রিপেয়ার করা যায়; সাইডওয়ালের ক্ষতি হলে বদলানোই নিরাপদ।',
                    'Small punctures in the tread can be repaired safely; sidewall damage calls for a replacement.',
                ),
                self::faq(
                    'টায়ারের প্রেশার কত রাখা উচিত?',
                    'What tyre pressure should I run?',
                    'গাড়ির দরজার পাশের স্টিকারে উল্লেখ থাকা প্রেশারই সঠিক; আমরা মডেল অনুযায়ী মিলিয়ে সেট করে দিই।',
                    'The figure on the sticker by the driver’s door is correct; we set it to your model’s spec.',
                ),
            ],
            'reviews' => [
                self::review(
                    'শাহরিয়ার কবির',
                    'Shahriar Kabir',
                    'Toyota Allion 2012',
                    5,
                    'হঠাৎ ব্যাটারি ডেড। কল করার ৪০ মিনিটের মধ্যে এসে জাম্প স্টার্ট দিয়ে হেলথ টেস্ট করে নতুন ব্যাটারি বসিয়ে দিয়েছে।',
                    'The battery died suddenly. Within 40 minutes of calling they arrived, jump-started it, tested the health and fitted a new battery.',
                ),
                self::review(
                    'রুমানা পারভীন',
                    'Rumana Parvin',
                    'Honda City 2018',
                    4,
                    'টায়ারের প্রেশার আর হেডলাইট চেক করা হলো, দাম খুবই রিজনেবল।',
                    'Got tyre pressure and headlights checked — very reasonable price.',
                ),
            ],
            'relatedSlugs' => ['wheel-alignment', 'brake-suspension-service', 'engine-diagnostics-repair'],
            'metaTitle' => self::loc(
                'কার ব্যাটারি, টায়ার ও ইলেকট্রিক্যাল সার্ভিস ঢাকা',
                'Car Battery, Tyre & Electrical Service in Dhaka',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় ব্যাটারি হেলথ টেস্ট, টায়ার প্রেশার, পাংচার রিপেয়ার ও ইলেকট্রিক্যাল চেক—সেডান, এসইউভি ও মাইক্রোবাসের মূল্য দেখুন।',
                'Battery health test, tyre pressure, puncture repair and electrical checks in Dhaka — see sedan, SUV and microbus pricing.',
            ),
        ];

        $services['timing-belt-transmission'] = [
            'slug' => 'timing-belt-transmission',
            'title' => self::loc('টাইমিং বেল্ট ও ট্রান্সমিশন সার্ভিস', 'Timing Belt & Transmission Service'),
            'category' => self::loc('ট্রান্সমিশন', 'Transmission'),
            'shortDescription' => self::loc(
                'নির্মাতার সূচি অনুযায়ী টাইমিং বেল্ট, ক্লাচ ও গিয়ারবক্স সার্ভিস—বড় ইঞ্জিন ক্ষতি এড়াতে সময়মতো প্রতিস্থাপন।',
                'Timing belt, clutch and gearbox service on the manufacturer’s schedule — timely replacement prevents major engine damage.',
            ),
            'bannerImage' => '/images/service-belts.jpg',
            'bannerAlt' => self::loc(
                'গাড়ির ইঞ্জিনের বেল্ট ও পুলি সিস্টেম পরীক্ষা করছেন কারভাইসের টেকনিশিয়ান',
                'A Carvice technician inspecting the belt and pulley system of a car engine',
            ),
            'estimatedTime' => self::loc('২–৪ ঘণ্টা', '2–4 Hours'),
            'warranty' => $warranty,
            'priceFrom' => 4500,
            'rating' => ['average' => 4.8, 'count' => 57],
            'includedItems' => [
                self::item('টাইমিং বেল্ট ও টেনশনারের অবস্থা যাচাই', 'Timing belt & tensioner condition check', 'ফাটল, শিথিলতা বা তেলের দাগ—সবই কাজ শুরুর আগে চেক।', 'Cracks, slack or oil contamination are all checked before work.'),
                self::item('নির্মাতার সূচি অনুযায়ী বেল্ট ও ওয়াটার পাম্প পরিবর্তন', 'Belt & water pump replacement per schedule', 'বেল্ট খুলে ফেলার সময় ওয়াটার পাম্প ও সিল একসাথে দেখা হয়।', 'While the belt is off, the water pump and seals are inspected together.'),
                self::item('ক্লাচ প্লেট, প্রেশার প্লেট ও রিলিজ বেয়ারিং চেক', 'Clutch plate, pressure plate & release bearing check', 'ক্লাচ খোলার সময় তিনটি পার্টসই আলাদা করে মাপা হয়।', 'All three components are measured separately when the clutch is opened.'),
                self::item('গিয়ারবক্স ও ট্রান্সমিশন ফ্লুইড লেভেল চেক', 'Gearbox & transmission fluid level check', 'ফ্লুইডের রঙ ও লেভেল দেখে দরকার হলে পরিবর্তন।', 'Fluid colour and level checked, changed if needed.'),
                self::item('মাউন্ট ও শাফট জয়েন্ট ইন্সপেকশন', 'Mount & shaft joint inspection', 'ইঞ্জিন মাউন্ট ও ড্রাইভশাফটের গামা বা প্লে পরীক্ষা।', 'Engine mounts and driveshaft boots or play are examined.'),
                self::item('রোড টেস্ট ও শিফটিং পারফরম্যান্স যাচাই', 'Road test & gear-shift performance check', 'প্রতিটি গিয়ারে শিফটিং ও ক্লাচ ফিল যাচাই করা হয়।', 'Gear changes and clutch feel are verified through the range.'),
            ],
            'pricingByVehicle' => self::pricing(4500, 5800, 6500),
            'processSteps' => self::processSteps(),
            'brands' => ['Toyota Genuine Parts', 'Gates', 'Aisin', 'Exedy', 'Castrol'],
            'warrantyPolicy' => self::warrantyPolicy(),
            'faqs' => [
                self::faq(
                    'টাইমিং বেল্ট কখন বদলানো উচিত?',
                    'When should the timing belt be replaced?',
                    'সাধারণত ৬০,০০০–১০০,০০০ কিমি বা ৫–৭ বছর; মডেলভেদে ভিন্ন হয়, তাই ম্যানুয়াল দেখে নিশ্চিত করুন।',
                    'Usually at 60,000–100,000 km or 5–7 years; it varies by model, so check your manual.',
                ),
                self::faq(
                    'বেল্ট ছিঁড়ে গেলে কী ক্ষতি হয়?',
                    'What happens if a timing belt snaps?',
                    'চলন্ত অবস্থায় বেল্ট ছিঁড়লে ভ্যালভ ও পিস্টনের সংঘর্ষে বড় ইঞ্জিন ক্ষতি হতে পারে—তাই সময়মতো বদলানো জরুরি।',
                    'A broken belt while driving can cause valves to hit pistons and severely damage the engine — that is why scheduled replacement matters.',
                ),
                self::faq(
                    'ক্লাচ কখন বদলাতে হয়?',
                    'How do I know the clutch needs replacing?',
                    'ক্লাচ স্লিপ হওয়া, গিয়ার ধরতে কষ্ট বা পোড়া গন্ধ—এসব লক্ষণ দেখা দিলে চেক করান।',
                    'Clutch slip, difficulty engaging gears or a burnt smell are signs to get it checked.',
                ),
                self::faq(
                    'সার্ভিসে কতক্ষণ লাগে?',
                    'How long does the job take?',
                    'টাইমিং বেল্টে ২–৪ ঘণ্টা; ক্লাচ বা গিয়ারবক্সের কাজে ১ দিন পর্যন্ত লাগতে পারে।',
                    '2–4 hours for a timing belt; clutch or gearbox work can take up to a day.',
                ),
            ],
            'reviews' => [
                self::review(
                    'কাজী নাজমুল',
                    'Kazi Nazmul',
                    'Toyota Corolla 2014',
                    5,
                    '৮০ হাজার কিমিতে টাইমিং বেল্ট বদলালাম। ওয়াটার পাম্পসহ পরিবর্তন করে পুরোনো পার্টসগুলো দেখিয়ে দিয়েছে।',
                    'Replaced the timing belt at 80,000 km. They changed the water pump too and showed me all the old parts.',
                ),
                self::review(
                    'ইমরান খান',
                    'Imran Khan',
                    'Honda Civic 2016',
                    4,
                    'ক্লাচ বদলানোর পর গিয়ার একদম স্মুথ। সময়ের চেয়ে একটু বেশি লেগেছিল।',
                    'Gear shifts are butter-smooth after the clutch replacement; it took a little longer than quoted.',
                ),
            ],
            'relatedSlugs' => ['engine-diagnostics-repair', 'full-synthetic-engine-oil-change', 'brake-suspension-service'],
            'metaTitle' => self::loc(
                'টাইমিং বেল্ট ও ক্লাচ/ট্রান্সমিশন সার্ভিস ঢাকা',
                'Timing Belt & Clutch/Transmission Service in Dhaka',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় টাইমিং বেল্ট, ক্লাচ ও গিয়ারবক্স সার্ভিস—নির্মাতার সূচি ও জেনুইন পার্টসসহ। সেডান, এসইউভি ও মাইক্রোবাসের মূল্য দেখুন।',
                'Timing belt, clutch and gearbox service in Dhaka with manufacturer schedules and genuine parts. See pricing for sedans, SUVs and microbuses.',
            ),
        ];

        return $services;
    }
}
