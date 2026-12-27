<?php

use App\Models\Permission;
use App\Models\Role;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

function contactPageAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

function contactPageUserWithRole(string $roleSlug): User
{
    $user = User::factory()->create();
    $user->roles()->attach(Role::query()->where('slug', $roleSlug)->firstOrFail()->id);

    return $user;
}

/**
 * @return array<string, mixed>
 */
function contactDetailsPayload(): array
{
    return Setting::contactDetailsDefaults();
}

/**
 * @return array<string, mixed>
 */
function contactContentPayload(): array
{
    return Setting::contactPageContentDefaults();
}

test('admin can view and save contact details separately', function () {
    $admin = contactPageAdmin();

    $this->actingAs($admin)
        ->get('/admin/contact')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/contact')
            ->where('details.phone', '+880 1712-345678')
            ->where('details.email', 'hello@carvice.com.bd'));

    $payload = contactDetailsPayload();
    $payload['phone'] = '+880 1999-999999';
    $payload['email'] = 'care@carvice.com.bd';
    $payload['mapUrl'] = 'https://maps.google.com/?q=Carvice';
    $payload['location']['en'] = 'Gulshan, Dhaka';

    $this->actingAs($admin)
        ->put('/admin/contact', $payload)
        ->assertRedirect(route('admin.contact.edit'))
        ->assertSessionHas('success');

    $stored = Setting::json(Setting::CONTACT_DETAILS_KEY);

    expect($stored['phone'])->toBe('+880 1999-999999')
        ->and($stored['email'])->toBe('care@carvice.com.bd')
        ->and($stored['location']['en'])->toBe('Gulshan, Dhaka')
        ->and(Setting::json(Setting::CONTACT_PAGE_KEY))->toBe([]);

    $this->actingAs($admin)
        ->get('/admin/contact')
        ->assertInertia(fn (Assert $page) => $page
            ->where('details.phone', '+880 1999-999999')
            ->where('details.email', 'care@carvice.com.bd')
            ->where('details.location.en', 'Gulshan, Dhaka'));
});

test('admin can view and save contact page copy separately', function () {
    $admin = contactPageAdmin();

    $this->actingAs($admin)
        ->get('/admin/page-settings/contact')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/page-settings/contact')
            ->where('settings.formTitle.en', 'Send us a message')
            ->where('settings.heroTitle.en', 'Tell us about your car, we’ll take it from there'));

    $payload = contactContentPayload();
    $payload['formTitle']['en'] = 'Contact with us';
    $payload['heroTitle']['en'] = 'Talk to our workshop team';
    $payload['metaTitle']['bn'] = 'যোগাযোগ করুন';

    $this->actingAs($admin)
        ->put('/admin/page-settings/contact', $payload)
        ->assertRedirect(route('admin.page-settings.contact.edit'))
        ->assertSessionHas('success');

    $stored = Setting::json(Setting::CONTACT_PAGE_KEY);

    expect($stored['formTitle']['en'])->toBe('Contact with us')
        ->and($stored['heroTitle']['en'])->toBe('Talk to our workshop team')
        ->and($stored['metaTitle']['bn'])->toBe('যোগাযোগ করুন')
        ->and(array_key_exists('details', $stored))->toBeFalse()
        ->and(Setting::json(Setting::CONTACT_DETAILS_KEY))->toBe([]);

    $this->actingAs($admin)
        ->get('/admin/page-settings/contact')
        ->assertInertia(fn (Assert $page) => $page
            ->where('settings.formTitle.en', 'Contact with us')
            ->where('settings.heroTitle.en', 'Talk to our workshop team'));
});

test('public pages receive merged contact details and content as a shared prop', function () {
    $this->get('/contact')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('contact')
            ->where('contactPage.details.phone', '+880 1712-345678')
            ->where('contactPage.details.email', 'hello@carvice.com.bd')
            ->where('contactPage.content.formTitle.en', 'Send us a message'));

    Setting::setJson(Setting::CONTACT_DETAILS_KEY, [
        'phone' => '+880 1999-999999',
        'email' => 'care@carvice.com.bd',
        'location' => ['bn' => 'গুলশান, ঢাকা', 'en' => 'Gulshan, Dhaka'],
    ]);

    Setting::setJson(Setting::CONTACT_PAGE_KEY, [
        'heroTitle' => ['bn' => 'নতুন শিরোনাম', 'en' => 'New hero title'],
        'metaTitle' => ['bn' => 'যোগাযোগ করুন'],
    ]);

    $this->get('/contact')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('contact')
            ->where('contactPage.details.phone', '+880 1999-999999')
            ->where('contactPage.details.email', 'care@carvice.com.bd')
            ->where('contactPage.details.location.en', 'Gulshan, Dhaka')
            ->where('contactPage.details.mapUrl', 'https://www.google.com/maps/search/?api=1&query=Dhanmondi+27+Dhaka')
            ->where('contactPage.content.heroTitle.en', 'New hero title')
            ->where('contactPage.content.heroTitle.bn', 'নতুন শিরোনাম')
            ->where('contactPage.content.metaTitle.en', 'Contact')
            ->where('contactPage.content.formTitle.en', 'Send us a message'));

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('contactPage.details.phone', '+880 1999-999999')
            ->where('contactPage.content.heroTitle.en', 'New hero title'));
});

test('contact details validation rejects malformed input', function () {
    $admin = contactPageAdmin();

    $payload = contactDetailsPayload();
    $payload['phone'] = '';
    $payload['email'] = 'not-an-email';
    $payload['mapUrl'] = 'not-a-url';
    $payload['location'] = ['bn' => '', 'en' => '   '];

    $this->actingAs($admin)
        ->put('/admin/contact', $payload)
        ->assertSessionHasErrors([
            'phone',
            'email',
            'mapUrl',
            'location',
        ]);

    expect(Setting::json(Setting::CONTACT_DETAILS_KEY))->toBe([]);

    $singleLanguage = contactDetailsPayload();
    $singleLanguage['address'] = ['bn' => 'শুধু বাংলা', 'en' => ''];
    $singleLanguage['mapEmbedUrl'] = 'https://www.google.com/maps/embed?pb=test';

    $this->actingAs($admin)
        ->put('/admin/contact', $singleLanguage)
        ->assertRedirect(route('admin.contact.edit'));

    $stored = Setting::json(Setting::CONTACT_DETAILS_KEY);

    expect($stored['address'])->toBe(['bn' => 'শুধু বাংলা', 'en' => ''])
        ->and($stored['mapEmbedUrl'])->toBe('https://www.google.com/maps/embed?pb=test');
});

test('contact page copy validation rejects invalid bilingual groups', function () {
    $admin = contactPageAdmin();

    $payload = contactContentPayload();
    $payload['heroTitle'] = ['bn' => '', 'en' => '   '];
    $payload['fields']['name']['label'] = ['bn' => '', 'en' => ''];
    $payload['errors']['message'] = ['bn' => '', 'en' => ''];

    $this->actingAs($admin)
        ->put('/admin/page-settings/contact', $payload)
        ->assertSessionHasErrors([
            'heroTitle',
            'fields.name.label',
            'errors.message',
        ]);

    expect(Setting::json(Setting::CONTACT_PAGE_KEY))->toBe([]);

    $singleLanguage = contactContentPayload();
    $singleLanguage['heroTitle'] = ['bn' => 'শুধু বাংলা', 'en' => ''];

    $this->actingAs($admin)
        ->put('/admin/page-settings/contact', $singleLanguage)
        ->assertRedirect(route('admin.page-settings.contact.edit'));

    $stored = Setting::json(Setting::CONTACT_PAGE_KEY);

    expect($stored['heroTitle'])->toBe(['bn' => 'শুধু বাংলা', 'en' => '']);
});

test('contact settings respect settings permissions', function () {
    $catalogManager = contactPageUserWithRole('catalog-manager');

    $this->actingAs($catalogManager)->get('/admin/contact')->assertForbidden();
    $this->actingAs($catalogManager)
        ->put('/admin/contact', contactDetailsPayload())
        ->assertForbidden();
    $this->actingAs($catalogManager)
        ->get('/admin/page-settings/contact')
        ->assertForbidden();
    $this->actingAs($catalogManager)
        ->put('/admin/page-settings/contact', contactContentPayload())
        ->assertForbidden();

    $viewerRole = Role::query()->create([
        'name' => 'Contact Settings Viewer',
        'slug' => 'contact-settings-viewer',
        'description' => null,
        'is_system' => false,
    ]);
    $viewerRole->permissions()->attach(
        Permission::query()->where('slug', 'settings.view')->firstOrFail()->id,
    );
    $viewer = User::factory()->create();
    $viewer->roles()->attach($viewerRole->id);

    $this->actingAs($viewer)->get('/admin/contact')->assertOk();
    $this->actingAs($viewer)
        ->put('/admin/contact', contactDetailsPayload())
        ->assertForbidden();
    $this->actingAs($viewer)->get('/admin/page-settings/contact')->assertOk();
    $this->actingAs($viewer)
        ->put('/admin/page-settings/contact', contactContentPayload())
        ->assertForbidden();

    expect(Setting::json(Setting::CONTACT_DETAILS_KEY))->toBe([])
        ->and(Setting::json(Setting::CONTACT_PAGE_KEY))->toBe([]);

    $manager = contactPageUserWithRole('manager');

    $this->actingAs($manager)
        ->put('/admin/contact', contactDetailsPayload())
        ->assertRedirect(route('admin.contact.edit'));
    $this->actingAs($manager)
        ->put('/admin/page-settings/contact', contactContentPayload())
        ->assertRedirect(route('admin.page-settings.contact.edit'));

    expect(Setting::json(Setting::CONTACT_DETAILS_KEY))->not->toBe([])
        ->and(Setting::json(Setting::CONTACT_PAGE_KEY))->not->toBe([]);
});
