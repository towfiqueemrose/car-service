<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use App\Models\Category;
use Inertia\Inertia;
use Inertia\Response;

class TaxonomyController extends Controller
{
    public function index(): Response
    {
        $categories = Category::query()
            ->withCount(['products', 'services'])
            ->orderByRaw("CASE WHEN type = 'product' THEN 0 ELSE 1 END")
            ->orderBy('sort_order')
            ->orderBy('name_en')
            ->get()
            ->map(fn (Category $category): array => $category->toAdminArray())
            ->all();

        $brands = Brand::query()
            ->withCount('products')
            ->orderBy('name')
            ->get()
            ->map(fn (Brand $brand): array => $brand->toAdminArray())
            ->all();

        return Inertia::render('admin/taxonomy', [
            'categories' => $categories,
            'brands' => $brands,
        ]);
    }
}
