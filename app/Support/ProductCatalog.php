<?php

namespace App\Support;

final class ProductCatalog
{
    /**
     * @var array<string, array<string, mixed>>|null
     */
    private static ?array $products = null;

    /**
     * @return array<string, array<string, mixed>>
     */
    public static function all(): array
    {
        return self::$products ??= self::build();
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
            fn (array $product): array => self::summary($product),
            self::all(),
        ));
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function related(string $slug, int $limit = 4): array
    {
        $all = self::all();
        $product = $all[$slug] ?? null;

        if ($product === null) {
            return [];
        }

        return self::resolve($product['relatedSlugs'], $slug, $limit);
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function frequentlyBought(string $slug): array
    {
        $all = self::all();
        $product = $all[$slug] ?? null;

        if ($product === null) {
            return [];
        }

        return self::resolve($product['frequentlyBought'], $slug, 3);
    }

    /**
     * @param  list<string>  $slugs
     * @return list<array<string, mixed>>
     */
    private static function resolve(array $slugs, string $currentSlug, int $limit): array
    {
        $all = self::all();
        $resolved = [];

        foreach ($slugs as $itemSlug) {
            if ($itemSlug === $currentSlug || ! isset($all[$itemSlug])) {
                continue;
            }

            $resolved[] = self::summary($all[$itemSlug]);
        }

        return array_slice($resolved, 0, $limit);
    }

    /**
     * @param  array<string, mixed>  $product
     * @return array<string, mixed>
     */
    private static function summary(array $product): array
    {
        return [
            'slug' => $product['slug'],
            'name' => $product['name'],
            'brand' => $product['brand'],
            'sku' => $product['sku'],
            'category' => $product['category'],
            'price' => $product['price'],
            'discountPrice' => $product['discountPrice'],
            'stockStatus' => $product['stockStatus'],
            'stockCount' => $product['stockCount'],
            'image' => $product['images'][0]['src'],
            'imageAlt' => $product['images'][0]['alt'],
            'rating' => $product['rating'],
        ];
    }

    /**
     * @return array{bn: string, en: string}
     */
    private static function loc(string $bn, string $en): array
    {
        return ['bn' => $bn, 'en' => $en];
    }

    /**
     * @param  list<array{0: string, 1: string}>  $alts
     * @return list<array{src: string, alt: array{bn: string, en: string}}>
     */
    private static function images(string $slug, array $alts): array
    {
        $images = [];

        foreach ($alts as $index => [$bn, $en]) {
            $images[] = [
                'src' => "/images/products/{$slug}/".($index + 1).'.svg',
                'alt' => self::loc($bn, $en),
            ];
        }

        return $images;
    }

    /**
     * @return array{label: array{bn: string, en: string}, value: array{bn: string, en: string}}
     */
    private static function spec(string $labelBn, string $labelEn, string $valueBn, string $valueEn): array
    {
        return [
            'label' => self::loc($labelBn, $labelEn),
            'value' => self::loc($valueBn, $valueEn),
        ];
    }

    /**
     * @return array{bn: string, en: string}
     */
    private static function point(string $bn, string $en): array
    {
        return self::loc($bn, $en);
    }

    /**
     * @return array{name: array{bn: string, en: string}, car: array{bn: string, en: string}, rating: int, date: string, comment: array{bn: string, en: string}}
     */
    private static function review(string $bnName, string $enName, string $car, int $rating, string $date, string $bnComment, string $enComment): array
    {
        return [
            'name' => self::loc($bnName, $enName),
            'car' => self::loc($car, $car),
            'rating' => $rating,
            'date' => $date,
            'comment' => self::loc($bnComment, $enComment),
        ];
    }

    /**
     * @return array{delivery: array{charge: int, eta: array{bn: string, en: string}, note: array{bn: string, en: string}}, fitting: array{charge: int, time: array{bn: string, en: string}, note: array{bn: string, en: string}}}
     */
    private static function fulfillment(int $fittingCharge = 300, string $fittingTimeBn = '৩০–৪৫ মিনিট', string $fittingTimeEn = '30–45 mins'): array
    {
        return [
            'delivery' => [
                'charge' => 60,
                'eta' => self::loc('ঢাকার ভেতরে ১–২ কর্মদিবস', '1–2 working days inside Dhaka'),
                'note' => self::loc('৳৫,০০০+ অর্ডারে ডেলিভারি ফ্রি', 'Free delivery on orders over ৳5,000'),
            ],
            'fitting' => [
                'charge' => $fittingCharge,
                'time' => self::loc($fittingTimeBn, $fittingTimeEn),
                'note' => self::loc('সার্ভিস সেন্টারে ফিটিংয়ের আগে স্লট বুক করুন।', 'Book a slot before bringing your car for fitting.'),
            ],
        ];
    }

    /**
     * @param  list<array{0: string, 1: string}>  $points
     * @return array{title: array{bn: string, en: string}, points: list<array{bn: string, en: string}>}
     */
    private static function policy(string $bnTitle, string $enTitle, array $points): array
    {
        return [
            'title' => self::loc($bnTitle, $enTitle),
            'points' => array_map(fn (array $point): array => self::loc($point[0], $point[1]), $points),
        ];
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private static function build(): array
    {
        $products = [];

        $products['mobil-1-5w30-engine-oil-4l'] = self::oilProduct();
        $products['ceramic-brake-pad-set-front'] = self::brakeProduct();
        $products['agm-car-battery-70ah'] = self::batteryProduct();
        $products['cabin-air-filter-pm25'] = self::filterProduct();
        $products['iridium-spark-plug-set-4'] = self::plugProduct();
        $products['frameless-wiper-blade-pair'] = self::wiperProduct();

        return $products;
    }

    /**
     * @return array<string, mixed>
     */
    private static function oilProduct(): array
    {
        $slug = 'mobil-1-5w30-engine-oil-4l';

        return [
            'slug' => $slug,
            'name' => self::loc('মোবিল ১ 5W-30 ফুল সিন্থেটিক ইঞ্জিন অয়েল (৪ লিটার)', 'Mobil 1 5W-30 Full Synthetic Engine Oil (4L)'),
            'brand' => 'Mobil 1',
            'sku' => 'MOB-5W30-4L',
            'category' => self::loc('ইঞ্জিন অয়েল', 'Engine Oil'),
            'price' => 5200,
            'discountPrice' => 4750,
            'vatNote' => self::loc('মূল্য VAT অন্তর্ভুক্ত', 'Price includes VAT'),
            'stockStatus' => 'in_stock',
            'stockCount' => 18,
            'shortDescription' => self::loc(
                'API SP অনুমোদিত ফুল সিন্থেটিক ফর্মুলা—সহজ কোল্ড স্টার্ট, পরিষ্কার ইঞ্জিন ও দীর্ঘ ড্রেন ইন্টারভাল।',
                'API SP approved full synthetic formula for easier cold starts, a cleaner engine and longer drain intervals.',
            ),
            'images' => self::images($slug, [
                ['মোবিল ১ 5W-30 ফুল সিন্থেটিক ইঞ্জিন অয়েল ৪ লিটার বোতলের সামনের দৃশ্য', 'Front view of the Mobil 1 5W-30 full synthetic engine oil 4-litre bottle'],
                ['ইঞ্জিন অয়েল বোতলের পেছনের স্পেসিফিকেশন লেবেল', 'Back label with specifications on the engine oil bottle'],
                ['5W-30 লেবেল ও ঢাকনার ক্লোজ-আপ', 'Close-up of the 5W-30 label and cap'],
            ]),
            'highlights' => [
                self::point('API SP ও ILSAC GF-6A অনুমোদিত', 'API SP and ILSAC GF-6A approved'),
                self::point('ইঞ্জিন পরিষ্কার রাখে, স্লাজ ও ডিপোজিট কমায়', 'Keeps the engine clean and reduces sludge and deposits'),
                self::point('ঠান্ডা আবহাওয়াতেও সহজ স্টার্ট', 'Easier cold starts in cooler weather'),
                self::point('প্রস্তাবিত ড্রেন ইন্টারভাল: ৮,০০০–১০,০০০ কিমি', 'Recommended drain interval: 8,000–10,000 km'),
            ],
            'description' => [
                self::loc(
                    'মোবিল ১ 5W-30 একটি ফুল সিন্থেটিক ইঞ্জিন অয়েল, যা আধুনিক পেট্রোল ও হাইব্রিড ইঞ্জিনের জন্য তৈরি। এর উন্নত ফর্মুলা ঘর্ষণ কমায়, ইঞ্জিন পরিষ্কার রাখে এবং উচ্চ তাপমাত্রাতেও স্থিতিশীল পারফরম্যান্স দেয়।',
                    'Mobil 1 5W-30 is a full synthetic engine oil built for modern petrol and hybrid engines. Its advanced formula reduces friction, keeps the engine clean and performs consistently even under high temperatures.',
                ),
                self::loc(
                    'প্রতিটি বোতল সিল করা অবস্থায় আসে। আপনার গাড়ির মডেল ও মাইলেজ অনুযায়ী সঠিক গ্রেড নিশ্চিত করতে চাইলে অর্ডারের আগে আমাদের সাথে যোগাযোগ করতে পারেন।',
                    'Every bottle arrives factory sealed. If you would like to confirm the right grade for your car model and mileage, contact us before ordering.',
                ),
            ],
            'specs' => [
                self::spec('ব্র্যান্ড', 'Brand', 'Mobil 1', 'Mobil 1'),
                self::spec('গ্রেড', 'Grade', 'SAE 5W-30, API SP / ILSAC GF-6A', 'SAE 5W-30, API SP / ILSAC GF-6A'),
                self::spec('পরিমাণ', 'Volume', '৪ লিটার', '4 litres'),
                self::spec('মাপ', 'Dimensions', '৩২ × ১২ × ২৩ সেমি', '32 × 12 × 23 cm'),
                self::spec('ওজন', 'Weight', '৩.৮ কেজি (নেট)', '3.8 kg (net)'),
                self::spec('উপাদান', 'Material', 'সিন্থেটিক বেস অয়েল, HDPE বোতল', 'Synthetic base oil, HDPE bottle'),
                self::spec('উৎপত্তি', 'Origin', 'যুক্তরাষ্ট্র (ফর্মুলা), প্রস্তুতকৃত', 'USA (formula), blended'),
                self::spec('পার্ট নম্বর', 'Part number', 'MOB-5W30-4L', 'MOB-5W30-4L'),
                self::spec('বক্সে আছে', 'In the box', '১ × ৪ লিটার বোতল', '1 × 4-litre bottle'),
            ],
            'warranty' => self::policy('সিল ও মানের নিশ্চয়তা', 'Seal & quality assurance', [
                ['সিল অক্ষত থাকলে মানে কোনো ত্রুটি পেলে ৭ দিনের মধ্যে জানাতে হবে।', 'Report any quality issue within 7 days while the seal is intact.'],
                ['প্রতিটি বোতল অনুমোদিত সরবরাহকারী থেকে সংগ্রহ করা।', 'Every bottle is sourced through authorised distributors.'],
                ['ব্যবহারের পর ইঞ্জিনের সমস্যা হলে গাড়ির সার্ভিস রেকর্ড দেখে সহায়তা করা হবে।', 'If an engine issue appears after use, we assist based on your vehicle service record.'],
            ]),
            'returns' => self::policy('রিটার্ন পলিসি', 'Return policy', [
                ['সিল না খোলা অবস্থায় ৭ দিনের মধ্যে রিটার্ন করা যাবে।', 'Unopened bottles with an intact seal can be returned within 7 days.'],
                ['সিল খোলা বা ব্যবহৃত অয়েল ফেরত নেওয়া হয় না।', 'Opened or used oil cannot be returned.'],
                ['ডেলিভারিতে ক্ষতি হলে ৪৮ ঘণ্টার মধ্যে ছবিসহ যোগাযোগ করুন।', 'Report transit damage with photos within 48 hours.'],
            ]),
            'fulfillment' => self::fulfillment(250, '২০–৩০ মিনিট', '20–30 mins'),
            'rating' => ['average' => 4.8, 'count' => 126],
            'reviews' => [
                self::review('রাফি আহমেদ', 'Rafi Ahmed', 'Honda Civic 2019', 5, '2026-12-14', 'সিল করা বোতল পেয়েছি, দামও বাজারের চেয়ে ভালো। অয়েল বদলানোর পর ইঞ্জিন অনেক স্মুথ লাগছে।', 'Received factory-sealed bottles at a better price than the local market. The engine feels much smoother after the change.'),
                self::review('সাব্বির হোসেন', 'Sabbir Hossain', 'Toyota Corolla 2017', 5, '2026-11-29', 'অর্ডারের পরের দিনই ডেলিভারি পেয়েছি। ফ্লুইডের গ্রেড মিলিয়ে নিতে ফোনে সহায়তা করেছেন।', 'Delivered the next day and they helped confirm the right grade over the phone.'),
                self::review('মেহেরুন নেসা', 'Meherun Nesa', 'Nissan X-Trail 2018', 4, '2026-11-08', 'অয়েল ভালো, তবে ঢাকনার কভার একটু শক্ত ছিল খুলতে। বাকি সব ঠিক আছে।', 'Good oil overall, though the cap was a little tight to open. Everything else was fine.'),
            ],
            'relatedSlugs' => ['cabin-air-filter-pm25', 'iridium-spark-plug-set-4', 'frameless-wiper-blade-pair', 'agm-car-battery-70ah'],
            'frequentlyBought' => ['cabin-air-filter-pm25', 'frameless-wiper-blade-pair'],
            'metaTitle' => self::loc(
                'মোবিল ১ 5W-30 ফুল সিন্থেটিক ইঞ্জিন অয়েল (৪ লিটার) — দাম ও রিভিউ',
                'Mobil 1 5W-30 Full Synthetic Engine Oil (4L) — Price & Reviews',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় মোবিল ১ 5W-30 ফুল সিন্থেটিক ইঞ্জিন অয়েল ৪ লিটার—API SP অনুমোদিত, সিল করা বোতল, হোম ডেলিভারি বা সার্ভিস সেন্টারে ফিটিং। দাম ৳৪,৭৫০।',
                'Mobil 1 5W-30 full synthetic engine oil, 4 litres, in Dhaka — API SP approved, sealed bottle, home delivery or fit at service centre. Price ৳4,750.',
            ),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function brakeProduct(): array
    {
        $slug = 'ceramic-brake-pad-set-front';

        return [
            'slug' => $slug,
            'name' => self::loc('ব্রেক প্যাড সেট (সিরামিক, সামনের দুই চাকা)', 'Ceramic Brake Pad Set (Front)'),
            'brand' => 'Bosch',
            'sku' => 'BRK-CER-FRT',
            'category' => self::loc('ব্রেক পার্টস', 'Brake Parts'),
            'price' => 3800,
            'discountPrice' => 3400,
            'vatNote' => self::loc('মূল্য VAT অন্তর্ভুক্ত', 'Price includes VAT'),
            'stockStatus' => 'low_stock',
            'stockCount' => 3,
            'shortDescription' => self::loc(
                'লো-ডাস্ট সিরামিক ফর্মুলা—শান্ত ব্রেকিং, কম চিৎকার আর চাকা পরিষ্কার থাকে বেশি দিন।',
                'Low-dust ceramic formula for quiet braking, less squeal and cleaner wheels for longer.',
            ),
            'images' => self::images($slug, [
                ['ব্রেক প্যাড সেটের সামনের ফ্রিকশন পৃষ্ঠ', 'Front friction surface of the ceramic brake pad set'],
                ['ব্রেক প্যাডের পেছনের মেটাল ব্যাকিং প্লেট ও ক্লিপ', 'Metal backing plates and clips on the rear of the brake pads'],
                ['সিরামিক ব্রেক প্যাডের গ্রুভ ও ওয়্যার সেন্সর ক্লিপের ক্লোজ-আপ', 'Close-up of the ceramic brake pad grooves and wear sensor clip'],
            ]),
            'highlights' => [
                self::point('সিরামিক-কপার মিশ্রণ, কম ব্রেক ডাস্ট', 'Ceramic-copper compound with low brake dust'),
                self::point('OEM মাপ অনুযায়ী ফিটমেন্ট', 'Built to OEM dimensions for a precise fit'),
                self::point('সেটে ৪টি প্যাড, ক্লিপ ও ওয়্যার সেন্সর', 'Set includes 4 pads, clips and a wear sensor'),
                self::point('শান্ত ও স্থির ব্রেকিং ফিল, কম শব্দ', 'Quiet, consistent braking feel with less noise'),
            ],
            'description' => [
                self::loc(
                    'এই সিরামিক ব্রেক প্যাড সেটটি সামনের দুই চাকার জন্য—শহরের যাতায়াত ও হাইওয়ে দুই জায়গাতেই স্থির ব্রেকিং পারফরম্যান্স দেয়। সিরামিক ফর্মুলা সাধারণ প্যাডের তুলনায় কম ধুলা তৈরি করে, ফলে চাকা পরিষ্কার থাকে এবং চিৎকারের সম্ভাবনা কমে।',
                    'This ceramic brake pad set covers both front wheels, giving consistent braking in city traffic and on the highway. The ceramic compound produces less dust than standard pads, keeping wheels cleaner and reducing squeal.',
                ),
                self::loc(
                    'প্রতিটি প্যাডে ব্যাকিং প্লেটে অ্যান্টি-নয়েজ শিম ও স্টেইনলেস ক্লিপ যুক্ত। সঠিক ফিটমেন্ট নিশ্চিত করতে গাড়ির মডেল ও বছর জানিয়ে আমাদের সাথে যোগাযোগ করুন।',
                    'Each pad comes with an anti-noise shim on the backing plate and stainless clips. Share your car model and year with us if you want to confirm fitment before ordering.',
                ),
            ],
            'specs' => [
                self::spec('ব্র্যান্ড', 'Brand', 'Bosch', 'Bosch'),
                self::spec('গ্রেড', 'Grade', 'Ceramic, OE-spec friction code CV-CER', 'Ceramic, OE-spec friction code CV-CER'),
                self::spec('মাপ', 'Dimensions', '১৫.৫ × ৬.২ × ২.১ সেমি (প্রতি প্যাড)', '15.5 × 6.2 × 2.1 cm (per pad)'),
                self::spec('ওজন', 'Weight', '১.৮ কেজি (সম্পূর্ণ সেট)', '1.8 kg (complete set)'),
                self::spec('উপাদান', 'Material', 'সিরামিক ফ্রিকশন কম্পাউন্ড, স্টিল ব্যাকিং প্লেট', 'Ceramic friction compound, steel backing plate'),
                self::spec('উৎপত্তি', 'Origin', 'জার্মানি (ডিজাইন), চীন (উৎপাদন)', 'Germany (design), China (manufactured)'),
                self::spec('পার্ট নম্বর', 'Part number', 'BRK-CER-FRT', 'BRK-CER-FRT'),
                self::spec('বক্সে আছে', 'In the box', '৪ × প্যাড, ক্লিপ, ওয়্যার সেন্সর, ফিটিং গাইড', '4 × pads, clips, wear sensor, fitting guide'),
            ],
            'warranty' => self::policy('১২ মাসের পার্টস ওয়ারেন্টি', '12-month parts warranty', [
                ['উৎপাদন ত্রুটি বা অসমান ক্ষয় হলে ১২ মাসের মধ্যে রিপোর্ট করুন।', 'Report manufacturing defects or uneven wear within 12 months.'],
                ['স্বাভাবিক ক্ষয় (ঘর্ষণ) ওয়ারেন্টির বাইরে।', 'Normal wear from friction is not covered.'],
                ['সার্ভিস সেন্টারে ফিট করালে ওয়ারেন্টি কার্ডে তারিখ লিখে দেওয়া হয়।', 'Warranty card is dated when fitted at our service centre.'],
            ]),
            'returns' => self::policy('রিটার্ন পলিসি', 'Return policy', [
                ['সিল করা বক্স ৭ দিনের মধ্যে রিটার্ন করা যাবে।', 'Sealed boxes can be returned within 7 days.'],
                ['ফিট করা বা ব্যবহৃত প্যাড ফেরত নেওয়া হয় না।', 'Fitted or used pads cannot be returned.'],
                ['ভুল পার্টস পাঠানো হলে আমরা বিনা খরচে বদলে দেব।', 'Wrong parts shipped are replaced at no cost.'],
            ]),
            'fulfillment' => self::fulfillment(400, '৪৫–৬০ মিনিট', '45–60 mins'),
            'rating' => ['average' => 4.7, 'count' => 84],
            'reviews' => [
                self::review('তানজিলা করিম', 'Tanzila Karim', 'Nissan X-Trail 2016', 5, '2026-12-02', 'ফিট করার পর ব্রেকের চিৎকার একদম চলে গেছে। ধুলাও খুব কম হয়, চাকা পরিষ্কার থাকছে।', 'The squeal disappeared after fitting and the wheels stay clean — barely any dust.'),
                self::review('রাশেদুল হক', 'Rashedul Haque', 'Toyota Harrier 2019', 4, '2026-11-18', 'ব্রেকিং ফিল খুব স্মুথ। স্টক শেষ হওয়ার আগে অর্ডার করেছিলাম, দ্রুত পেয়েছি।', 'Very smooth braking feel. Ordered before stock ran out and received it quickly.'),
            ],
            'relatedSlugs' => ['mobil-1-5w30-engine-oil-4l', 'agm-car-battery-70ah', 'frameless-wiper-blade-pair', 'cabin-air-filter-pm25'],
            'frequentlyBought' => ['mobil-1-5w30-engine-oil-4l', 'frameless-wiper-blade-pair'],
            'metaTitle' => self::loc(
                'ব্রেক প্যাড সেট (সিরামিক, সামনের দুই চাকা) — দাম ও রিভিউ',
                'Ceramic Brake Pad Set (Front) — Price & Reviews',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় সিরামিক ব্রেক প্যাড সেট (সামনের দুই চাকা)—কম ডাস্ট, শান্ত ব্রেকিং, ৪টি প্যাডের সেট। দাম ৳৩,৪০০, সীমিত স্টক।',
                'Ceramic front brake pad set in Dhaka — low dust, quiet braking, 4-pad set. Price ৳3,400, limited stock.',
            ),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function batteryProduct(): array
    {
        $slug = 'agm-car-battery-70ah';

        return [
            'slug' => $slug,
            'name' => self::loc('এজিএম কার ব্যাটারি ৭০এএইচ (স্টার্ট-স্টপ)', 'AGM Car Battery 70Ah (Start-Stop)'),
            'brand' => 'Varta',
            'sku' => 'BAT-AGM-70',
            'category' => self::loc('ব্যাটারি', 'Battery'),
            'price' => 14500,
            'discountPrice' => null,
            'vatNote' => self::loc('মূল্য VAT অন্তর্ভুক্ত', 'Price includes VAT'),
            'stockStatus' => 'in_stock',
            'stockCount' => 9,
            'shortDescription' => self::loc(
                'স্টার্ট-স্টপ গাড়ির জন্য ৭০এএইচ এজিএম ব্যাটারি—৭৬০ সিসিএ, দীর্ঘ লাইফ ও কম রক্ষণাবেক্ষণ।',
                '70Ah AGM battery built for start-stop cars — 760 CCA, longer life and virtually no maintenance.',
            ),
            'images' => self::images($slug, [
                ['এজিএম ৭০এএইচ কার ব্যাটারির সামনের দৃশ্য', 'Front view of the 70Ah AGM car battery'],
                ['ব্যাটারির টার্মিনাল, হাতল ও লেবেলের কোণাকুণি দৃশ্য', 'Angled view of the battery terminals, handle and label'],
                ['পজিটিভ ও নেগেটিভ টার্মিনালের ক্লোজ-আপ', 'Close-up of the positive and negative terminals'],
            ]),
            'highlights' => [
                self::point('স্টার্ট-স্টপ ও হাইব্রিড গাড়ির জন্য উপযোগী', 'Suitable for start-stop and hybrid vehicles'),
                self::point('৭৬০ সিসিএ—সহজ কোল্ড স্টার্ট', '760 CCA for reliable cold starts'),
                self::point('সিলড, মেইনটেন্যান্স-ফ্রি ডিজাইন', 'Sealed, maintenance-free design'),
                self::point('২৪ মাসের ওয়ারেন্টি', '24-month warranty'),
            ],
            'description' => [
                self::loc(
                    'স্টার্ট-স্টপ প্রযুক্তির গাড়িগুলোতে সাধারণ ব্যাটারি দ্রুত দুর্বল হয়ে পড়ে। এই ৭০এএইচ এজিএম ব্যাটারি ঘন ঘন ইঞ্জিন বন্ধ-চালু এবং বেশি ইলেকট্রনিক লোড সহ্য করার জন্য তৈরি—ফলে স্টার্টিং ধারালো থাকে এবং ব্যাটারির আয়ু বাড়ে।',
                    'Cars with start-stop technology wear down conventional batteries quickly. This 70Ah AGM battery is built for frequent engine restarts and heavier electrical loads, keeping starts crisp and extending battery life.',
                ),
                self::loc(
                    'ব্যাটারি সম্পূর্ণ চার্জড অবস্থায় সরবরাহ করা হয়। গাড়ির ব্যাটারি ট্রে ও টার্মিনালের দিক মিলিয়ে নিতে অর্ডারের আগে মডেল জানিয়ে সহায়তা নিতে পারেন।',
                    'The battery is supplied fully charged. Share your car model before ordering if you want to confirm tray size and terminal orientation.',
                ),
            ],
            'specs' => [
                self::spec('ব্র্যান্ড', 'Brand', 'Varta', 'Varta'),
                self::spec('গ্রেড', 'Grade', 'AGM, 12V, 70Ah, 760 CCA (EN)', 'AGM, 12V, 70Ah, 760 CCA (EN)'),
                self::spec('মাপ', 'Dimensions', '২৭৮ × ১৭৫ × ১৯০ মিমি', '278 × 175 × 190 mm'),
                self::spec('ওজন', 'Weight', '১৯.৫ কেজি', '19.5 kg'),
                self::spec('উপাদান', 'Material', 'ABS কেস, লেড-ক্যালসিয়াম প্লেট', 'ABS case, lead-calcium plates'),
                self::spec('উৎপত্তি', 'Origin', 'জার্মানি (ডিজাইন), চেক প্রজাতন্ত্র (উৎপাদন)', 'Germany (design), Czech Republic (manufactured)'),
                self::spec('পার্ট নম্বর', 'Part number', 'BAT-AGM-70', 'BAT-AGM-70'),
                self::spec('বক্সে আছে', 'In the box', '১ × ব্যাটারি, টার্মিনাল কভার, ওয়ারেন্টি কার্ড', '1 × battery, terminal covers, warranty card'),
            ],
            'warranty' => self::policy('২৪ মাসের ওয়ারেন্টি', '24-month warranty', [
                ['প্রথম ১২ মাস ফুল রিপ্লেসমেন্ট, পরের ১২ মাস প্রো-রেটা।', 'Full replacement for the first 12 months, pro-rata for the next 12.'],
                ['ওয়ারেন্টির জন্য মূল ইনভয়েস ও ব্যাটারি স্টিকার আবশ্যক।', 'Original invoice and battery sticker are required for claims.'],
                ['গভীর ডিসচার্জ বা ভুল চার্জিং থেকে হওয়া ক্ষতি কভার হয় না।', 'Damage from deep discharge or incorrect charging is not covered.'],
            ]),
            'returns' => self::policy('রিটার্ন পলিসি', 'Return policy', [
                ['ব্যবহার না করা ব্যাটারি ৭ দিনের মধ্যে রিটার্ন করা যাবে।', 'Unused batteries can be returned within 7 days.'],
                ['ইনস্টল করা ব্যাটারি শুধু ওয়ারেন্টি নীতির আওতায়।', 'Installed batteries are covered only under the warranty policy.'],
                ['পুরোনো ব্যাটারি বিনামূল্যে ফেরত নেওয়া হয়।', 'We accept your old battery free of charge.'],
            ]),
            'fulfillment' => self::fulfillment(300, '২০–৩০ মিনিট', '20–30 mins'),
            'rating' => ['average' => 4.9, 'count' => 58],
            'reviews' => [
                self::review('শাহরিয়ার কবির', 'Shahriar Kabir', 'Toyota Allion 2012', 5, '2026-12-10', 'সকালে স্টার্টে দেরি হচ্ছিল। নতুন ব্যাটারি বসানোর পর এক ধাক্কায় স্টার্ট নেয়, ভোল্টেজও স্থির থাকে।', 'Morning starts had become sluggish. With this battery fitted it starts instantly and voltage stays steady.'),
                self::review('রুমানা পারভীন', 'Rumana Parvin', 'Honda City 2018', 5, '2026-11-25', 'পুরোনো ব্যাটারি ফেরত নিয়েছে, নতুনটাও ভালো দামে পেয়েছি। ওয়ারেন্টি কার্ড সাথে দিয়েছে।', 'They took the old battery back and the price was fair. Warranty card was included.'),
            ],
            'relatedSlugs' => ['iridium-spark-plug-set-4', 'mobil-1-5w30-engine-oil-4l', 'cabin-air-filter-pm25', 'frameless-wiper-blade-pair'],
            'frequentlyBought' => ['cabin-air-filter-pm25', 'frameless-wiper-blade-pair'],
            'metaTitle' => self::loc(
                'এজিএম কার ব্যাটারি ৭০এএইচ (স্টার্ট-স্টপ) — দাম ও রিভিউ',
                'AGM Car Battery 70Ah (Start-Stop) — Price & Reviews',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় ৭০এএইচ এজিএম কার ব্যাটারি (স্টার্ট-স্টপ)—৭৬০ সিসিএ, ২৪ মাসের ওয়ারেন্টি, হোম ডেলিভারি ও ফিটিং সুবিধা। দাম ৳১৪,৫০০।',
                '70Ah AGM car battery for start-stop vehicles in Dhaka — 760 CCA, 24-month warranty, home delivery and fitting. Price ৳14,500.',
            ),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function filterProduct(): array
    {
        $slug = 'cabin-air-filter-pm25';

        return [
            'slug' => $slug,
            'name' => self::loc('কেবিন এয়ার ফিল্টার পিএম২.৫ (অ্যাক্টিভেটেড কার্বন)', 'Cabin Air Filter PM2.5 (Activated Carbon)'),
            'brand' => 'Denso',
            'sku' => 'FLT-CAB-PM25',
            'category' => self::loc('ফিল্টার', 'Filters'),
            'price' => 1250,
            'discountPrice' => 1090,
            'vatNote' => self::loc('মূল্য VAT অন্তর্ভুক্ত', 'Price includes VAT'),
            'stockStatus' => 'in_stock',
            'stockCount' => 24,
            'shortDescription' => self::loc(
                'ধুলা, ধোঁয়া ও দুর্গন্ধ আটকায়—প্রতি ১০,০০০ কিমি বা বছরে একবার বদলালে কেবিনের বাতাস থাকে পরিষ্কার।',
                'Traps dust, smoke and odour — replace every 10,000 km or yearly for cleaner cabin air.',
            ),
            'images' => self::images($slug, [
                ['পিএম২.৫ কেবিন এয়ার ফিল্টারের সামনের ভাঁজযুক্ত দৃশ্য', 'Front view of the pleated PM2.5 cabin air filter'],
                ['ফিল্টারের কাঠামো ও ভাঁজের গভীরতার কোণাকুণি দৃশ্য', 'Angled view showing the filter frame and pleat depth'],
                ['ফিল্টারের ভাঁজ ও পিএম২.৫ লেবেলের ক্লোজ-আপ', 'Close-up of the pleats and PM2.5 label'],
            ]),
            'highlights' => [
                self::point('পিএম২.৫ ধুলা ও সূক্ষ্ম কণা ফিল্টার করে', 'Filters PM2.5 dust and fine particles'),
                self::point('অ্যাক্টিভেটেড কার্বন স্তর দুর্গন্ধ কমায়', 'Activated carbon layer reduces odour'),
                self::point('উচ্চ এয়ারফ্লো, কম ব্লোয়ার লোড', 'High airflow with less blower strain'),
                self::point('প্রস্তাবিত পরিবর্তন: ১০,০০০ কিমি বা ১ বছর', 'Recommended change: 10,000 km or 1 year'),
            ],
            'description' => [
                self::loc(
                    'গাড়ির ভেতরের বাতাসের মান অনেকটাই নির্ভর করে কেবিন ফিল্টারের ওপর। এই পিএম২.৫ ফিল্টারটি ধুলা, ধোঁয়া ও রাস্তার সূক্ষ্ম কণা আটকে রাখে, আর অ্যাক্টিভেটেড কার্বন স্তর দুর্গন্ধ কমাতে সাহায্য করে।',
                    'Cabin air quality depends heavily on the cabin filter. This PM2.5 filter traps dust, smoke and fine road particles, while the activated carbon layer helps reduce odours.',
                ),
                self::loc(
                    'ফিল্টারটি সঠিক মাপে তৈরি এবং সহজে ইনস্টল করা যায়। গ্লাভবক্সের ভেতরে সাধারণত এটি থাকে; আপনার গাড়ির মডেল জানালে আমরা সঠিক সাইজ নিশ্চিত করে দেব।',
                    'The filter is precisely sized and easy to install, usually behind the glovebox. Tell us your car model and we will confirm the correct size for you.',
                ),
            ],
            'specs' => [
                self::spec('ব্র্যান্ড', 'Brand', 'Denso', 'Denso'),
                self::spec('গ্রেড', 'Grade', 'PM2.5 / activated carbon, OE-spec media', 'PM2.5 / activated carbon, OE-spec media'),
                self::spec('মাপ', 'Dimensions', '২৪০ × ১৯০ × ৩০ মিমি', '240 × 190 × 30 mm'),
                self::spec('ওজন', 'Weight', '২৮০ গ্রাম', '280 g'),
                self::spec('উপাদান', 'Material', 'মেল্টব্লোন পলিপ্রোপিলিন, অ্যাক্টিভেটেড কার্বন, ফোম ফ্রেম', 'Melt-blown polypropylene, activated carbon, foam frame'),
                self::spec('উৎপত্তি', 'Origin', 'জাপান (ডিজাইন), ইন্দোনেশিয়া (উৎপাদন)', 'Japan (design), Indonesia (manufactured)'),
                self::spec('পার্ট নম্বর', 'Part number', 'FLT-CAB-PM25', 'FLT-CAB-PM25'),
                self::spec('বক্সে আছে', 'In the box', '১ × কেবিন ফিল্টার', '1 × cabin filter'),
            ],
            'warranty' => self::policy('উৎপাদন ত্রুটি ওয়ারেন্টি', 'Manufacturing defect warranty', [
                ['ফ্রেম ভাঙা বা মিডিয়ায় ত্রুটি থাকলে ৭ দিনের মধ্যে জানাতে হবে।', 'Report a broken frame or media defect within 7 days.'],
                ['স্বাভাবিক ব্যবহারে ফিল্টার ভরে গেলে তা ওয়ারেন্টির বাইরে।', 'Normal saturation through use is not covered.'],
                ['সঠিক মাপ না মিললে বিনা খরচে বদলে দেওয়া হয়।', 'Size mismatch is exchanged free of charge.'],
            ]),
            'returns' => self::policy('রিটার্ন পলিসি', 'Return policy', [
                ['প্যাকেট না খোলা অবস্থায় ৭ দিনের মধ্যে রিটার্ন করা যাবে।', 'Unopened packets can be returned within 7 days.'],
                ['ইনস্টল করা ফিল্টার ফেরত নেওয়া হয় না।', 'Installed filters cannot be returned.'],
                ['ভুল মডেল পাঠালে আমরা বিনা খরচে বদলে দেব।', 'Wrong model shipped is replaced at no cost.'],
            ]),
            'fulfillment' => self::fulfillment(150, '১০–১৫ মিনিট', '10–15 mins'),
            'rating' => ['average' => 4.8, 'count' => 63],
            'reviews' => [
                self::review('সুমাইয়া ইসলাম', 'Sumaiya Islam', 'Honda Fit 2015', 5, '2026-12-06', 'পুরোনো ফিল্টার বের করে দেখলাম কত ধুলা জমেছিল! নতুনটা বসানোর পর এসি-র বাতাস অনেক ফ্রেশ লাগে।', 'The old filter was full of dust when removed. With the new one the AC air feels much fresher.'),
                self::review('নাফিসা আক্তার', 'Nafisa Akter', 'Honda Vezel 2017', 4, '2026-11-21', 'মাপ ঠিক ছিল, নিজেই বসিয়েছি পাঁচ মিনিটে। দামও ঠিক আছে।', 'The size was spot on and I fitted it myself in five minutes. Fair price too.'),
            ],
            'relatedSlugs' => ['mobil-1-5w30-engine-oil-4l', 'frameless-wiper-blade-pair', 'agm-car-battery-70ah', 'iridium-spark-plug-set-4'],
            'frequentlyBought' => ['mobil-1-5w30-engine-oil-4l', 'frameless-wiper-blade-pair'],
            'metaTitle' => self::loc(
                'কেবিন এয়ার ফিল্টার পিএম২.৫ (অ্যাক্টিভেটেড কার্বন) — দাম ও রিভিউ',
                'Cabin Air Filter PM2.5 (Activated Carbon) — Price & Reviews',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় পিএম২.৫ কেবিন এয়ার ফিল্টার—ধুলা, ধোঁয়া ও দুর্গন্ধ কমায়। দাম ৳১,০৯০, হোম ডেলিভারি ও সার্ভিস সেন্টারে ফিটিং।',
                'PM2.5 cabin air filter in Dhaka — reduces dust, smoke and odour. Price ৳1,090 with home delivery and fitting options.',
            ),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function plugProduct(): array
    {
        $slug = 'iridium-spark-plug-set-4';

        return [
            'slug' => $slug,
            'name' => self::loc('ইরিডিয়াম স্পার্ক প্লাগ সেট (৪ পিস)', 'Iridium Spark Plug Set (4 pcs)'),
            'brand' => 'NGK',
            'sku' => 'IGN-IRD-4',
            'category' => self::loc('ইগনিশন', 'Ignition'),
            'price' => 3200,
            'discountPrice' => null,
            'vatNote' => self::loc('মূল্য VAT অন্তর্ভুক্ত', 'Price includes VAT'),
            'stockStatus' => 'out_of_stock',
            'stockCount' => 0,
            'shortDescription' => self::loc(
                'সরু ইরিডিয়াম সেন্টার ইলেকট্রোড—দ্রুত ইগনিশন, ভালো মাইলেজ ও দীর্ঘ পরিবর্তনের ব্যবধান।',
                'Fine iridium centre electrode for quicker ignition, better mileage and longer change intervals.',
            ),
            'images' => self::images($slug, [
                ['চারটি ইরিডিয়াম স্পার্ক প্লাগের সেট', 'Set of four iridium spark plugs'],
                ['একটি ইরিডিয়াম স্পার্ক প্লাগের পাশের দৃশ্য', 'Side profile of a single iridium spark plug'],
                ['স্পার্ক প্লাগের ইলেকট্রোড টিপের ক্লোজ-আপ', 'Close-up of the spark plug electrode tip'],
            ]),
            'highlights' => [
                self::point('ইরিডিয়াম টিপ—দীর্ঘস্থায়ী ও নির্ভরযোগ্য', 'Iridium tip for long life and reliability'),
                self::point('সহজ স্টার্ট ও স্থির আইডল', 'Easier starts and steadier idle'),
                self::point('জ্বালানি খরচ কমাতে সাহায্য করে', 'Helps improve fuel efficiency'),
                self::point('প্রস্তাবিত ইন্টারভাল: ৪০,০০০–৬০,০০০ কিমি', 'Recommended interval: 40,000–60,000 km'),
            ],
            'description' => [
                self::loc(
                    'ইরিডিয়াম স্পার্ক প্লাগের সরু সেন্টার ইলেকট্রোড কম ভোল্টেজেই শক্তিশালী স্পার্ক তৈরি করে। ফলে ইঞ্জিন সহজে স্টার্ট নেয়, আইডল স্থির থাকে এবং জ্বালানি পোড়া বেশি সম্পূর্ণ হয়।',
                    'The fine centre electrode of an iridium spark plug produces a stronger spark at lower voltage, so the engine starts easily, idles steadily and burns fuel more completely.',
                ),
                self::loc(
                    'সেটটিতে একই গাড়ির জন্য চারটি ম্যাচড প্লাগ থাকে। এই মুহূর্তে স্টকে নেই—আবার স্টকে এলে জানতে চাইলে আমাদের সাথে যোগাযোগ করুন বা উইশলিস্টে যোগ করুন।',
                    'The set includes four matched plugs for one engine. It is currently out of stock — add it to your wishlist or contact us to be notified when it returns.',
                ),
            ],
            'specs' => [
                self::spec('ব্র্যান্ড', 'Brand', 'NGK', 'NGK'),
                self::spec('গ্রেড', 'Grade', 'Iridium IX, heat range 6 (resistor)', 'Iridium IX, heat range 6 (resistor)'),
                self::spec('মাপ', 'Dimensions', 'থ্রেড M14 × 1.25, রিচ ১৯ মিমি', 'Thread M14 × 1.25, reach 19 mm'),
                self::spec('ওজন', 'Weight', '২২০ গ্রাম (সেট)', '220 g (set)'),
                self::spec('উপাদান', 'Material', 'ইরিডিয়াম টিপ, সিরামিক ইনসুলেটর, স্টিল শেল', 'Iridium tip, ceramic insulator, steel shell'),
                self::spec('উৎপত্তি', 'Origin', 'জাপান', 'Japan'),
                self::spec('পার্ট নম্বর', 'Part number', 'IGN-IRD-4', 'IGN-IRD-4'),
                self::spec('বক্সে আছে', 'In the box', '৪ × স্পার্ক প্লাগ', '4 × spark plugs'),
            ],
            'warranty' => self::policy('উৎপাদন ত্রুটি ওয়ারেন্টি', 'Manufacturing defect warranty', [
                ['ইনসুলেটর ফাটা বা থ্রেড ত্রুটি থাকলে ৭ দিনের মধ্যে জানাতে হবে।', 'Report cracked insulators or thread defects within 7 days.'],
                ['ভুল গ্যাপ বা অতিরিক্ত টর্কে ইনস্টল থেকে ক্ষতি কভার হয় না।', 'Damage from incorrect gap or over-torquing is not covered.'],
                ['সঠিক হিট রেঞ্জ না মিললে বদলে নেওয়া যাবে।', 'Heat-range mismatch can be exchanged.'],
            ]),
            'returns' => self::policy('রিটার্ন পলিসি', 'Return policy', [
                ['সিল করা বক্স ৭ দিনের মধ্যে রিটার্ন করা যাবে।', 'Sealed boxes can be returned within 7 days.'],
                ['ইনস্টল করা বা ব্যবহৃত প্লাগ ফেরত নেওয়া হয় না।', 'Installed or used plugs cannot be returned.'],
                ['স্টকে ফিরে এলে আগে জানতে চাইলে যোগাযোগ করুন।', 'Contact us if you want an alert when stock returns.'],
            ]),
            'fulfillment' => self::fulfillment(200, '২০–৩০ মিনিট', '20–30 mins'),
            'rating' => ['average' => 4.6, 'count' => 41],
            'reviews' => [
                self::review('ফুয়াদ হোসেন', 'Fuad Hossain', 'Toyota Allion 2015', 5, '2026-11-30', 'আগে যে প্লাগ ছিল সেগুলো অনেক পুরোনো ছিল। ইরিডিয়াম সেট বসানোর পর আইডল স্মুথ আর রেসপন্স ভালো।', 'The old plugs were well past their life. With the iridium set the idle is smooth and throttle response is better.'),
                self::review('কাজী নাজমুল', 'Kazi Nazmul', 'Toyota Corolla 2014', 4, '2026-11-12', 'অরিজিনাল NGK, প্যাকেজিং ভালো ছিল। স্টক না থাকায় একটু অপেক্ষা করতে হয়েছে।', 'Genuine NGK and well packed. Had to wait a little because it was out of stock.'),
            ],
            'relatedSlugs' => ['mobil-1-5w30-engine-oil-4l', 'cabin-air-filter-pm25', 'agm-car-battery-70ah', 'frameless-wiper-blade-pair'],
            'frequentlyBought' => ['mobil-1-5w30-engine-oil-4l', 'cabin-air-filter-pm25'],
            'metaTitle' => self::loc(
                'ইরিডিয়াম স্পার্ক প্লাগ সেট (৪ পিস) — দাম ও রিভিউ',
                'Iridium Spark Plug Set (4 pcs) — Price & Reviews',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় NGK ইরিডিয়াম স্পার্ক প্লাগ সেট (৪ পিস)—সহজ স্টার্ট, ভালো মাইলেজ। দাম ৳৩,২০০; বর্তমানে স্টকে নেই।',
                'NGK iridium spark plug set (4 pcs) in Dhaka — easier starts, better mileage. Price ৳3,200; currently out of stock.',
            ),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function wiperProduct(): array
    {
        $slug = 'frameless-wiper-blade-pair';

        return [
            'slug' => $slug,
            'name' => self::loc('ফ্রেমলেস ওয়াইপার ব্লেড পেয়ার (২২ + ১৮ ইঞ্চি)', 'Frameless Wiper Blade Pair (22" + 18")'),
            'brand' => 'Bosch',
            'sku' => 'WPR-FRM-22',
            'category' => self::loc('অ্যাক্সেসরিজ', 'Accessories'),
            'price' => 1600,
            'discountPrice' => 1450,
            'vatNote' => self::loc('মূল্য VAT অন্তর্ভুক্ত', 'Price includes VAT'),
            'stockStatus' => 'in_stock',
            'stockCount' => 12,
            'shortDescription' => self::loc(
                'বৃষ্টিতে ঝকঝকে পরিষ্কার ভিশন—ফ্রেমলেস ডিজাইন, সমান চাপ ও কম শব্দে ওয়াইপিং।',
                'Clear vision in the rain — frameless design for even pressure and quiet wiping.',
            ),
            'images' => self::images($slug, [
                ['ফ্রেমলেস ওয়াইপার ব্লেডের একটি ব্লেডের দৃশ্য', 'Single frameless wiper blade'],
                ['দুইটি ফ্রেমলেস ওয়াইপার ব্লেডের পেয়ার', 'Pair of frameless wiper blades'],
                ['ওয়াইপার ব্লেডের সেন্টার ক্লিপ ও রাবার স্ট্রিপের ক্লোজ-আপ', 'Close-up of the wiper blade centre clip and rubber strip'],
            ]),
            'highlights' => [
                self::point('ফ্রেমলেস বিম ডিজাইন—সমান চাপ, কম শব্দ', 'Frameless beam design for even pressure and low noise'),
                self::point('নিরাপদ রাবার স্ট্রিপ, দাগ রেখে যায় না', 'Durable rubber strip that clears without streaks'),
                self::point('পেয়ারে ২২ ইঞ্চি ও ১৮ ইঞ্চি ব্লেড', 'Pair includes 22-inch and 18-inch blades'),
                self::point('সহজ ক্লিপ-অন ইনস্টলেশন', 'Easy clip-on installation'),
            ],
            'description' => [
                self::loc(
                    'ফ্রেমলেস ওয়াইপার ব্লেডে কোনো মেটাল ফ্রেম থাকে না—পুরো রাবার স্ট্রিপটি একটি বাঁকানো বিমের মাধ্যমে সমান চাপে গ্লাসে বসে। ফলে বৃষ্টিতে দাগ কম পড়ে, শব্দ হয় না বললেই চলে এবং দৃশ্যমানতা ভালো থাকে।',
                    'A frameless wiper blade has no metal frame — the curved beam presses the whole rubber strip evenly against the glass. The result is fewer streaks, near-silent operation and clearer visibility in the rain.',
                ),
                self::loc(
                    'প্রতিটি পেয়ারে একটি ২২ ইঞ্চি ও একটি ১৮ ইঞ্চি ব্লেড থাকে, যা অনেক সেডান ও ক্রসওভারে সামনে-পেছনে বা ড্রাইভার-প্যাসেঞ্জার পাশে মানানসই। আপনার গাড়ির মডেল জানালে আমরা সাইজ নিশ্চিত করে দেব।',
                    'Each pair includes one 22-inch and one 18-inch blade, a common combination on many sedans and crossovers. Share your car model and we will confirm the size before you order.',
                ),
            ],
            'specs' => [
                self::spec('ব্র্যান্ড', 'Brand', 'Bosch', 'Bosch'),
                self::spec('গ্রেড', 'Grade', 'Frameless beam, OE-fit adapter', 'Frameless beam, OE-fit adapter'),
                self::spec('মাপ', 'Dimensions', '২২ ইঞ্চি (৫৫০ মিমি) + ১৮ ইঞ্চি (৪৫০ মিমি)', '22 in (550 mm) + 18 in (450 mm)'),
                self::spec('ওজন', 'Weight', '৩২০ গ্রাম (পেয়ার)', '320 g (pair)'),
                self::spec('উপাদান', 'Material', 'গ্রাফাইট-কোটেড রাবার, স্টিল বিম, PP ক্লিপ', 'Graphite-coated rubber, steel beam, PP clip'),
                self::spec('উৎপত্তি', 'Origin', 'জার্মানি (ডিজাইন), চীন (উৎপাদন)', 'Germany (design), China (manufactured)'),
                self::spec('পার্ট নম্বর', 'Part number', 'WPR-FRM-22', 'WPR-FRM-22'),
                self::spec('বক্সে আছে', 'In the box', '২ × ওয়াইপার ব্লেড, ইনস্টলেশন গাইড', '2 × wiper blades, installation guide'),
            ],
            'warranty' => self::policy('৬ মাসের ওয়ারেন্টি', '6-month warranty', [
                ['ব্লেড ফাটা বা ক্লিপ ভাঙা থাকলে ৬ মাসের মধ্যে জানাতে হবে।', 'Report cracked rubber or a broken clip within 6 months.'],
                ['ধুলাবালিতে শুকনো ওয়াইপিং থেকে স্বাভাবিক ক্ষয় কভার হয় না।', 'Normal wear from dry wiping on dusty glass is not covered.'],
                ['সঠিক অ্যাডাপ্টার না মিললে বিনা খরচে বদলানো হয়।', 'Adapter mismatch is exchanged free of charge.'],
            ]),
            'returns' => self::policy('রিটার্ন পলিসি', 'Return policy', [
                ['প্যাকেট না খোলা অবস্থায় ৭ দিনের মধ্যে রিটার্ন করা যাবে।', 'Unopened packs can be returned within 7 days.'],
                ['ইনস্টল করা ব্লেড ফেরত নেওয়া হয় না।', 'Installed blades cannot be returned.'],
                ['সাইজ না মিললে বিনা খরচে বদলে নেওয়া যাবে।', 'Size mismatch can be exchanged at no cost.'],
            ]),
            'fulfillment' => self::fulfillment(100, '১০ মিনিট', '10 mins'),
            'rating' => ['average' => 4.7, 'count' => 37],
            'reviews' => [
                self::review('আরিফুল ইসলাম', 'Ariful Islam', 'Toyota Noah 2014', 5, '2026-12-04', 'বৃষ্টির দিনে আগের ওয়াইপারে দাগ থাকত। নতুন পেয়ার বসানোর পর গ্লাস একদম ক্লিয়ার, শব্দও নেই।', 'My old wipers left streaks in the rain. With this pair the glass clears perfectly and there is no noise.'),
                self::review('তানভীর আহমেদ', 'Tanvir Ahmed', 'Honda CR-V 2016', 4, '2026-11-15', 'ক্লিপ বসানো সহজ, ফিটিং নিজেই করে ফেলেছি। ভালো মানের ব্লেড।', 'The clip was easy to fit — installed it myself. Good quality blades.'),
            ],
            'relatedSlugs' => ['cabin-air-filter-pm25', 'mobil-1-5w30-engine-oil-4l', 'iridium-spark-plug-set-4', 'agm-car-battery-70ah'],
            'frequentlyBought' => ['cabin-air-filter-pm25', 'mobil-1-5w30-engine-oil-4l'],
            'metaTitle' => self::loc(
                'ফ্রেমলেস ওয়াইপার ব্লেড পেয়ার (২২ + ১৮ ইঞ্চি) — দাম ও রিভিউ',
                'Frameless Wiper Blade Pair (22" + 18") — Price & Reviews',
            ),
            'metaDescription' => self::loc(
                'ঢাকায় ফ্রেমলেস ওয়াইপার ব্লেড পেয়ার (২২ + ১৮ ইঞ্চি)—সমান চাপ, কম শব্দ, ঝকঝকে ভিশন। দাম ৳১,৪৫০, হোম ডেলিভারি।',
                'Frameless wiper blade pair (22" + 18") in Dhaka — even pressure, quiet wiping, clear vision. Price ৳1,450 with home delivery.',
            ),
        ];
    }
}
