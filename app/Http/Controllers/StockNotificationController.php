<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\StockNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class StockNotificationController extends Controller
{
    public function store(Request $request, string $slug): RedirectResponse
    {
        $product = Product::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->first();

        abort_if($product === null, 404);

        $data = $request->validate([
            'email' => ['required', 'email', 'max:190'],
        ]);

        if ($product->stock_status !== 'out_of_stock') {
            return back()->withErrors([
                'email' => 'This product is currently in stock.',
            ]);
        }

        StockNotification::query()->updateOrCreate(
            [
                'product_id' => $product->id,
                'email' => strtolower(trim($data['email'])),
            ],
            ['notified_at' => null],
        );

        return back()->with(
            'success',
            'We will notify you when this product is back in stock.',
        );
    }
}
