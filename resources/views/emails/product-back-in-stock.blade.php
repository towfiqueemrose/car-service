<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <title>{{ $product->name['en'] ?: $product->name['bn'] }}</title>
    </head>
    <body style="font-family: Arial, sans-serif; color: #0e1013; line-height: 1.6;">
        <h1 style="font-size: 20px;">Good news — it’s back in stock</h1>
        <p>
            {{ $product->name['en'] ?: $product->name['bn'] }} is available again.
        </p>
        <p>
            <a href="{{ route('shop.show', $product->slug) }}">
                View product
            </a>
        </p>
        <p style="color: #5b6169; font-size: 13px;">
            You are receiving this email because you asked to be notified when this product returned.
        </p>
    </body>
</html>
