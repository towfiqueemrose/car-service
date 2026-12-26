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
function contactPagePayload(): array
{
    return Setting::contactPageDefaults();
}

test('admin can view and save contact page settings', function () {
    $admin = contactPageAdmin();

    $this->actingAs($admin)
        ->get('/admin/page-settings/contact')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/page-settings/contact')
            ->where('settings.details.phone', '+880 1712-345678')
            ->where('settings.content.heroTitle.en', 'Tell us about your car, we’ll take it from there'));

    $payload = contactPagePayload();
    $payload['details']['phone'] = '+880 1999-999999';
    $payload['details']['email'] = 'care@carvice.com.bd';
    $payload['details']['mapUrl'] = 'https://maps.google.com/?q=Carvice';
    $payload['details']['location']['en'] = 'Dhanmondi, Dhaka';
    $payload['content']['heroTitle']['en'] = 'Talk to our workshop team';
    $payload['content']['metaTitle']['bn'] = 'যোগাযোগ করুন';

    $this->actingAs($admin)
        ->put('/admin/page-settings/contact', $payload)
        ->assertRedirect(route('admin.page-settings.contact.edit'))
        ->assertSessionHas('success');

    $stored = Setting::json(Setting::CONTACT_PAGE_KEY);

    expect($stored['details']['phone'])->toBe('+880 1999-999999')
        ->and($stored['details']['email'])->toBe('care@carvice.com.bd')
        ->and($stored['content']['heroTitle']['en'])->toBe('Talk to our workshop team')
        ->and($stored['content']['metaTitle']['bn'])->toBe('যোগাযোগ করুন');

    $this->actingAs($admin)
        ->get('/admin/page-settings/contact')
        ->assertInertia(fn (Assert $page) => $page
            ->where('settings.details.phone', '+880 1999-999999')
            ->where('settings.details.email', 'care@carvice.com.bd')
            ->where('settings.content.heroTitle.en', 'Talk to our workshop team'));
});

test('public pages receive merged contact settings as a shared prop', function () {
    $this->get('/contact')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('contact')
            ->where('contactPage.details.phone', '+880 1712-345678')
            ->where('contactPage.details.email', 'hello@carvice.com.bd')
            ->where('contactPage.content.heroTitle.en', 'Tell us about your car, we’ll take it from there'));

    Setting::setJson(Setting::CONTACT_PAGE_KEY, [
        'details' => [
            'phone' => '+880 1999-999999',
            'email' => 'care@carvice.com.bd',
            'location' => ['bn' => 'গুলশান, ঢাকা', 'en' => 'Gulshan, Dhaka'],
        ],
        'content' => [
            'heroTitle' => ['bn' => 'নতুন শিরোনাম', 'en' => 'New hero title'],
            'metaTitle' => ['bn' => 'যোগাযোগ করুন'],
        ],
    ]);

    $this->get('/contact')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('contact')
            ->where('contactPage.details.phone', '+880 1999-999999')
            ->where('contactPage.details.email', 'care@carvice.com.bd')
            ->where('contactPage.details.location.en', 'Gulshan, Dhaka')
            ->where('contactPage.content.heroTitle.en', 'New hero title')
            ->where('contactPage.content.heroTitle.bn', 'নতুন শিরোনাম')
            ->where('contactPage.content.metaTitle.en', 'Contact')
            ->where('contactPage.content.formTitle.en', 'Send us a message'));

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('contactPage.details.phone', '+880 1999-999999'));
});

test('contact page settings validate required fields and urls', function () {
    $admin = contactPageAdmin();

    $payload = contactPagePayload();
    $payload['details']['phone'] = '';
    $payload['details']['email'] = 'not-an-email';
    $payload['details']['mapUrl'] = 'not-a-url';
    $payload['content']['heroTitle'] = ['bn' => '', 'en' => '   '];
    $payload['content']['fields']['name']['label'] = ['bn' => '', 'en' => ''];

    $this->actingAs($admin)
        ->put('/admin/page-settings/contact', $payload)
        ->assertSessionHasErrors([
            'details.phone',
            'details.email',
            'details.mapUrl',
            'content.heroTitle',
            'content.fields.name.label',
        ]);

    expect(Setting::json(Setting::CONTACT_PAGE_KEY))->toBe([]);

    $singleLanguage = contactPagePayload();
    $singleLanguage['content']['heroTitle'] = ['bn' => 'শুধু বাংলা', 'en' => ''];
    $singleLanguage['details']['mapEmbedUrl'] = 'https://www.google.com/maps/embed?pb=test';

    $this->actingAs($admin)
        ->put('/admin/page-settings/contact', $singleLanguage)
        ->assertRedirect(route('admin.page-settings.contact.edit'));

    $stored = Setting::json(Setting::CONTACT_PAGE_KEY);

    expect($stored['content']['heroTitle'])->toBe(['bn' => 'শুধু বাংলা', 'en' => ''])
        ->and($stored['details']['mapEmbedUrl'])->toBe('https://www.google.com/maps/embed?pb=test');
});

test('contact page settings respect settings permissions', function () {
    $catalogManager = contactPageUserWithRole('catalog-manager');

    $this->actingAs($catalogManager)
        ->get('/admin/page-settings/contact')
        ->assertForbidden();
    $this->actingAs($catalogManager)
        ->put('/admin/page-settings/contact', contactPagePayload())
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

    $this->actingAs($viewer)->get('/admin/page-settings/contact')->assertOk();
    $this->actingAs($viewer)
        ->put('/admin/page-settings/contact', contactPagePayload())
        ->assertForbidden();

    expect(Setting::json(Setting::CONTACT_PAGE_KEY))->toBe([]);

    $manager = contactPageUserWithRole('manager');

    $this->actingAs($manager)
        ->put('/admin/page-settings/contact', contactPagePayload())
        ->assertRedirect(route('admin.page-settings.contact.edit'));

    expect(Setting::json(Setting::CONTACT_PAGE_KEY))->not->toBe([]);
});
