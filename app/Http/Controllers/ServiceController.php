<?php

namespace App\Http\Controllers;

use App\Models\Service;
use App\Models\Setting;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('services', [
            'services' => $this->listing(),
        ]);
    }

    public function show(string $slug): Response
    {
        $service = Service::query()
            ->with('category')
            ->where('is_active', true)
            ->where('slug', $slug)
            ->first();

        abort_if($service === null, 404);

        $detail = $service->toDetail();

        return Inertia::render('services/show', [
            'service' => $detail,
            'pageSettings' => Setting::json(Setting::SERVICE_PAGE_KEY),
            'reviews' => Inertia::defer(fn (): array => $service->toPublicReviews()),
            'relatedServices' => Inertia::defer(fn (): array => $this->resolveRelated($service->related_slugs ?? [], 4)),
        ]);
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function listing(?int $limit = null): array
    {
        $query = Service::query()
            ->with('category')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id');

        if ($limit !== null) {
            $query->limit($limit);
        }

        return $query->get()->map(fn (Service $service): array => $service->toListing())->all();
    }

    /**
     * @param  list<string>  $slugs
     * @return list<array<string, mixed>>
     */
    private function resolveRelated(array $slugs, int $limit): array
    {
        if ($slugs === []) {
            return [];
        }

        $services = Service::query()
            ->with('category')
            ->where('is_active', true)
            ->whereIn('slug', $slugs)
            ->get()
            ->keyBy('slug');

        $resolved = [];

        foreach ($slugs as $slug) {
            if ($services->has($slug)) {
                $resolved[] = $services->get($slug)->toRelated();
            }
        }

        return array_slice($resolved, 0, $limit);
    }
}
