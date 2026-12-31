<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Service;
use App\Support\Localized;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'category' => (string) $request->query('category', ''),
            'status' => (string) $request->query('status', ''),
        ];

        $services = Service::query()
            ->with('category')
            ->when($filters['q'] !== '', function ($query) use ($filters) {
                $term = '%'.$filters['q'].'%';
                $query->where(function ($inner) use ($term) {
                    $inner->where('title->en', 'like', $term)
                        ->orWhere('title->bn', 'like', $term)
                        ->orWhere('slug', 'like', $term);
                });
            })
            ->when($filters['category'] !== '', fn ($query) => $query->where('category_id', $filters['category']))
            ->when($filters['status'] === 'active', fn ($query) => $query->where('is_active', true))
            ->when($filters['status'] === 'inactive', fn ($query) => $query->where('is_active', false))
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Service $service): array => $service->toAdminSummary());

        return Inertia::render('admin/services/index', [
            'services' => $services,
            'filters' => $filters,
            'categories' => $this->categoryOptions(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/services/create', [
            'service' => null,
            'categories' => $this->categoryOptions(),
            'serviceOptions' => $this->serviceOptions(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());

        Service::query()->create($this->attributes($data));

        return redirect()->route('admin.services.index')->with('success', 'Service created successfully.');
    }

    public function quickStore(Request $request): JsonResponse
    {
        $data = $request->validate($this->quickRules());

        $service = Service::query()->create($this->quickAttributes($data));

        return response()->json([
            'service' => $service->toAdminOption(),
        ], 201);
    }

    public function show(Service $service): Response
    {
        $service->load('category');

        return Inertia::render('admin/services/show', [
            'service' => [
                ...$service->toAdminArray(),
                'category' => $service->category?->localizedName(),
                'createdAt' => $service->created_at?->toDateTimeString(),
                'updatedAt' => $service->updated_at?->toDateTimeString(),
            ],
        ]);
    }

    public function edit(Service $service): Response
    {
        return Inertia::render('admin/services/edit', [
            'service' => $service->toAdminArray(),
            'categories' => $this->categoryOptions(),
            'serviceOptions' => $this->serviceOptions($service->slug),
        ]);
    }

    public function update(Request $request, Service $service): RedirectResponse
    {
        $data = $request->validate($this->rules($service));

        $service->update($this->attributes($data));

        return redirect()->route('admin.services.index')->with('success', 'Service updated successfully.');
    }

    public function destroy(Service $service): RedirectResponse
    {
        $service->delete();

        return back()->with('success', 'Service deleted.');
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function categoryOptions(): array
    {
        return Category::query()
            ->where('type', 'service')
            ->orderBy('sort_order')
            ->orderBy('name_en')
            ->get()
            ->map(fn (Category $category): array => ['id' => $category->id, 'name' => $category->localizedName()])
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function serviceOptions(?string $exceptSlug = null): array
    {
        return Service::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Service $service): array => [
                'slug' => $service->slug,
                'title' => $service->title,
                'isCurrent' => $service->slug === $exceptSlug,
            ])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function quickRules(): array
    {
        return [
            'title' => ['required', 'array', Localized::atLeastOne('Enter the service title in Bangla or English.')],
            'title.bn' => ['nullable', 'string', 'max:255'],
            'title.en' => ['nullable', 'string', 'max:255'],
            'categoryId' => ['required', 'integer', Rule::exists('categories', 'id')->where('type', 'service')],
            'price' => ['required', 'integer', 'min:0', 'max:10000000'],
            'vehicleType' => ['nullable', 'string', 'max:30'],
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function quickAttributes(array $data): array
    {
        $title = Localized::raw($data['title']);
        $base = Str::slug($title['en'] !== '' ? $title['en'] : $title['bn']);
        $base = rtrim(Str::limit($base !== '' ? $base : 'service', 180, ''), '-');
        $base = $base !== '' ? $base : 'service';
        $slug = $base;
        $counter = 2;

        while (Service::query()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$counter++;
        }

        $vehicleType = is_string($data['vehicleType'] ?? null) && trim($data['vehicleType']) !== ''
            ? trim($data['vehicleType'])
            : 'standard';
        $vehicleLabels = [
            'sedan' => ['bn' => 'সেডান / হ্যাচব্যাক', 'en' => 'Sedan / Hatchback'],
            'suv' => ['bn' => 'এসইউভি / ক্রসওভার', 'en' => 'SUV / Crossover'],
            'microbus' => ['bn' => 'মাইক্রোবাস / কমার্শিয়াল', 'en' => 'Microbus / Commercial'],
            'hatchback' => ['bn' => 'হ্যাচব্যাক', 'en' => 'Hatchback'],
            'standard' => ['bn' => 'সাধারণ', 'en' => 'Standard'],
        ];
        $label = Localized::raw($vehicleLabels[$vehicleType] ?? ['bn' => '', 'en' => Str::headline($vehicleType)]);
        $warranty = Localized::raw(['bn' => '৩০ দিন / ১,০০০ কিমি', 'en' => '30 Days / 1,000 KM']);
        $estimatedTime = Localized::raw(['bn' => '১–২ ঘণ্টা', 'en' => '1–2 Hours']);
        $price = (int) $data['price'];

        return [
            'category_id' => $data['categoryId'],
            'slug' => $slug,
            'title' => $title,
            'short_description' => $title,
            'banner_image' => null,
            'banner_alt' => $title,
            'estimated_time' => $estimatedTime,
            'warranty' => $warranty,
            'price_from' => $price,
            'included_items' => [],
            'pricing_by_vehicle' => [[
                'id' => $vehicleType,
                'label' => $label,
                'examples' => ['bn' => '', 'en' => ''],
                'price' => $price,
            ]],
            'process_steps' => [],
            'brands' => [],
            'warranty_policy' => [
                'title' => $warranty,
                'points' => [],
            ],
            'faqs' => [],
            'related_slugs' => [],
            'meta_title' => $title,
            'meta_description' => $title,
            'icon' => 'wrench',
            'is_active' => true,
            'sort_order' => (int) Service::query()->max('sort_order') + 1,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?Service $service = null): array
    {
        $id = $service?->id;

        return [
            'slug' => ['required', 'alpha_dash', 'max:190', Rule::unique('services', 'slug')->ignore($id)],
            'categoryId' => ['required', 'integer', Rule::exists('categories', 'id')->where('type', 'service')],
            'title' => ['required', 'array', Localized::atLeastOne('Enter the service title in Bangla or English.')],
            'title.bn' => ['nullable', 'string', 'max:255'],
            'title.en' => ['nullable', 'string', 'max:255'],
            'shortDescription' => ['required', 'array', Localized::atLeastOne('Enter the short description in Bangla or English.')],
            'shortDescription.bn' => ['nullable', 'string', 'max:1000'],
            'shortDescription.en' => ['nullable', 'string', 'max:1000'],
            'bannerImage' => ['nullable', 'string', 'max:500'],
            'bannerAlt' => ['required', 'array', Localized::atLeastOne('Enter the banner alt text in Bangla or English.')],
            'bannerAlt.bn' => ['nullable', 'string', 'max:255'],
            'bannerAlt.en' => ['nullable', 'string', 'max:255'],
            'estimatedTime' => ['required', 'array', Localized::atLeastOne('Enter the estimated time in Bangla or English.')],
            'estimatedTime.bn' => ['nullable', 'string', 'max:255'],
            'estimatedTime.en' => ['nullable', 'string', 'max:255'],
            'warranty' => ['nullable', 'array'],
            'warranty.bn' => ['nullable', 'string', 'max:255'],
            'warranty.en' => ['nullable', 'string', 'max:255'],
            'priceFrom' => ['required', 'integer', 'min:0', 'max:10000000'],
            'includedItems' => ['required', 'array', 'min:1'],
            'includedItems.*.title' => ['required', 'array', Localized::atLeastOne('Enter each included item title in Bangla or English.')],
            'includedItems.*.title.bn' => ['nullable', 'string', 'max:255'],
            'includedItems.*.title.en' => ['nullable', 'string', 'max:255'],
            'includedItems.*.description' => ['required', 'array', Localized::atLeastOne('Enter each included item description in Bangla or English.')],
            'includedItems.*.description.bn' => ['nullable', 'string', 'max:1000'],
            'includedItems.*.description.en' => ['nullable', 'string', 'max:1000'],
            'pricingByVehicle' => ['required', 'array', 'min:1'],
            'pricingByVehicle.*.id' => ['nullable', 'string', 'alpha_dash', 'max:60'],
            'pricingByVehicle.*.label' => ['required', 'array', Localized::atLeastOne('Enter each vehicle pricing label in Bangla or English.')],
            'pricingByVehicle.*.label.bn' => ['nullable', 'string', 'max:255'],
            'pricingByVehicle.*.label.en' => ['nullable', 'string', 'max:255'],
            'pricingByVehicle.*.examples' => ['nullable', 'array'],
            'pricingByVehicle.*.examples.bn' => ['nullable', 'string', 'max:255'],
            'pricingByVehicle.*.examples.en' => ['nullable', 'string', 'max:255'],
            'pricingByVehicle.*.price' => ['required', 'integer', 'min:0', 'max:10000000'],
            'processSteps' => ['nullable', 'array'],
            'processSteps.*.title' => ['required', 'array', Localized::atLeastOne('Enter each process step title in Bangla or English.')],
            'processSteps.*.title.bn' => ['nullable', 'string', 'max:255'],
            'processSteps.*.title.en' => ['nullable', 'string', 'max:255'],
            'processSteps.*.text' => ['required', 'array', Localized::atLeastOne('Enter each process step text in Bangla or English.')],
            'processSteps.*.text.bn' => ['nullable', 'string', 'max:1000'],
            'processSteps.*.text.en' => ['nullable', 'string', 'max:1000'],
            'brands' => ['nullable', 'array'],
            'brands.*' => ['nullable', 'string', 'max:120'],
            'warrantyPolicy' => ['required', 'array'],
            'warrantyPolicy.title' => ['required', 'array', Localized::atLeastOne('Enter the warranty policy title in Bangla or English.')],
            'warrantyPolicy.title.bn' => ['nullable', 'string', 'max:255'],
            'warrantyPolicy.title.en' => ['nullable', 'string', 'max:255'],
            'warrantyPolicy.points' => ['nullable', 'array'],
            'warrantyPolicy.points.*' => ['required', 'array', Localized::atLeastOne('Enter each warranty point in Bangla or English.')],
            'warrantyPolicy.points.*.bn' => ['nullable', 'string', 'max:500'],
            'warrantyPolicy.points.*.en' => ['nullable', 'string', 'max:500'],
            'faqs' => ['nullable', 'array'],
            'faqs.*.q' => ['required', 'array', Localized::atLeastOne('Enter each FAQ question in Bangla or English.')],
            'faqs.*.q.bn' => ['nullable', 'string', 'max:1000'],
            'faqs.*.q.en' => ['nullable', 'string', 'max:1000'],
            'faqs.*.a' => ['required', 'array', Localized::atLeastOne('Enter each FAQ answer in Bangla or English.')],
            'faqs.*.a.bn' => ['nullable', 'string', 'max:2000'],
            'faqs.*.a.en' => ['nullable', 'string', 'max:2000'],
            'relatedSlugs' => ['nullable', 'array'],
            'relatedSlugs.*' => ['string', Rule::exists('services', 'slug')],
            'metaTitle' => ['required', 'array', Localized::atLeastOne('Enter the meta title in Bangla or English.')],
            'metaTitle.bn' => ['nullable', 'string', 'max:255'],
            'metaTitle.en' => ['nullable', 'string', 'max:255'],
            'metaDescription' => ['required', 'array', Localized::atLeastOne('Enter the meta description in Bangla or English.')],
            'metaDescription.bn' => ['nullable', 'string', 'max:500'],
            'metaDescription.en' => ['nullable', 'string', 'max:500'],
            'icon' => ['nullable', 'string', 'max:40'],
            'isActive' => ['boolean'],
            'sortOrder' => ['nullable', 'integer', 'min:0'],
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function attributes(array $data): array
    {
        return [
            'category_id' => $data['categoryId'],
            'slug' => $data['slug'],
            'title' => Localized::raw($data['title']),
            'short_description' => Localized::raw($data['shortDescription']),
            'banner_image' => $data['bannerImage'] ?? null,
            'banner_alt' => Localized::raw($data['bannerAlt']),
            'estimated_time' => Localized::raw($data['estimatedTime']),
            'warranty' => Localized::raw($data['warranty'] ?? ''),
            'price_from' => $data['priceFrom'],
            'included_items' => array_map(fn (array $item): array => [
                'title' => Localized::raw($item['title'] ?? ''),
                'description' => Localized::raw($item['description'] ?? ''),
            ], array_values($data['includedItems'])),
            'pricing_by_vehicle' => $this->pricingRows($data['pricingByVehicle']),
            'process_steps' => array_map(fn (array $step): array => [
                'title' => Localized::raw($step['title'] ?? ''),
                'text' => Localized::raw($step['text'] ?? ''),
            ], array_values($data['processSteps'] ?? [])),
            'brands' => array_values(array_filter($data['brands'] ?? [], fn ($brand): bool => $brand !== null && $brand !== '')),
            'warranty_policy' => [
                'title' => Localized::raw($data['warrantyPolicy']['title'] ?? ''),
                'points' => Localized::raws($data['warrantyPolicy']['points'] ?? []),
            ],
            'faqs' => array_map(fn (array $faq): array => [
                'q' => Localized::raw($faq['q'] ?? ''),
                'a' => Localized::raw($faq['a'] ?? ''),
            ], array_values($data['faqs'] ?? [])),
            'related_slugs' => array_values($data['relatedSlugs'] ?? []),
            'meta_title' => Localized::raw($data['metaTitle']),
            'meta_description' => Localized::raw($data['metaDescription']),
            'icon' => $data['icon'] ?? null,
            'is_active' => (bool) ($data['isActive'] ?? true),
            'sort_order' => $data['sortOrder'] ?? 0,
        ];
    }

    /**
     * Normalize vehicle pricing rows and guarantee every row has a unique,
     * URL-safe key. Rows without a key derive one from the English label.
     *
     * @param  array<int, array<string, mixed>>  $rows
     * @return list<array<string, mixed>>
     */
    private function pricingRows(array $rows): array
    {
        $used = [];
        $normalized = [];

        foreach (array_values($rows) as $index => $row) {
            $id = trim((string) ($row['id'] ?? ''));

            if ($id === '') {
                $id = Str::slug((string) Localized::pair($row['label'] ?? '')['en']);
            }

            if ($id === '') {
                $id = 'vehicle-'.($index + 1);
            }

            $base = $id;
            $counter = 2;

            while (in_array($id, $used, true)) {
                $id = $base.'-'.$counter++;
            }

            $used[] = $id;

            $normalized[] = [
                'id' => $id,
                'label' => Localized::raw($row['label'] ?? ''),
                'examples' => Localized::raw($row['examples'] ?? ''),
                'price' => (int) $row['price'],
            ];
        }

        return $normalized;
    }
}
