<?php

use App\Mail\ProductBackInStock;
use App\Models\Product;
use App\Models\StockNotification;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

function stockNotifyAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

function stockNotifyProduct(string $slug = 'iridium-spark-plug-set-4'): Product
{
    return Product::query()->where('slug', $slug)->firstOrFail();
}

test('visitors can subscribe to back in stock alerts for out of stock products', function () {
    $product = stockNotifyProduct();

    $this->from("/shop/{$product->slug}")
        ->post("/shop/{$product->slug}/notify", [
            'email' => 'Buyer@Example.com',
        ])
        ->assertRedirect("/shop/{$product->slug}")
        ->assertSessionHas('success');

    $this->assertDatabaseHas('stock_notifications', [
        'product_id' => $product->id,
        'email' => 'buyer@example.com',
        'notified_at' => null,
    ]);

    // Submitting the same email again does not create a duplicate row.
    $this->post("/shop/{$product->slug}/notify", [
        'email' => 'buyer@example.com',
    ])->assertRedirect();

    expect(StockNotification::query()->where('product_id', $product->id)->count())
        ->toBe(1);
});

test('back in stock alerts validate email and stock state', function () {
    $outOfStock = stockNotifyProduct();
    $inStock = stockNotifyProduct('mobil-1-5w30-engine-oil-4l');

    $this->from("/shop/{$outOfStock->slug}")
        ->post("/shop/{$outOfStock->slug}/notify", ['email' => 'not-an-email'])
        ->assertSessionHasErrors('email');

    $this->from("/shop/{$inStock->slug}")
        ->post("/shop/{$inStock->slug}/notify", ['email' => 'buyer@example.com'])
        ->assertSessionHasErrors('email');

    $this->post('/shop/does-not-exist/notify', [
        'email' => 'buyer@example.com',
    ])->assertNotFound();

    expect(StockNotification::query()->count())->toBe(0);
});

test('admin edit page shows pending stock notification count', function () {
    $product = stockNotifyProduct();

    StockNotification::query()->create([
        'product_id' => $product->id,
        'email' => 'waiting@example.com',
    ]);

    $this->actingAs(stockNotifyAdmin())
        ->get("/admin/products/{$product->id}/edit")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/edit')
            ->where('pendingStockNotifications', 1)
            ->missing('product.stockCount'));
});

test('restocking a product emails waiting subscribers once', function () {
    Mail::fake();

    $product = stockNotifyProduct();

    foreach (['first@example.com', 'second@example.com'] as $email) {
        StockNotification::query()->create([
            'product_id' => $product->id,
            'email' => $email,
        ]);
    }

    $admin = stockNotifyAdmin();
    $payload = $product->toAdminArray();
    unset($payload['id']);
    $payload['stockStatus'] = 'in_stock';

    $this->actingAs($admin)
        ->put("/admin/products/{$product->id}", $payload)
        ->assertRedirect(route('admin.products.index'));

    expect($product->fresh()->stock_status)->toBe('in_stock')
        ->and(StockNotification::query()->whereNotNull('notified_at')->count())
        ->toBe(2);

    expect(Mail::sent(ProductBackInStock::class)->count())->toBe(2);
    Mail::assertSent(
        ProductBackInStock::class,
        fn (ProductBackInStock $mail): bool => $mail->hasTo('first@example.com'),
    );

    // A later status change does not email the same subscribers again.
    $secondPayload = $product->fresh()->toAdminArray();
    unset($secondPayload['id']);
    $secondPayload['stockStatus'] = 'low_stock';

    $this->actingAs($admin)
        ->put("/admin/products/{$product->id}", $secondPayload)
        ->assertRedirect(route('admin.products.index'));

    expect(Mail::sent(ProductBackInStock::class)->count())->toBe(2);
});

test('products can be saved without a stock count', function () {
    $admin = stockNotifyAdmin();
    $product = stockNotifyProduct('mobil-1-5w30-engine-oil-4l');
    $payload = $product->toAdminArray();
    unset($payload['id']);
    $payload['stockStatus'] = 'out_of_stock';
    $payload['stockCount'] = 99;

    $this->actingAs($admin)
        ->put("/admin/products/{$product->id}", $payload)
        ->assertRedirect(route('admin.products.index'))
        ->assertSessionHasNoErrors();

    expect($product->fresh()->stock_status)->toBe('out_of_stock');
});
