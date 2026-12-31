<?php

namespace App\Support;

use App\Models\Service;
use Illuminate\Validation\ValidationException;

final class BookingForm
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public static function services(): array
    {
        return Service::query()
            ->with('category')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Service $service): array => $service->toSummary())
            ->values()
            ->all();
    }

    /**
     * @param  array<int, array<string, mixed>>  $services
     * @return array{service: string, vehicle: string}
     */
    public static function resolveSelection(array $services, string $service, string $vehicle): array
    {
        $allVehicleIds = collect($services)
            ->flatMap(fn (array $item): array => self::vehicleIds($item['pricingByVehicle'] ?? null))
            ->unique()
            ->values()
            ->all();

        if (! in_array($vehicle, $allVehicleIds, true)) {
            $vehicle = in_array('sedan', $allVehicleIds, true)
                ? 'sedan'
                : ($allVehicleIds[0] ?? 'sedan');
        }

        $serviceSlugs = array_values(array_filter(
            array_column($services, 'slug'),
            fn (mixed $slug): bool => is_string($slug) && $slug !== '',
        ));

        if (! in_array($service, $serviceSlugs, true)) {
            $service = '';
        }

        if ($service !== '') {
            $selected = collect($services)->firstWhere('slug', $service);
            $serviceVehicleIds = is_array($selected)
                ? self::vehicleIds($selected['pricingByVehicle'] ?? null)
                : [];

            if (! in_array($vehicle, $serviceVehicleIds, true)) {
                $vehicle = $serviceVehicleIds[0] ?? $vehicle;
            }
        }

        return ['service' => $service, 'vehicle' => $vehicle];
    }

    /**
     * @param  array<int, array<string, mixed>>  $services
     * @return array{services: list<string>, vehicle: string}
     */
    public static function resolveMultiSelection(array $services, mixed $serviceQuery, string $vehicle): array
    {
        $validSlugs = array_values(array_filter(
            array_column($services, 'slug'),
            fn (mixed $slug): bool => is_string($slug) && $slug !== '',
        ));

        $selected = array_values(array_filter(
            self::normalizeSlugs($serviceQuery),
            fn (string $slug): bool => in_array($slug, $validSlugs, true),
        ));

        $allVehicleIds = [];

        foreach ($services as $service) {
            foreach (self::vehicleIds($service['pricingByVehicle'] ?? null) as $id) {
                if (! in_array($id, $allVehicleIds, true)) {
                    $allVehicleIds[] = $id;
                }
            }
        }

        $allowedVehicleIds = $selected === []
            ? $allVehicleIds
            : self::vehicleIdsForSelection($services, $selected);

        if (! in_array($vehicle, $allowedVehicleIds, true)) {
            $vehicle = in_array('sedan', $allowedVehicleIds, true)
                ? 'sedan'
                : ($allowedVehicleIds[0] ?? 'sedan');
        }

        return ['services' => $selected, 'vehicle' => $vehicle];
    }

    /**
     * @return list<string>
     */
    public static function normalizeSlugs(mixed $services, mixed $legacyService = null): array
    {
        $slugs = [];

        if (is_array($services)) {
            foreach ($services as $slug) {
                if (is_string($slug) && trim($slug) !== '') {
                    $slugs[] = trim($slug);
                }
            }
        } elseif (is_string($services) && trim($services) !== '') {
            $slugs[] = trim($services);
        }

        if ($slugs === [] && is_string($legacyService) && trim($legacyService) !== '') {
            $slugs[] = trim($legacyService);
        }

        return array_values(array_unique($slugs));
    }

    /**
     * @param  list<string>  $slugs
     * @return list<string>
     */
    public static function vehicleIdsForSlugs(array $slugs): array
    {
        $slugs = self::normalizeSlugs($slugs);

        if ($slugs === []) {
            return [];
        }

        $services = Service::query()
            ->whereIn('slug', $slugs)
            ->where('is_active', true)
            ->get()
            ->keyBy('slug');

        if ($services->count() !== count($slugs)) {
            return [];
        }

        /** @var list<string> $vehicleIds */
        $vehicleIds = [];

        foreach ($services->values() as $service) {
            $ids = self::vehicleIds($service->pricing_by_vehicle);

            foreach ($ids as $id) {
                if (! in_array($id, $vehicleIds, true)) {
                    $vehicleIds[] = $id;
                }
            }
        }

        return $vehicleIds;
    }

    /**
     * @param  list<string>  $slugs
     * @return list<array{service_id: int, service_slug: string, name: array{bn: string, en: string}, price: int, vehicle_type: string}>
     */
    public static function buildServiceLines(array $slugs, string $vehicleType, bool $requireAtLeastOne = true): array
    {
        $slugs = self::normalizeSlugs($slugs);

        if ($slugs === []) {
            if ($requireAtLeastOne) {
                throw ValidationException::withMessages([
                    'services' => 'Select at least one service.',
                ]);
            }

            return [];
        }

        $services = Service::query()
            ->whereIn('slug', $slugs)
            ->where('is_active', true)
            ->get()
            ->keyBy('slug');

        $lines = [];

        foreach ($slugs as $slug) {
            $service = $services->get($slug);

            if (! $service instanceof Service) {
                throw ValidationException::withMessages([
                    'services' => 'One or more selected services are not available.',
                ]);
            }

            $lines[] = [
                'service_id' => $service->id,
                'service_slug' => $service->slug,
                'name' => Localized::pair($service->title),
                'price' => $service->priceForVehicleType($vehicleType),
                'vehicle_type' => $vehicleType,
            ];
        }

        return $lines;
    }

    /**
     * @param  array<int, array<string, mixed>>  $services
     * @param  list<string>  $slugs
     * @return list<string>
     */
    private static function vehicleIdsForSelection(array $services, array $slugs): array
    {
        $vehicleIds = [];

        foreach ($services as $service) {
            if (! in_array($service['slug'] ?? null, $slugs, true)) {
                continue;
            }

            foreach (self::vehicleIds($service['pricingByVehicle'] ?? null) as $id) {
                if (! in_array($id, $vehicleIds, true)) {
                    $vehicleIds[] = $id;
                }
            }
        }

        return $vehicleIds;
    }

    /**
     * @return list<string>
     */
    public static function vehicleIds(mixed $pricingRows): array
    {
        if (! is_array($pricingRows)) {
            return [];
        }

        $ids = [];

        foreach ($pricingRows as $row) {
            if (is_array($row) && is_string($row['id'] ?? null) && $row['id'] !== '') {
                $ids[] = $row['id'];
            }
        }

        return $ids;
    }
}
