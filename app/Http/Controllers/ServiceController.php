<?php

namespace App\Http\Controllers;

use App\Support\ServiceCatalog;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function show(string $slug): Response
    {
        $service = ServiceCatalog::find($slug);

        abort_if($service === null, 404);

        return Inertia::render('services/show', [
            'service' => $service,
            'reviews' => Inertia::defer(fn (): array => $service['reviews']),
            'relatedServices' => Inertia::defer(fn (): array => ServiceCatalog::related($slug, 4)),
        ]);
    }
}
