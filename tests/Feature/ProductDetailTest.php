<?php

use App\Support\ProductCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

test('shop index renders product summaries', function () {
    $summaries = ProductCatalog::summaries();

    $this->get('/shop')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/index')
            ->has('products', count($summaries))
            ->where('products.0.slug', $summaries[0]['slug'])
            ->where('products.0.sku', $summaries[0]['sku'])
            ->where('products.0.image', $summaries[0]['image'])
            ->has('products.0.rating'));
});

test('product detail page renders for a valid slug', function () {
    $slug = 'mobil-1-5w30-engine-oil-4l';
    $product = ProductCatalog::find($slug);
    $related = ProductCatalog::related($slug, 4);
    $bundle = ProductCatalog::frequentlyBought($slug);

    $this->get("/shop/{$slug}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/show')
            ->where('product.slug', $slug)
            ->where('product.sku', $product['sku'])
            ->where('product.metaTitle.en', $product['metaTitle']['en'])
            ->where('product.metaDescription.bn', $product['metaDescription']['bn'])
            ->has('product.images', 3)
            ->has('product.highlights', count($product['highlights']))
            ->has('product.description', count($product['description']))
            ->has('product.specs', count($product['specs']))
            ->has('product.warranty.points', count($product['warranty']['points']))
            ->has('product.returns.points', count($product['returns']['points']))
            ->has('product.reviews', count($product['reviews']))
            ->missing('reviews')
            ->missing('relatedProducts')
            ->missing('frequentlyBought')
            ->loadDeferredProps(fn (Assert $deferred) => $deferred
                ->has('reviews', count($product['reviews']))
                ->where('reviews.0.name.en', $product['reviews'][0]['name']['en'])
                ->has('relatedProducts', count($related))
                ->where('relatedProducts.0.slug', $related[0]['slug'])
                ->has('frequentlyBought', count($bundle))
                ->where('frequentlyBought.0.slug', $bundle[0]['slug'])));
});

test('out of stock product still renders with its stock state', function () {
    $this->get('/shop/iridium-spark-plug-set-4')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/show')
            ->where('product.slug', 'iridium-spark-plug-set-4')
            ->where('product.stockStatus', 'out_of_stock')
            ->where('product.stockCount', 0));
});

test('unknown product slug returns a 404 response', function () {
    $this->get('/shop/does-not-exist')->assertNotFound();
});

test('product catalog entries are complete and reference valid images and slugs', function () {
    $all = ProductCatalog::all();
    $summaries = ProductCatalog::summaries();

    expect($all)->toHaveCount(6);
    expect($summaries)->toHaveCount(6);

    foreach ($summaries as $summary) {
        expect($summary)->toHaveKeys([
            'slug',
            'name',
            'brand',
            'sku',
            'category',
            'price',
            'discountPrice',
            'stockStatus',
            'stockCount',
            'image',
            'imageAlt',
            'rating',
        ]);
    }

    foreach ($all as $slug => $product) {
        expect($product['slug'])->toBe($slug);
        expect($product['sku'])->not->toBeEmpty();
        expect($product['images'])->toHaveCount(3);
        expect($product['highlights'])->not->toBeEmpty();
        expect($product['description'])->not->toBeEmpty();
        expect($product['specs'])->not->toBeEmpty();
        expect($product['warranty']['points'])->not->toBeEmpty();
        expect($product['returns']['points'])->not->toBeEmpty();
        expect($product['metaTitle']['en'])->not->toBeEmpty();
        expect($product['metaDescription']['bn'])->not->toBeEmpty();
        expect($product['fulfillment']['delivery']['charge'])->toBeInt();
        expect($product['fulfillment']['fitting']['time']['en'] ?? '')->not->toBeEmpty();

        foreach ($product['images'] as $image) {
            expect(file_exists(public_path(ltrim($image['src'], '/'))))
                ->toBeTrue("Missing image {$image['src']} for {$slug}");
            expect($image['alt']['bn'])->not->toBeEmpty();
            expect($image['alt']['en'])->not->toBeEmpty();
        }

        foreach ($product['specs'] as $spec) {
            expect($spec['value']['bn'])->not->toBeEmpty();
            expect($spec['value']['en'])->not->toBeEmpty();
        }

        if ($product['discountPrice'] !== null) {
            expect($product['discountPrice'])->toBeLessThan($product['price']);
        }

        if ($product['stockStatus'] === 'low_stock') {
            expect($product['stockCount'])->toBeGreaterThan(0);
        }

        if ($product['stockStatus'] === 'out_of_stock') {
            expect($product['stockCount'])->toBe(0);
        }

        $related = ProductCatalog::related($slug, 4);

        expect($related)->not->toBeEmpty();

        foreach ($related as $item) {
            expect($item['slug'])->not->toBe($slug);
            expect(ProductCatalog::find($item['slug']))->not->toBeNull();
            expect($item['sku'])->not->toBeEmpty();
            expect($item['image'])->not->toBeEmpty();
        }

        $bundle = ProductCatalog::frequentlyBought($slug);

        expect($bundle)->not->toBeEmpty();

        foreach ($bundle as $item) {
            expect($item['slug'])->not->toBe($slug);
            expect(ProductCatalog::find($item['slug']))->not->toBeNull();
        }
    }
});
