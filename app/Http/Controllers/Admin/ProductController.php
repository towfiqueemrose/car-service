<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'category' => (string) $request->query('category', ''),
            'brand' => (string) $request->query('brand', ''),
            'stock' => (string) $request->query('stock', ''),
            'status' => (string) $request->query('status', ''),
        ];

        $products = Product::query()
            ->with(['category', 'brand'])
            ->when($filters['q'] !== '', function ($query) use ($filters) {
                $term = '%'.$filters['q'].'%';
                $query->where(function ($inner) use ($term) {
                    $inner->where('name->en', 'like', $term)
                        ->orWhere('name->bn', 'like', $term)
                        ->orWhere('sku', 'like', $term)
                        ->orWhere('slug', 'like', $term);
                });
            })
            ->when($filters['category'] !== '', fn ($query) => $query->where('category_id', $filters['category']))
            ->when($filters['brand'] !== '', fn ($query) => $query->where('brand_id', $filters['brand']))
            ->when($filters['stock'] !== '', fn ($query) => $query->where('stock_status', $filters['stock']))
            ->when($filters['status'] === 'active', fn ($query) => $query->where('is_active', true))
            ->when($filters['status'] === 'inactive', fn ($query) => $query->where('is_active', false))
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Product $product): array => $product->toAdminSummary());

        return Inertia::render('admin/products/index', [
            'products' => $products,
            'filters' => $filters,
            'categories' => $this->categoryOptions(),
            'brands' => $this->brandOptions(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/products/create', [
            'product' => null,
            'categories' => $this->categoryOptions(),
            'brands' => $this->brandOptions(),
            'productOptions' => $this->productOptions(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());

        Product::query()->create($this->attributes($data));

        return redirect()->route('admin.products.index')->with('success', 'Product created successfully.');
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('admin/products/edit', [
            'product' => $product->toAdminArray(),
            'categories' => $this->categoryOptions(),
            'brands' => $this->brandOptions(),
            'productOptions' => $this->productOptions($product->slug),
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $data = $request->validate($this->rules($product));

        $product->update($this->attributes($data));

        return redirect()->route('admin.products.index')->with('success', 'Product updated successfully.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        $product->delete();

        return back()->with('success', 'Product deleted.');
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function categoryOptions(): array
    {
        return Category::query()
            ->where('type', 'product')
            ->orderBy('sort_order')
            ->orderBy('name_en')
            ->get()
            ->map(fn (Category $category): array => ['id' => $category->id, 'name' => $category->localizedName()])
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function brandOptions(): array
    {
        return Brand::query()
            ->orderBy('name')
            ->get()
            ->map(fn (Brand $brand): array => ['id' => $brand->id, 'name' => $brand->name])
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function productOptions(?string $exceptSlug = null): array
    {
        return Product::query()
            ->orderBy('id')
            ->get()
            ->map(fn (Product $product): array => [
                'slug' => $product->slug,
                'name' => $product->name,
                'isCurrent' => $product->slug === $exceptSlug,
            ])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?Product $product = null): array
    {
        $id = $product?->id;

        return [
            'slug' => ['required', 'alpha_dash', 'max:190', Rule::unique('products', 'slug')->ignore($id)],
            'sku' => ['required', 'string', 'max:80', Rule::unique('products', 'sku')->ignore($id)],
            'categoryId' => ['required', 'integer', Rule::exists('categories', 'id')->where('type', 'product')],
            'brandId' => ['required', 'integer', Rule::exists('brands', 'id')],
            'name' => ['required', 'array'],
            'name.bn' => ['required', 'string', 'max:255'],
            'name.en' => ['required', 'string', 'max:255'],
            'price' => ['required', 'integer', 'min:0', 'max:10000000'],
            'discountPrice' => ['nullable', 'integer', 'min:0', 'lt:price'],
            'vatNote' => ['required', 'array'],
            'vatNote.bn' => ['required', 'string', 'max:255'],
            'vatNote.en' => ['required', 'string', 'max:255'],
            'stockStatus' => ['required', Rule::in(Product::STOCK_STATUSES)],
            'stockCount' => ['required', 'integer', 'min:0'],
            'shortDescription' => ['required', 'array'],
            'shortDescription.bn' => ['required', 'string', 'max:1000'],
            'shortDescription.en' => ['required', 'string', 'max:1000'],
            'images' => ['required', 'array', 'min:1'],
            'images.*.src' => ['required', 'string', 'max:500'],
            'images.*.alt.bn' => ['required', 'string', 'max:255'],
            'images.*.alt.en' => ['required', 'string', 'max:255'],
            'highlights' => ['required', 'array', 'min:1'],
            'highlights.*.bn' => ['required', 'string', 'max:500'],
            'highlights.*.en' => ['required', 'string', 'max:500'],
            'description' => ['required', 'array', 'min:1'],
            'description.*.bn' => ['required', 'string', 'max:5000'],
            'description.*.en' => ['required', 'string', 'max:5000'],
            'specs' => ['required', 'array', 'min:1'],
            'specs.*.label.bn' => ['required', 'string', 'max:255'],
            'specs.*.label.en' => ['required', 'string', 'max:255'],
            'specs.*.value.bn' => ['required', 'string', 'max:500'],
            'specs.*.value.en' => ['required', 'string', 'max:500'],
            'warranty' => ['required', 'array'],
            'warranty.title.bn' => ['required', 'string', 'max:255'],
            'warranty.title.en' => ['required', 'string', 'max:255'],
            'warranty.points' => ['required', 'array', 'min:1'],
            'warranty.points.*.bn' => ['required', 'string', 'max:500'],
            'warranty.points.*.en' => ['required', 'string', 'max:500'],
            'returns' => ['required', 'array'],
            'returns.title.bn' => ['required', 'string', 'max:255'],
            'returns.title.en' => ['required', 'string', 'max:255'],
            'returns.points' => ['required', 'array', 'min:1'],
            'returns.points.*.bn' => ['required', 'string', 'max:500'],
            'returns.points.*.en' => ['required', 'string', 'max:500'],
            'fulfillment' => ['required', 'array'],
            'fulfillment.delivery.charge' => ['required', 'integer', 'min:0'],
            'fulfillment.delivery.eta.bn' => ['required', 'string', 'max:255'],
            'fulfillment.delivery.eta.en' => ['required', 'string', 'max:255'],
            'fulfillment.delivery.note.bn' => ['required', 'string', 'max:255'],
            'fulfillment.delivery.note.en' => ['required', 'string', 'max:255'],
            'fulfillment.fitting.charge' => ['required', 'integer', 'min:0'],
            'fulfillment.fitting.time.bn' => ['required', 'string', 'max:255'],
            'fulfillment.fitting.time.en' => ['required', 'string', 'max:255'],
            'fulfillment.fitting.note.bn' => ['required', 'string', 'max:255'],
            'fulfillment.fitting.note.en' => ['required', 'string', 'max:255'],
            'ratingAverage' => ['nullable', 'numeric', 'min:0', 'max:5'],
            'ratingCount' => ['nullable', 'integer', 'min:0'],
            'reviews' => ['nullable', 'array'],
            'reviews.*.name.bn' => ['required', 'string', 'max:255'],
            'reviews.*.name.en' => ['required', 'string', 'max:255'],
            'reviews.*.car.bn' => ['required', 'string', 'max:255'],
            'reviews.*.car.en' => ['required', 'string', 'max:255'],
            'reviews.*.rating' => ['required', 'integer', 'min:1', 'max:5'],
            'reviews.*.date' => ['required', 'date_format:Y-m-d'],
            'reviews.*.comment.bn' => ['required', 'string', 'max:2000'],
            'reviews.*.comment.en' => ['required', 'string', 'max:2000'],
            'relatedSlugs' => ['nullable', 'array'],
            'relatedSlugs.*' => ['string', Rule::exists('products', 'slug')],
            'frequentlyBought' => ['nullable', 'array'],
            'frequentlyBought.*' => ['string', Rule::exists('products', 'slug')],
            'metaTitle' => ['required', 'array'],
            'metaTitle.bn' => ['required', 'string', 'max:255'],
            'metaTitle.en' => ['required', 'string', 'max:255'],
            'metaDescription' => ['required', 'array'],
            'metaDescription.bn' => ['required', 'string', 'max:500'],
            'metaDescription.en' => ['required', 'string', 'max:500'],
            'fitmentAvailable' => ['boolean'],
            'soldCount' => ['nullable', 'integer', 'min:0'],
            'isActive' => ['boolean'],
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
            'brand_id' => $data['brandId'],
            'slug' => $data['slug'],
            'sku' => $data['sku'],
            'name' => $data['name'],
            'price' => $data['price'],
            'discount_price' => $data['discountPrice'] ?? null,
            'vat_note' => $data['vatNote'],
            'stock_status' => $data['stockStatus'],
            'stock_count' => $data['stockCount'],
            'short_description' => $data['shortDescription'],
            'images' => $data['images'],
            'highlights' => $data['highlights'],
            'description' => $data['description'],
            'specs' => $data['specs'],
            'warranty' => $data['warranty'],
            'returns' => $data['returns'],
            'fulfillment' => $data['fulfillment'],
            'rating_average' => $data['ratingAverage'] ?? 0,
            'rating_count' => $data['ratingCount'] ?? 0,
            'reviews' => array_values($data['reviews'] ?? []),
            'related_slugs' => array_values($data['relatedSlugs'] ?? []),
            'frequently_bought' => array_values($data['frequentlyBought'] ?? []),
            'meta_title' => $data['metaTitle'],
            'meta_description' => $data['metaDescription'],
            'fitment_available' => (bool) ($data['fitmentAvailable'] ?? false),
            'sold_count' => $data['soldCount'] ?? 0,
            'is_active' => (bool) ($data['isActive'] ?? true),
        ];
    }
}
