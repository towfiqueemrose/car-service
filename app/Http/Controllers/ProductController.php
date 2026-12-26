<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Setting;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        $products = Product::query()
            ->with(['category', 'brand'])
            ->where('is_active', true)
            ->orderBy('id')
            ->get()
            ->map(fn (Product $product): array => $product->toSummary())
            ->all();

        return Inertia::render('shop/index', [
            'products' => $products,
        ]);
    }

    public function show(string $slug): Response
    {
        $product = Product::query()
            ->with(['category', 'brand'])
            ->where('is_active', true)
            ->where('slug', $slug)
            ->first();

        abort_if($product === null, 404);

        $detail = $product->toDetail();

        return Inertia::render('shop/show', [
            'product' => $detail,
            'pageSettings' => Setting::json(Setting::PRODUCT_PAGE_KEY),
            'reviews' => Inertia::defer(fn (): array => $product->toPublicReviews()),
            'relatedProducts' => Inertia::defer(fn (): array => $this->resolveProducts($product->related_slugs ?? [], 4)),
            'frequentlyBought' => Inertia::defer(fn (): array => $this->resolveProducts($product->frequently_bought ?? [], 3)),
        ]);
    }

    /**
     * @param  list<string>  $slugs
     * @return list<array<string, mixed>>
     */
    private function resolveProducts(array $slugs, int $limit): array
    {
        if ($slugs === []) {
            return [];
        }

        $products = Product::query()
            ->with(['category', 'brand'])
            ->where('is_active', true)
            ->whereIn('slug', $slugs)
            ->get()
            ->keyBy('slug');

        $resolved = [];

        foreach ($slugs as $slug) {
            if ($products->has($slug)) {
                $resolved[] = $products->get($slug)->toSummary();
            }
        }

        return array_slice($resolved, 0, $limit);
    }
}
