<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\ProductBackInStock;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\StockNotification;
use App\Support\Localized;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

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
            'pendingStockNotifications' => 0,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());

        Product::query()->create($this->attributes($data));

        return redirect()->route('admin.products.index')->with('success', 'Product created successfully.');
    }

    public function show(Product $product): Response
    {
        $product->load(['category', 'brand']);

        return Inertia::render('admin/products/show', [
            'product' => [
                ...$product->toAdminArray(),
                'category' => $product->category?->localizedName(),
                'brand' => $product->brand?->name,
                'pendingStockNotifications' => $product->stockNotifications()
                    ->whereNull('notified_at')
                    ->count(),
                'createdAt' => $product->created_at?->toDateTimeString(),
                'updatedAt' => $product->updated_at?->toDateTimeString(),
            ],
        ]);
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('admin/products/edit', [
            'product' => $product->toAdminArray(),
            'categories' => $this->categoryOptions(),
            'brands' => $this->brandOptions(),
            'productOptions' => $this->productOptions($product->slug),
            'pendingStockNotifications' => $product->stockNotifications()
                ->whereNull('notified_at')
                ->count(),
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $data = $request->validate($this->rules($product));
        $previousStockStatus = $product->stock_status;

        $product->update($this->attributes($data));

        if (
            $previousStockStatus === 'out_of_stock'
            && $product->stock_status !== 'out_of_stock'
        ) {
            $this->notifyStockSubscribers($product);
        }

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
            'name' => ['required', 'array', Localized::atLeastOne('Enter the product name in Bangla or English.')],
            'name.bn' => ['nullable', 'string', 'max:255'],
            'name.en' => ['nullable', 'string', 'max:255'],
            'price' => ['required', 'integer', 'min:0', 'max:10000000'],
            'discountPrice' => ['nullable', 'integer', 'min:0', 'lt:price'],
            'vatNote' => ['required', 'array', Localized::atLeastOne('Enter the VAT note in Bangla or English.')],
            'vatNote.bn' => ['nullable', 'string', 'max:255'],
            'vatNote.en' => ['nullable', 'string', 'max:255'],
            'stockStatus' => ['required', Rule::in(Product::STOCK_STATUSES)],
            'shortDescription' => ['required', 'array', Localized::atLeastOne('Enter the short description in Bangla or English.')],
            'shortDescription.bn' => ['nullable', 'string', 'max:1000'],
            'shortDescription.en' => ['nullable', 'string', 'max:1000'],
            'images' => ['required', 'array', 'min:1'],
            'images.*.src' => ['required', 'string', 'max:500'],
            'images.*.alt' => ['required', 'array', Localized::atLeastOne('Enter each image alt text in Bangla or English.')],
            'images.*.alt.bn' => ['nullable', 'string', 'max:255'],
            'images.*.alt.en' => ['nullable', 'string', 'max:255'],
            'highlights' => ['required', 'array', 'min:1'],
            'highlights.*' => ['required', 'array', Localized::atLeastOne('Enter each highlight in Bangla or English.')],
            'highlights.*.bn' => ['nullable', 'string', 'max:500'],
            'highlights.*.en' => ['nullable', 'string', 'max:500'],
            'description' => ['required', 'array', 'min:1'],
            'description.*' => ['required', 'array', Localized::atLeastOne('Enter each description paragraph in Bangla or English.')],
            'description.*.bn' => ['nullable', 'string', 'max:5000'],
            'description.*.en' => ['nullable', 'string', 'max:5000'],
            'specs' => ['required', 'array', 'min:1'],
            'specs.*.label' => ['required', 'array', Localized::atLeastOne('Enter each specification label in Bangla or English.')],
            'specs.*.label.bn' => ['nullable', 'string', 'max:255'],
            'specs.*.label.en' => ['nullable', 'string', 'max:255'],
            'specs.*.value' => ['required', 'array', Localized::atLeastOne('Enter each specification value in Bangla or English.')],
            'specs.*.value.bn' => ['nullable', 'string', 'max:500'],
            'specs.*.value.en' => ['nullable', 'string', 'max:500'],
            'warranty' => ['required', 'array'],
            'warranty.title' => ['required', 'array', Localized::atLeastOne('Enter the warranty title in Bangla or English.')],
            'warranty.title.bn' => ['nullable', 'string', 'max:255'],
            'warranty.title.en' => ['nullable', 'string', 'max:255'],
            'warranty.points' => ['required', 'array', 'min:1'],
            'warranty.points.*' => ['required', 'array', Localized::atLeastOne('Enter each warranty point in Bangla or English.')],
            'warranty.points.*.bn' => ['nullable', 'string', 'max:500'],
            'warranty.points.*.en' => ['nullable', 'string', 'max:500'],
            'returns' => ['required', 'array'],
            'returns.title' => ['required', 'array', Localized::atLeastOne('Enter the return policy title in Bangla or English.')],
            'returns.title.bn' => ['nullable', 'string', 'max:255'],
            'returns.title.en' => ['nullable', 'string', 'max:255'],
            'returns.points' => ['required', 'array', 'min:1'],
            'returns.points.*' => ['required', 'array', Localized::atLeastOne('Enter each return policy point in Bangla or English.')],
            'returns.points.*.bn' => ['nullable', 'string', 'max:500'],
            'returns.points.*.en' => ['nullable', 'string', 'max:500'],
            'fulfillment' => ['required', 'array'],
            'fulfillment.delivery' => ['required', 'array'],
            'fulfillment.delivery.charge' => ['required', 'integer', 'min:0'],
            'fulfillment.delivery.eta' => ['required', 'array', Localized::atLeastOne('Enter the delivery ETA in Bangla or English.')],
            'fulfillment.delivery.eta.bn' => ['nullable', 'string', 'max:255'],
            'fulfillment.delivery.eta.en' => ['nullable', 'string', 'max:255'],
            'fulfillment.delivery.note' => ['required', 'array', Localized::atLeastOne('Enter the delivery note in Bangla or English.')],
            'fulfillment.delivery.note.bn' => ['nullable', 'string', 'max:255'],
            'fulfillment.delivery.note.en' => ['nullable', 'string', 'max:255'],
            'fulfillment.fitting' => ['required', 'array'],
            'fulfillment.fitting.charge' => ['required', 'integer', 'min:0'],
            'fulfillment.fitting.time' => ['required', 'array', Localized::atLeastOne('Enter the fitting time in Bangla or English.')],
            'fulfillment.fitting.time.bn' => ['nullable', 'string', 'max:255'],
            'fulfillment.fitting.time.en' => ['nullable', 'string', 'max:255'],
            'fulfillment.fitting.note' => ['required', 'array', Localized::atLeastOne('Enter the fitting note in Bangla or English.')],
            'fulfillment.fitting.note.bn' => ['nullable', 'string', 'max:255'],
            'fulfillment.fitting.note.en' => ['nullable', 'string', 'max:255'],
            'ratingAverage' => ['nullable', 'numeric', 'min:0', 'max:5'],
            'ratingCount' => ['nullable', 'integer', 'min:0'],
            'reviews' => ['nullable', 'array'],
            'reviews.*.name' => ['required', 'array', Localized::atLeastOne('Enter each reviewer name in Bangla or English.')],
            'reviews.*.name.bn' => ['nullable', 'string', 'max:255'],
            'reviews.*.name.en' => ['nullable', 'string', 'max:255'],
            'reviews.*.car' => ['required', 'array', Localized::atLeastOne('Enter each reviewer car in Bangla or English.')],
            'reviews.*.car.bn' => ['nullable', 'string', 'max:255'],
            'reviews.*.car.en' => ['nullable', 'string', 'max:255'],
            'reviews.*.rating' => ['required', 'integer', 'min:1', 'max:5'],
            'reviews.*.date' => ['required', 'date_format:Y-m-d'],
            'reviews.*.comment' => ['required', 'array', Localized::atLeastOne('Enter each review comment in Bangla or English.')],
            'reviews.*.comment.bn' => ['nullable', 'string', 'max:2000'],
            'reviews.*.comment.en' => ['nullable', 'string', 'max:2000'],
            'relatedSlugs' => ['nullable', 'array'],
            'relatedSlugs.*' => ['string', Rule::exists('products', 'slug')],
            'frequentlyBought' => ['nullable', 'array'],
            'frequentlyBought.*' => ['string', Rule::exists('products', 'slug')],
            'metaTitle' => ['required', 'array', Localized::atLeastOne('Enter the meta title in Bangla or English.')],
            'metaTitle.bn' => ['nullable', 'string', 'max:255'],
            'metaTitle.en' => ['nullable', 'string', 'max:255'],
            'metaDescription' => ['required', 'array', Localized::atLeastOne('Enter the meta description in Bangla or English.')],
            'metaDescription.bn' => ['nullable', 'string', 'max:500'],
            'metaDescription.en' => ['nullable', 'string', 'max:500'],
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
        $policy = fn (array $policy): array => [
            'title' => Localized::raw($policy['title'] ?? ''),
            'points' => Localized::raws($policy['points'] ?? []),
        ];

        $fulfillment = $data['fulfillment'];

        return [
            'category_id' => $data['categoryId'],
            'brand_id' => $data['brandId'],
            'slug' => $data['slug'],
            'sku' => $data['sku'],
            'name' => Localized::raw($data['name']),
            'price' => $data['price'],
            'discount_price' => $data['discountPrice'] ?? null,
            'vat_note' => Localized::raw($data['vatNote']),
            'stock_status' => $data['stockStatus'],
            'short_description' => Localized::raw($data['shortDescription']),
            'images' => array_map(fn (array $image): array => [
                'src' => (string) $image['src'],
                'alt' => Localized::raw($image['alt'] ?? ''),
            ], $data['images']),
            'highlights' => Localized::raws($data['highlights']),
            'description' => Localized::raws($data['description']),
            'specs' => array_map(fn (array $spec): array => [
                'label' => Localized::raw($spec['label'] ?? ''),
                'value' => Localized::raw($spec['value'] ?? ''),
            ], $data['specs']),
            'warranty' => $policy($data['warranty']),
            'returns' => $policy($data['returns']),
            'fulfillment' => [
                'delivery' => [
                    'charge' => (int) $fulfillment['delivery']['charge'],
                    'eta' => Localized::raw($fulfillment['delivery']['eta'] ?? ''),
                    'note' => Localized::raw($fulfillment['delivery']['note'] ?? ''),
                ],
                'fitting' => [
                    'charge' => (int) $fulfillment['fitting']['charge'],
                    'time' => Localized::raw($fulfillment['fitting']['time'] ?? ''),
                    'note' => Localized::raw($fulfillment['fitting']['note'] ?? ''),
                ],
            ],
            'rating_average' => $data['ratingAverage'] ?? 0,
            'rating_count' => $data['ratingCount'] ?? 0,
            'reviews' => array_map(fn (array $review): array => [
                'name' => Localized::raw($review['name'] ?? ''),
                'car' => Localized::raw($review['car'] ?? ''),
                'rating' => (int) $review['rating'],
                'date' => (string) $review['date'],
                'comment' => Localized::raw($review['comment'] ?? ''),
            ], array_values($data['reviews'] ?? [])),
            'related_slugs' => array_values($data['relatedSlugs'] ?? []),
            'frequently_bought' => array_values($data['frequentlyBought'] ?? []),
            'meta_title' => Localized::raw($data['metaTitle']),
            'meta_description' => Localized::raw($data['metaDescription']),
            'fitment_available' => (bool) ($data['fitmentAvailable'] ?? false),
            'sold_count' => $data['soldCount'] ?? 0,
            'is_active' => (bool) ($data['isActive'] ?? true),
        ];
    }

    private function notifyStockSubscribers(Product $product): void
    {
        $subscriptions = StockNotification::query()
            ->where('product_id', $product->id)
            ->whereNull('notified_at')
            ->get();

        foreach ($subscriptions as $subscription) {
            try {
                Mail::to($subscription->email)->send(
                    new ProductBackInStock($product),
                );
                $subscription->forceFill(['notified_at' => now()])->save();
            } catch (Throwable $exception) {
                report($exception);
            }
        }
    }
}
