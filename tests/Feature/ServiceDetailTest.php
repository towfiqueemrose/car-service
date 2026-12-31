<?php

use App\Support\ServiceCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

test('service detail page renders for a valid slug', function () {
    $service = ServiceCatalog::find('full-synthetic-engine-oil-change');

    $this->get('/services/full-synthetic-engine-oil-change')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('services/show')
            ->where('service.slug', 'full-synthetic-engine-oil-change')
            ->where('service.metaTitle.en', $service['metaTitle']['en'])
            ->where('service.metaDescription.bn', $service['metaDescription']['bn'])
            ->missing('service.rating')
            ->missing('service.reviews')
            ->missing('reviews')
            ->has('service.includedItems', count($service['includedItems']))
            ->has('service.pricingByVehicle', 3)
            ->has('service.faqs', count($service['faqs']))
            ->has('service.relatedSlugs', count($service['relatedSlugs'])));
});

test('unknown service slug returns a 404 response', function () {
    $this->get('/services/does-not-exist')->assertNotFound();
});

test('every catalog service has resolvable related services and pricing rows', function () {
    foreach (ServiceCatalog::all() as $slug => $service) {
        $related = ServiceCatalog::related($slug);

        expect($related)->not->toBeEmpty();

        foreach ($related as $item) {
            expect($item['slug'])->not->toBe($slug);
            expect(ServiceCatalog::find($item['slug']))->not->toBeNull();
        }

        expect(array_column($service['pricingByVehicle'], 'id'))
            ->toBe(['sedan', 'suv', 'microbus']);
    }
});

test('booking page accepts service and vehicle query parameters', function () {
    $this->get('/book-appointment?service=brake-suspension-service&vehicle_type=suv')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('booking')
            ->where('services.0.slug', 'full-synthetic-engine-oil-change')
            ->where('selectedService', 'brake-suspension-service')
            ->where('selectedVehicle', 'suv')
            ->has('services', count(ServiceCatalog::all())));
});

test('booking page falls back safely for invalid query parameters', function () {
    $this->get('/book-appointment?service=unknown&vehicle_type=truck')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('booking')
            ->where('selectedService', '')
            ->where('selectedVehicle', 'sedan'));
});
