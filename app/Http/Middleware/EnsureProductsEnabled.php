<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureProductsEnabled
{
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless(Setting::productsEnabled(), 404);

        return $next($request);
    }
}
