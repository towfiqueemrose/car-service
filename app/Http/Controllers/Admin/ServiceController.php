<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
    private function rules(?Service $service = null): array
    {
        $id = $service?->id;

        return [
            'slug' => ['required', 'alpha_dash', 'max:190', Rule::unique('services', 'slug')->ignore($id)],
            'categoryId' => ['required', 'integer', Rule::exists('categories', 'id')->where('type', 'service')],
            'title' => ['required', 'array'],
            'title.bn' => ['required', 'string', 'max:255'],
            'title.en' => ['required', 'string', 'max:255'],
            'shortDescription' => ['required', 'array'],
            'shortDescription.bn' => ['required', 'string', 'max:1000'],
            'shortDescription.en' => ['required', 'string', 'max:1000'],
            'bannerImage' => ['nullable', 'string', 'max:500'],
            'bannerAlt' => ['required', 'array'],
            'bannerAlt.bn' => ['required', 'string', 'max:255'],
            'bannerAlt.en' => ['required', 'string', 'max:255'],
            'estimatedTime' => ['required', 'array'],
            'estimatedTime.bn' => ['required', 'string', 'max:255'],
            'estimatedTime.en' => ['required', 'string', 'max:255'],
            'warranty' => ['nullable', 'array'],
            'warranty.bn' => ['nullable', 'string', 'max:255'],
            'warranty.en' => ['nullable', 'string', 'max:255'],
            'priceFrom' => ['required', 'integer', 'min:0', 'max:10000000'],
            'ratingAverage' => ['nullable', 'numeric', 'min:0', 'max:5'],
            'ratingCount' => ['nullable', 'integer', 'min:0'],
            'includedItems' => ['required', 'array', 'min:1'],
            'includedItems.*.title.bn' => ['required', 'string', 'max:255'],
            'includedItems.*.title.en' => ['required', 'string', 'max:255'],
            'includedItems.*.description.bn' => ['required', 'string', 'max:1000'],
            'includedItems.*.description.en' => ['required', 'string', 'max:1000'],
            'pricingByVehicle' => ['required', 'array', 'size:3'],
            'pricingByVehicle.*.id' => ['required', 'distinct', Rule::in(['sedan', 'suv', 'microbus'])],
            'pricingByVehicle.*.label.bn' => ['required', 'string', 'max:255'],
            'pricingByVehicle.*.label.en' => ['required', 'string', 'max:255'],
            'pricingByVehicle.*.examples.bn' => ['nullable', 'string', 'max:255'],
            'pricingByVehicle.*.examples.en' => ['nullable', 'string', 'max:255'],
            'pricingByVehicle.*.price' => ['required', 'integer', 'min:0', 'max:10000000'],
            'processSteps' => ['nullable', 'array'],
            'processSteps.*.title.bn' => ['required', 'string', 'max:255'],
            'processSteps.*.title.en' => ['required', 'string', 'max:255'],
            'processSteps.*.text.bn' => ['required', 'string', 'max:1000'],
            'processSteps.*.text.en' => ['required', 'string', 'max:1000'],
            'brands' => ['nullable', 'array'],
            'brands.*' => ['nullable', 'string', 'max:120'],
            'warrantyPolicy' => ['required', 'array'],
            'warrantyPolicy.title.bn' => ['required', 'string', 'max:255'],
            'warrantyPolicy.title.en' => ['required', 'string', 'max:255'],
            'warrantyPolicy.points' => ['nullable', 'array'],
            'warrantyPolicy.points.*.bn' => ['required', 'string', 'max:500'],
            'warrantyPolicy.points.*.en' => ['required', 'string', 'max:500'],
            'faqs' => ['nullable', 'array'],
            'faqs.*.q.bn' => ['required', 'string', 'max:1000'],
            'faqs.*.q.en' => ['required', 'string', 'max:1000'],
            'faqs.*.a.bn' => ['required', 'string', 'max:2000'],
            'faqs.*.a.en' => ['required', 'string', 'max:2000'],
            'reviews' => ['nullable', 'array'],
            'reviews.*.name.bn' => ['required', 'string', 'max:255'],
            'reviews.*.name.en' => ['required', 'string', 'max:255'],
            'reviews.*.car.bn' => ['required', 'string', 'max:255'],
            'reviews.*.car.en' => ['required', 'string', 'max:255'],
            'reviews.*.rating' => ['required', 'integer', 'min:1', 'max:5'],
            'reviews.*.comment.bn' => ['required', 'string', 'max:2000'],
            'reviews.*.comment.en' => ['required', 'string', 'max:2000'],
            'relatedSlugs' => ['nullable', 'array'],
            'relatedSlugs.*' => ['string', Rule::exists('services', 'slug')],
            'metaTitle' => ['required', 'array'],
            'metaTitle.bn' => ['required', 'string', 'max:255'],
            'metaTitle.en' => ['required', 'string', 'max:255'],
            'metaDescription' => ['required', 'array'],
            'metaDescription.bn' => ['required', 'string', 'max:500'],
            'metaDescription.en' => ['required', 'string', 'max:500'],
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
            'title' => $data['title'],
            'short_description' => $data['shortDescription'],
            'banner_image' => $data['bannerImage'] ?? null,
            'banner_alt' => $data['bannerAlt'],
            'estimated_time' => $data['estimatedTime'],
            'warranty' => $data['warranty'] ?? ['bn' => '', 'en' => ''],
            'price_from' => $data['priceFrom'],
            'rating_average' => $data['ratingAverage'] ?? 0,
            'rating_count' => $data['ratingCount'] ?? 0,
            'included_items' => array_values($data['includedItems']),
            'pricing_by_vehicle' => array_values($data['pricingByVehicle']),
            'process_steps' => array_values($data['processSteps'] ?? []),
            'brands' => array_values(array_filter($data['brands'] ?? [], fn ($brand): bool => $brand !== null && $brand !== '')),
            'warranty_policy' => [
                'title' => $data['warrantyPolicy']['title'],
                'points' => array_values($data['warrantyPolicy']['points'] ?? []),
            ],
            'faqs' => array_values($data['faqs'] ?? []),
            'reviews' => array_values($data['reviews'] ?? []),
            'related_slugs' => array_values($data['relatedSlugs'] ?? []),
            'meta_title' => $data['metaTitle'],
            'meta_description' => $data['metaDescription'],
            'icon' => $data['icon'] ?? null,
            'is_active' => (bool) ($data['isActive'] ?? true),
            'sort_order' => $data['sortOrder'] ?? 0,
        ];
    }
}
