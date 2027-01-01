<?php

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
    Storage::fake('uploads');
});

function uploadAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

test('an authorized admin can upload a product image', function () {
    $response = $this->actingAs(uploadAdmin())
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->image('part.png', 600, 400),
            'folder' => 'products',
        ])
        ->assertOk()
        ->assertJsonStructure(['url']);

    $url = $response->json('url');

    expect($url)->toStartWith('/uploads/images/products/')
        ->and($url)->toEndWith('.png');

    Storage::disk('uploads')->assertExists(str_replace('/uploads/', '', $url));
});

test('a service banner can be uploaded to the services folder', function () {
    $response = $this->actingAs(uploadAdmin())
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->image('banner.jpg', 1200, 600),
            'folder' => 'services',
        ])
        ->assertOk();

    expect($response->json('url'))->toStartWith('/uploads/images/services/');
    Storage::disk('uploads')->assertExists(str_replace('/uploads/', '', $response->json('url')));
});

test('uploads accept svg, ico, and avif image formats', function (string $extension, string $content) {
    $response = $this->actingAs(uploadAdmin())
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->createWithContent('image.'.$extension, $content),
            'folder' => 'products',
        ])
        ->assertOk()
        ->assertJsonStructure(['url']);

    $url = $response->json('url');

    expect($url)->toStartWith('/uploads/images/products/')
        ->and($url)->toEndWith('.'.$extension);

    Storage::disk('uploads')->assertExists(str_replace('/uploads/', '', $url));
})->with([
    'svg' => ['svg', '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>'],
    'ico' => ['ico', "\x00\x00\x01\x00\x01\x00\x10\x10\x00\x00\x01\x00\x20\x00\x68\x04\x00\x00\x16\x00\x00\x00\x28\x00\x00\x00"],
    'avif' => ['avif', "\x00\x00\x00\x18ftypavif\x00\x00\x00\x00mif1ma1a"],
]);

test('uploads reject non-image files and oversized images', function () {
    $this->actingAs(uploadAdmin())
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->create('notes.txt', 10, 'text/plain'),
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['image']);

    $this->actingAs(uploadAdmin())
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->image('huge.jpg')->size(5000),
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['image']);
});

test('staff without catalog write permission cannot upload images', function () {
    $supportRole = Role::query()->where('slug', 'support')->firstOrFail();
    $staff = User::factory()->create();
    $staff->roles()->attach($supportRole->id);

    $this->actingAs($staff)
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->image('part.png', 100, 100),
        ])
        ->assertForbidden();

    $this->actingAs(uploadAdmin())
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->image('part.png', 100, 100),
            'folder' => 'invalid-folder',
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['folder']);
});

test('guests cannot upload images', function () {
    $this->postJson('/admin/uploads/image', [
        'image' => UploadedFile::fake()->image('part.png', 100, 100),
    ])->assertUnauthorized();
});
